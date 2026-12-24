/** Reads the text of a PDF file and the cells of an Excel file, as a viewer would. */

export function bytesOf(blob: Blob): Promise<Uint8Array> {
  return new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => fail(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

async function inflate(data: Uint8Array, format: "deflate" | "deflate-raw") {
  const stream = new DecompressionStream(format);
  const writer = stream.writable.getWriter();
  void writer.write(new Uint8Array(data)).catch(() => {});
  void writer.close().catch(() => {});
  const reader = stream.readable.getReader();
  const out: number[] = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return new Uint8Array(out);
    for (const byte of value as Uint8Array) out.push(byte);
  }
}

// One character for each byte.
const latin = (data: Uint8Array) => Array.from(data, (byte) => String.fromCharCode(byte)).join("");
const toBytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

type PdfObject = { head: string; stream?: string };

async function pdfObjects(raw: string) {
  const objects = new Map<string, PdfObject>();
  const pattern = /(\d+)\s+0\s+obj\b([\s\S]*?)\bendobj\b/g;
  for (let found = pattern.exec(raw); found; found = pattern.exec(raw)) {
    const body = found[2] ?? "";
    const parts = /^([\s\S]*?)\bstream\r?\n([\s\S]*?)\r?\n?endstream/.exec(body);
    if (!parts) {
      objects.set(found[1] ?? "", { head: body });
      continue;
    }
    const head = parts[1] ?? "";
    const length = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(head);
    const after = body.slice(body.indexOf("stream", head.length) + "stream".length).replace(/^\r?\n/, "");
    let stream = head.includes("FlateDecode") && length ? after.slice(0, Number(length[1])) : (parts[2] ?? "");
    if (head.includes("FlateDecode")) stream = latin(await inflate(toBytes(stream), "deflate"));
    objects.set(found[1] ?? "", { head, stream });
  }
  return objects;
}

const fromUtf16 = (hex: string) =>
  String.fromCharCode(...(hex.match(/.{4}/g) ?? []).map((part) => parseInt(part, 16)));

/** The "ToUnicode" table of a font: which character each code stands for. */
function unicodeMap(cmap: string) {
  const map = new Map<number, string>();
  let width = 1;
  for (const block of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const pair of (block[1] ?? "").matchAll(/<([0-9a-f]+)>\s*<([0-9a-f]+)>/gi)) {
      width = (pair[1] ?? "").length / 2;
      map.set(parseInt(pair[1] ?? "", 16), fromUtf16(pair[2] ?? ""));
    }
  }
  for (const block of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const range of (block[1] ?? "").matchAll(/<([0-9a-f]+)>\s*<([0-9a-f]+)>\s*<([0-9a-f]+)>/gi)) {
      width = (range[1] ?? "").length / 2;
      const from = parseInt(range[1] ?? "", 16);
      const to = parseInt(range[2] ?? "", 16);
      const first = parseInt(range[3] ?? "", 16);
      for (let code = from; code <= to; code++) map.set(code, String.fromCharCode(first + code - from));
    }
  }
  return { map, width };
}

