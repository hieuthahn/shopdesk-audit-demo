import { Fragment } from "react";
import { parseInlineMarkdown } from "../lib/inlineMarkdown";

export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseInlineMarkdown(text).map((segment, index) => {
        if (segment.kind === "bold") return <strong key={index}>{segment.text}</strong>;
        if (segment.kind === "code") return <code key={index}>{segment.text}</code>;
        return <Fragment key={index}>{segment.text}</Fragment>;
      })}
    </>
  );
}
