/**
 * How a person uses the app. Fields, sliders, buttons and links are found by the names on the
 * approved screens (prototype/index.html).
 */
import { act, createElement } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, vi } from "vitest";

export const FIELD = {
  amount: /loan amount/i,
  instalment: /monthly instalment/i,
  rate: /yearly rate/i,
  years: /length in years/i,
} as const;
export type Field = keyof typeof FIELD;

const SLIDER: Record<Field, RegExp> = {
  amount: /amount/i,
  instalment: /instalment/i,
  rate: /rate/i,
  years: /length|years/i,
};

export const CALCULATOR = {
  home: { link: /^home loan$/i, field: "amount", max: "20000000" },
  car: { link: /^car loan$/i, field: "amount", max: "5000000" },
  personal: { link: /^personal loan$/i, field: "amount", max: "4000000" },
  afford: { link: /^affordability$/i, field: "instalment", max: "500000" },
} as const;
export type Calculator = keyof typeof CALCULATOR;

/** Opens the app as a new visit does: the plain address and freshly loaded code. */
export async function openApp() {
  window.history.replaceState(null, "", "/");
  vi.resetModules();
  const { App } = await import("../App");
  const view = render(createElement(App));
  return { user: userEvent.setup(), view };
}
export type User = Awaited<ReturnType<typeof openApp>>["user"];

export const box = (field: Field) => screen.getByRole<HTMLInputElement>("textbox", { name: FIELD[field] });
export const slider = (field: Field) => screen.getByRole<HTMLInputElement>("slider", { name: SLIDER[field] });

/** What a field holds, without the commas. */
export const entry = (field: Field) => box(field).value.replace(/[,\s]/g, "");

export async function show(user: User, calculator: Calculator) {
  const { link, field, max } = CALCULATOR[calculator];
  const control =
    screen.queryByRole("link", { name: link }) ??
    screen.queryByRole("tab", { name: link }) ??
    screen.getByRole("button", { name: link });
  await user.click(control);
  await waitFor(() => expect(slider(field).getAttribute("max")).toBe(max));
}

/** Types a value into a field and leaves it. An empty value empties the field. */
export async function enter(user: User, field: Field, value: string) {
  await user.clear(box(field));
  if (value !== "") await user.type(box(field), value);
  await user.tab();
}

export function slide(field: Field, value: string) {
  fireEvent.change(slider(field), { target: { value } });
}

/** The words on the page, without what is hidden. */
export function pageText() {
  const copy = document.body.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[hidden], [aria-hidden='true']").forEach((node) => node.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ");
}

/** Whether a result is on the page with its name, such as "Total interest" and "₹27,06,939". */
export function result(name: string, figure: string) {
  return new RegExp(`${name}[^₹\\d]{0,30}₹ ?${figure.replace("₹", "")}(?!,?\\d)`, "i").test(pageText());
}

export function expectResults(instalment: string, interest: string, total: string) {
  expect(result("instalment", instalment), `instalment ${instalment} is shown`).toBe(true);
  expect(result("total interest", interest), `total interest ${interest} is shown`).toBe(true);
  expect(result("total payment", total), `total payment ${total} is shown`).toBe(true);
}

/** Every rupee figure on the page. */
export const figures = () => (pageText().match(/₹ ?\d+(?:,\d+)*/g) ?? []).map((f) => f.replace(" ", ""));

export const chart = () => screen.queryByRole("img", { name: /principal[\s\S]*interest|pie|chart/i });

/**
 * No results, chart or table: the only rupee figures left on the page are the limits of the
 * calculator, which the slider ends and the messages may name.
 */
export function expectNoResults(limits: string[]) {
  expect(figures().filter((figure) => !limits.includes(figure))).toEqual([]);
  expect(screen.queryByRole("table"), "no table").toBeNull();
  expect(chart(), "no chart").toBeNull();
}

export const HOME_LIMITS = ["₹1,00,000", "₹2,00,00,000"];
export const CAR_LIMITS = ["₹1,00,000", "₹50,00,000"];
export const PERSONAL_LIMITS = ["₹50,000", "₹40,00,000"];
export const AFFORD_LIMITS = ["₹1,000", "₹5,00,000"];

/** The message that belongs to a field: the text that the field names as its description. */
export function messageOf(field: Field) {
  const input = box(field);
  const ids = `${input.getAttribute("aria-describedby") ?? ""} ${input.getAttribute("aria-errormessage") ?? ""}`;
  return ids
    .split(/\s+/)
    .map((id) => (id ? document.getElementById(id) : null))
    .filter((node): node is HTMLElement => node !== null && !node.closest("[hidden]"))
    .map((node) => node.textContent ?? "")
    .join(" ")
    .trim();
}

/** The rows of the yearly table, each as its cells without "₹" and spaces around them. */
export function tableRows() {
  return Array.from(screen.getByRole("table").querySelectorAll("tr"))
    .map((row) => Array.from(row.querySelectorAll("th, td")).map((cell) => (cell.textContent ?? "").replace(/₹/g, "").trim()))
    .filter((cells) => /^year \d+$/i.test(cells[0] ?? ""));
}

/** Catches the files that the page hands to the browser to save. */
export function catchDownloads() {
  const files: Blob[] = [];
  const create = URL.createObjectURL;
  const revoke = URL.revokeObjectURL;
  URL.createObjectURL = (blob: Blob | MediaSource) => {
    files.push(blob as Blob);
    return `blob:test-${files.length}`;
  };
  URL.revokeObjectURL = () => {};
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  return {
    files,
    restore() {
      if (create) URL.createObjectURL = create;
      if (revoke) URL.revokeObjectURL = revoke;
      click.mockRestore();
    },
  };
}
export type Downloads = ReturnType<typeof catchDownloads>;

export type FileKind = "PDF" | "Excel";

export const downloadControl = (kind: FileKind) => {
  const name = new RegExp(kind, "i");
  return screen.queryByRole("button", { name }) ?? screen.queryByRole("link", { name });
};

export async function download(user: User, downloads: Downloads, kind: FileKind) {
  const before = downloads.files.length;
  const control = downloadControl(kind);
  expect(control, `a ${kind} download button`).not.toBeNull();
  await user.click(control as HTMLElement);
  await waitFor(() => expect(downloads.files.length).toBeGreaterThan(before));
  return downloads.files[before] as Blob;
}

/** Tries to download. The button may be missing or switched off, and no file may come out. */
export async function tryDownload(user: User, kind: FileKind) {
  const control = downloadControl(kind);
  if (control) await user.click(control);
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
}
