/**
 * The one-sheet Excel file of a loan (adr/2). Not a general Excel writer. It is a zip of a few small
 * XML files, packed without compression. It holds no date or time.
 */
import { ESTIMATE, summary, title, YEAR_HEADINGS, type Kind, type LoanReport } from "./report";

/** The places of the cell styles in the list in STYLES. */
const STYLE = { plain: 0, bold: 1, amount: 2, rate: 3 } as const;
const KIND_STYLE: Record<Kind, number> = { amount: STYLE.amount, rate: STYLE.rate, years: STYLE.plain };

type Cell = { value: string | number; style: number };

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml";

/**
 * Excel groups by thousands, so lakhs and crores need their own steps. The rate is the number
 * itself with a % after it, so that 14 doesn't show as 14.00%.
 */
const STYLES = `<styleSheet xmlns="${MAIN}">
<numFmts count="2">
<numFmt numFmtId="164" formatCode="[&gt;=10000000]##\\,##\\,##\\,##0;[&gt;=100000]##\\,##\\,##0;##,##0"/>
<numFmt numFmtId="165" formatCode="General&quot;%&quot;"/>
</numFmts>
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="4">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The sheet, from top to bottom. */
function sheetRows(report: LoanReport): Cell[][] {
  const words = (value: string, style: number = STYLE.plain) => ({ value, style });
  return [
    [words(title(report), STYLE.bold)],
    [words(ESTIMATE, STYLE.bold)],
    [],
    ...summary(report).map(({ label, value, kind }) => [
      words(label),
      { value: kind === "amount" ? Math.round(value) : value, style: KIND_STYLE[kind] },
    ]),
    [],
    YEAR_HEADINGS.map((heading) => words(heading, STYLE.bold)),
    ...report.rows.map((row) => [
      words(`Year ${row.year}`),
      ...[row.principal, row.interest, row.balance].map((amount) => ({
        value: Math.round(amount),
        style: STYLE.amount,
      })),
    ]),
  ];
}

function sheet(report: LoanReport) {
  const rows = sheetRows(report).map((cells, index) => {
    const xml = cells.map(({ value, style }, column) => {
      const at = `r="${"ABCD"[column]}${index + 1}" s="${style}"`;
      return typeof value === "number"
        ? `<c ${at}><v>${value}</v></c>`
        : `<c ${at} t="inlineStr"><is><t>${escape(value)}</t></is></c>`;
    });
    return `<row r="${index + 1}">${xml.join("")}</row>`;
  });
  // Wide enough for the longest label and for amounts of crores with their commas.
  const columns = '<col min="1" max="1" width="22" customWidth="1"/><col min="2" max="4" width="18" customWidth="1"/>';
  return `<worksheet xmlns="${MAIN}"><cols>${columns}</cols><sheetData>${rows.join("")}</sheetData></worksheet>`;
}

const relationships = (...targets: [type: string, target: string][]) =>
  `<Relationships xmlns="${PACKAGE}/relationships">${targets
    .map(([type, target], index) => `<Relationship Id="rId${index + 1}" Type="${OFFICE}/${type}" Target="${target}"/>`)
    .join("")}</Relationships>`;

function parts(report: LoanReport): [name: string, xml: string][] {
  return [
    [
      "[Content_Types].xml",
      `<Types xmlns="${PACKAGE}/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="${TYPE}.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/>
</Types>`,
    ],
    ["_rels/.rels", relationships(["officeDocument", "xl/workbook.xml"])],
    [
      "xl/workbook.xml",
      `<workbook xmlns="${MAIN}" xmlns:r="${OFFICE}"><sheets><sheet name="${report.name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      relationships(["worksheet", "worksheets/sheet1.xml"], ["styles", "styles.xml"]),
    ],
    ["xl/styles.xml", STYLES],
    ["xl/worksheets/sheet1.xml", sheet(report)],
  ];
}

/** The check sum that a zip keeps of each file in it. */
export function crc32(data: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Numbers as a zip writes them: each in 2 or 4 bytes, the lowest first. */
function record(...fields: [size: 2 | 4, value: number][]) {
  return fields.flatMap(([size, value]) => Array.from({ length: size }, (_, i) => (value >>> (8 * i)) & 0xff));
}

/** A zip has a place for a date in each file. This is its first possible day, 1 January 1980. */
const NO_DATE = 0x21;

function zip(files: [name: string, content: string][]) {
  const encoder = new TextEncoder();
  const body: number[] = [];
  const directory: number[] = [];
  for (const [name, content] of files) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(content);
    // What a file's own header and its line in the directory both say. Method 0 is "stored".
    const about: [2 | 4, number][] = [
      [2, 20], [2, 0], [2, 0], [2, 0], [2, NO_DATE],
      [4, crc32(data)], [4, data.length], [4, data.length],
      [2, nameBytes.length], [2, 0],
    ];
    const offset = body.length;
    body.push(...record([4, 0x04034b50], ...about), ...nameBytes, ...data);
    directory.push(
      ...record([4, 0x02014b50], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]),
      ...nameBytes,
    );
  }
  const end = record(
    [4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length],
    [4, directory.length], [4, body.length], [2, 0],
  );
  return new Uint8Array([...body, ...directory, ...end]);
}

export function loanExcel(report: LoanReport) {
  const files = parts(report).map(([name, xml]): [string, string] => [name, XML + xml]);
  return new Blob([zip(files)], { type: `${TYPE}.sheet` });
}
