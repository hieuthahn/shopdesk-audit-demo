import { describe, expect, it } from "vitest";
import { parseInlineMarkdown } from "../src/lib/inlineMarkdown";

describe("parseInlineMarkdown", () => {
  it("turns bold and inline code from a model reply into segments", () => {
    expect(parseInlineMarkdown("Order 1042 has **shipped**. Your tracking number is `KWX-0001042`.")).toEqual([
      { kind: "text", text: "Order 1042 has " },
      { kind: "bold", text: "shipped" },
      { kind: "text", text: ". Your tracking number is " },
      { kind: "code", text: "KWX-0001042" },
      { kind: "text", text: "." },
    ]);
  });

  it("returns no segments for an empty reply", () => {
    expect(parseInlineMarkdown("")).toEqual([]);
  });

  it("keeps unmatched markers and plain asterisks as text", () => {
    expect(parseInlineMarkdown("2 * 3 = 6, **not closed, and a ` alone")).toEqual([
      { kind: "text", text: "2 * 3 = 6, **not closed, and a ` alone" },
    ]);
  });

  it("does not join markers across lines", () => {
    expect(parseInlineMarkdown("**one\ntwo**")).toEqual([{ kind: "text", text: "**one\ntwo**" }]);
  });

  it("keeps markup inside inline code literal", () => {
    expect(parseInlineMarkdown("Type `**bold**` here")).toEqual([
      { kind: "text", text: "Type " },
      { kind: "code", text: "**bold**" },
      { kind: "text", text: " here" },
    ]);
  });
});
