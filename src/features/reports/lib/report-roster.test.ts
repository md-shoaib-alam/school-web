import { expect, test } from "bun:test";
import { filterRows, mapStudent } from "./report-roster";

test("templates and quick reports sort the filtered roster and renumber rows", () => {
  const rows = ["10", "2", null].map((rollNumber, i) => mapStudent({
    id: String(i), rollNumber, className: "V", academicYear: "2025-2026",
  }, i));
  for (const field of ["roll", "rollNumber"]) {
    const sorted = filterRows(rows, ["V"], ["2025-26"], field);
    expect(sorted.map(r => [r.id, r.sno])).toEqual([["1", 1], ["0", 2], ["2", 3]]);
    expect(filterRows(rows, [], [], field, "desc").map(r => r.id)).toEqual(["0", "1", "2"]);
  }
  expect(filterRows(rows, ["VI"])).toEqual([]);
  expect(rows[0].id).toBe("0");
});
