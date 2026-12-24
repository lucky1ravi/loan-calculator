/**
 * The one-page A4 PDF of a loan (adr/2). Not a general PDF writer. The file is plain ASCII, so a
 * character's place in the string is its byte's place in the file. It holds no date or time.
 */
import { grouped, rupees } from "../loan/format";
import { ESTIMATE, YEAR_HEADINGS, type LoanReport } from "./report";

type Font = "F1" | "F2"; // Helvetica and Helvetica-Bold. F3 is our rupee sign.

/** Character widths of the two fonts, in thousandths, for the text that is aligned to the right. */
const WIDTHS: Record<Font, Record<string, number>> = {
  F1: {
    ...widths("0123456789", 556),
    ...widths(" ,.I", 278),
    ...widths("il", 222),
    ...widths("ft", 278),
    ...widths("r", 333),
    ...widths("cs", 500),
    ...widths("adenp", 556),
    ...widths("BP", 667),
    "%": 889,
  },
  F2: { ...widths("0123456789", 556), ...widths(" ,.", 278), "%": 889 },
};
const RUPEE_WIDTH = 556;

function widths(characters: string, width: number) {
  return Object.fromEntries([...characters].map((character) => [character, width]));
}

function textWidth(text: string, font: Font, size: number) {
  const units = [...text].reduce((sum, character) => {
    const width = character === "₹" ? RUPEE_WIDTH : WIDTHS[font][character];
    if (width === undefined) throw new Error(`No width for "${character}" in ${font}`);
    return sum + width;
  }, 0);
  return (units * size) / 1000;
}

const INK = "0.141 0.114 0.129";
const SOFT = "0.4 0.357 0.38";
const LINE = "0.902 0.882 0.89";
const BRAND = "0.416 0.173 0.361";

const LEFT = 50;
const RIGHT = 545;
const COLUMN_ENDS = [250, 400, RIGHT];

/** The drawing commands of the page, from top to bottom. */
function pageContent(report: LoanReport) {
  const commands: string[] = [];

  function text(value: string, x: number, y: number, { font = "F1" as Font, size = 10, colour = INK } = {}) {
    // The rupee sign has its own font, so the text changes fonts around it.
    const parts = value
      .split(/(₹)/)
      .filter(Boolean)
      .map((part) =>
        part === "₹" ? `/F3 ${size} Tf <01> Tj` : `/${font} ${size} Tf (${part.replace(/[\\()]/g, "\\$&")}) Tj`,
      );
    // Both colours, because the rupee sign is drawn with lines.
    commands.push(`${colour} rg ${colour} RG BT ${x.toFixed(2)} ${y} Td ${parts.join(" ")} ET`);
  }
  function textEndingAt(value: string, end: number, y: number, style: { font?: Font; colour?: string } = {}) {
    text(value, end - textWidth(value, style.font ?? "F1", 10), y, style);
  }
  function rule(y: number, colour = LINE) {
    commands.push(`${colour} RG 0.75 w ${LEFT} ${y} m ${RIGHT} ${y} l S`);
  }

  text(`Loan Calculator: ${report.name}`, LEFT, 790, { font: "F2", size: 16 });

  const values = [
    ["Loan amount", rupees(report.amount)],
    ["Yearly rate", `${report.rate}%`],
    ["Length in years", String(report.years)],
    ["Monthly instalment", rupees(report.instalment)],
    ["Total interest", rupees(report.totalInterest)],
    ["Total payment", rupees(report.totalPayment)],
  ] as const;
  values.forEach(([label, value], index) => {
    const y = 762 - index * 18;
    text(label, LEFT, y, { colour: SOFT });
    textEndingAt(value, RIGHT, y, { font: "F2" });
    rule(y - 6);
  });

  text(ESTIMATE, LEFT, 646, { font: "F2", size: 11 });

  const [year, ...amounts] = YEAR_HEADINGS;
  text(year, LEFT, 618, { colour: SOFT });
  amounts.forEach((heading, column) => textEndingAt(heading, COLUMN_ENDS[column]!, 618, { colour: SOFT }));
  rule(611, BRAND);

  // 30 years, the longest loan, end well above the foot of the page.
  report.rows.forEach((row, index) => {
    const y = 596 - index * 17;
    text(`Year ${row.year}`, LEFT, y);
    [row.principal, row.interest, row.balance].forEach((amount, column) =>
      textEndingAt(`₹${grouped(amount)}`, COLUMN_ENDS[column]!, y),
    );
    rule(y - 5);
  });

  return commands.join("\n");
}

const stream = (content: string) => `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;

const standardFont = (name: string) =>
  `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;

/** The fonts built into PDF viewers have no ₹, so the file draws it and says which character it is. */
const RUPEE_DRAWING = `${RUPEE_WIDTH} 0 0 0 ${RUPEE_WIDTH} 718 d1
70 w 1 J 1 j
60 683 m 500 683 l 60 540 m 500 540 l
180 683 m 300 683 360 625 360 540 c 360 450 280 390 170 390 c 80 390 l 390 30 l S`;

const RUPEE_TO_UNICODE = `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<00> <FF>
endcodespacerange
1 beginbfchar
<01> <20B9>
endbfchar
endcmap
CMapName currentdict /CMap defineresource pop
end
end`;

export function loanPdf(report: LoanReport) {
  // The place in this list gives each object its number, counted from 1.
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 9 0 R >>",
    standardFont("Helvetica"),
    standardFont("Helvetica-Bold"),
    `<< /Type /Font /Subtype /Type3 /FontBBox [0 0 ${RUPEE_WIDTH} 718] /FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << /rupee 7 0 R >> /Encoding << /Type /Encoding /Differences [1 /rupee] >> /FirstChar 1 /LastChar 1 /Widths [${RUPEE_WIDTH}] /Resources << >> /ToUnicode 8 0 R >>`,
    stream(RUPEE_DRAWING),
    stream(RUPEE_TO_UNICODE),
    stream(pageContent(report)),
  ];

  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });

  const tableAt = file.length;
  const entries = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${tableAt}\n%%EOF\n`;

  return new Blob([file], { type: "application/pdf" });
}
