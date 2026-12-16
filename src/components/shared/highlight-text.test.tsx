import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HighlightText } from "./highlight-text";

describe("HighlightText", () => {
  test("highlights only the matching characters regardless of case and keeps original text", () => {
    const html = renderToStaticMarkup(<HighlightText text="Rohit Sharma" query="roh" />);
    expect(html).toContain("<mark");
    expect(html).toContain(">Roh</mark>it Sharma");
  });

  test("handles mixed case queries and preserves original casing", () => {
    const html = renderToStaticMarkup(<HighlightText text="anita.rao@school.edu" query="RAO" />);
    expect(html).toContain("anita.<mark");
    expect(html).toContain(">rao</mark>@school.edu");
  });

  test("treats punctuation as plain text rather than regex syntax", () => {
    const html = renderToStaticMarkup(<HighlightText text="C++ (2026) [A.1]" query="c++ (2026)" />);
    expect(html).toContain(">C++</mark>");
    expect(html).toContain(">(2026)</mark>");
    expect(html).toContain("[A.1]");
  });

  test("removes highlight when query is empty or whitespace", () => {
    expect(renderToStaticMarkup(<HighlightText text="Rohit Sharma" query="" />)).toBe("Rohit Sharma");
    expect(renderToStaticMarkup(<HighlightText text="Rohit Sharma" query="   " />)).toBe("Rohit Sharma");
    expect(renderToStaticMarkup(<HighlightText text="Rohit Sharma" />)).toBe("Rohit Sharma");
  });
});