/** All the text of a PDF file, in the order in which it is drawn. */
export async function pdfText(blob: Blob) {
  const raw = latin(await bytesOf(blob));
  must(raw.startsWith("%PDF-"), "the file is a PDF");
  const objects = await pdfObjects(raw);

  const fonts = new Map<string, ReturnType<typeof unicodeMap>>();
  const addFonts = (dictionary: string) => {
    for (const ref of dictionary.matchAll(/\/([^\s/<>[\]]+)\s+(\d+)\s+0\s+R/g)) {
      const font = objects.get(ref[2] ?? "");
      if (!font || !/\/Type\s*\/Font\b/.test(font.head)) continue;
      const table = /\/ToUnicode\s+(\d+)\s+0\s+R/.exec(font.head);
      const cmap = table ? (objects.get(table[1] ?? "")?.stream ?? "") : "";
      fonts.set(ref[1] ?? "", unicodeMap(cmap));
    }
  };
  for (const object of objects.values()) {
    for (const inline of object.head.matchAll(/\/Font\s*<<([\s\S]*?)>>/g)) addFonts(inline[1] ?? "");
    const shared = /\/Font\s+(\d+)\s+0\s+R/.exec(object.head);
    if (shared) addFonts(objects.get(shared[1] ?? "")?.head ?? "");
  }

  const pieces: string[] = [];
  for (const { stream } of objects.values()) {
    if (!stream || stream.includes("beginbfchar") || stream.includes("beginbfrange") || !/\bBT\b/.test(stream)) continue;
    let font: ReturnType<typeof unicodeMap> | undefined;
    let current = "";
    const token = /\/([^\s/<>[\]()]+)\s+[\d.]+\s+Tf\b|\(((?:\\[\s\S]|[^\\()]|\((?:\\[\s\S]|[^\\()])*\))*)\)|<([0-9a-fA-F\s]*)>|\b(Tj|TJ)\b|(['"])(?=\s)/g;
    for (let found = token.exec(stream); found; found = token.exec(stream)) {
      if (found[1] !== undefined) font = fonts.get(found[1]);
      else if (found[2] !== undefined || found[3] !== undefined) {
        const bytes =
          found[2] !== undefined
            ? unescapePdf(found[2])
            : latin(Uint8Array.from((found[3] ?? "").replace(/\s/g, "").match(/.{1,2}/g) ?? [], (h) => parseInt(h, 16)));
        const width = font?.width ?? 1;
        for (let i = 0; i < bytes.length; i += width) {
          let code = 0;
          for (let j = 0; j < width; j++) code = code * 256 + bytes.charCodeAt(i + j);
          current += font?.map.get(code) ?? String.fromCharCode(code);
        }
      } else {
        pieces.push(current);
        current = "";
      }
    }
  }
  return pieces.join(" ");
}

function unescapePdf(text: string) {
  const simple: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
  return text.replace(/\\([0-7]{1,3}|\r?\n|[\s\S])/g, (_, c: string) => {
    if (/^[0-7]/.test(c)) return String.fromCharCode(parseInt(c, 8));
    if (/^\r?\n$/.test(c)) return "";
    return simple[c] ?? c;
  });
}

function must(ok: boolean, what: string) {
  if (!ok) throw new Error(`Expected: ${what}`);
}

async function unzip(data: Uint8Array) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let end = data.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  must(end >= 0, "the file is an Excel (zip) file");
  const entries = new Map<string, string>();
  let at = view.getUint32(end + 16, true);
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = latin(data.subarray(at + 46, at + 46 + nameLength));
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    const packed = data.subarray(start, start + size);
    const content = method === 8 ? await inflate(packed, "deflate-raw") : packed;
    entries.set(name, new TextDecoder().decode(content));
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return entries;
}

export type Cell = string | number;

/** The filled cells of every sheet, row by row. A number cell gives a number. */
export async function excelRows(blob: Blob): Promise<Cell[][]> {
  const files = await unzip(await bytesOf(blob));
  const xml = (text: string) => new DOMParser().parseFromString(text, "application/xml");
  const all = (node: Document | Element, tag: string) => Array.from(node.getElementsByTagNameNS("*", tag));
  const words = (node: Element) => all(node, "t").map((t) => t.textContent ?? "").join("");
  const shared = all(xml(files.get("xl/sharedStrings.xml") ?? "<sst/>"), "si").map(words);
  const rows: Cell[][] = [];
  for (const [name, text] of files) {
    if (!/^xl\/worksheets\/[^/]+\.xml$/.test(name)) continue;
    for (const row of all(xml(text), "row")) {
      const cells: Cell[] = [];
      for (const cell of all(row, "c")) {
        const type = cell.getAttribute("t");
        const value = all(cell, "v")[0]?.textContent;
        if (type === "inlineStr") cells.push(words(cell));
        else if (value === undefined || value === null) continue;
        else if (type === "s") cells.push(shared[Number(value)] ?? "");
        else if (type === "str") cells.push(value);
        else cells.push(Number(value));
      }
      rows.push(cells);
    }
  }
  return rows;
}
