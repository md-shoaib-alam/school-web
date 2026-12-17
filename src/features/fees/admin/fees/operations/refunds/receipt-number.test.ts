import { expect, test } from "bun:test";
import { formatReceiptNumber as format } from "./receipt-number";

test("typing and pasting produce a standard receipt number", () => {
  let value = "";
  for (const char of "rcpt20260001") value = format(value + char);
  expect(value).toBe("RCPT-2026-0001");
  expect(format("rcpt")).toBe("RCPT-");
  expect(format("rcpt2026")).toBe("RCPT-2026-");
  expect(format(" rcpt-2026 00001 ")).toBe("RCPT-2026-00001");
  expect(format("RCPT-2026-0001")).toBe("RCPT-2026-0001");
});

test("backspace and legacy references remain usable", () => {
  expect(format("RCPT-2026", true)).toBe("RCPT-2026");
  expect(format("RCPT", true)).toBe("RCPT");
  expect(format("DEMO-greenwood-0023")).toBe("DEMO-GREENWOOD-0023");
  expect(format("RCPT-1700000000000-ab1234567890")).toBe("RCPT-1700000000000-AB1234567890");
});

test("any prefix is capitalized as it is typed", () => {
  let value = "";
  for (const char of "nb,n,bmbjbj") {
    value = format(value + char);
    expect(value).toBe(value.toUpperCase());
  }
  expect(value).toBe("NB,N,BMBJBJ");
});

test("school codes and five-digit serials work for refunds", () => {
  expect(format("gisrcpt202610000")).toBe("GIS-RCPT-2026-10000");
  expect(format("g2-rcpt-2026-0001")).toBe("G2-RCPT-2026-0001");
});
