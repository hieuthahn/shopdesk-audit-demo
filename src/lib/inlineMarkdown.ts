export type InlineSegment = { kind: "text" | "bold" | "code"; text: string };

const INLINE_TOKEN = /`([^`\n]+)`|\*\*([^*\n]+)\*\*/g;

export function parseInlineMarkdown(source: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let cursor = 0;
  for (const match of source.matchAll(INLINE_TOKEN)) {
    if (match.index > cursor) segments.push({ kind: "text", text: source.slice(cursor, match.index) });
    segments.push(match[1] === undefined ? { kind: "bold", text: match[2] } : { kind: "code", text: match[1] });
    cursor = match.index + match[0].length;
  }
  if (cursor < source.length) segments.push({ kind: "text", text: source.slice(cursor) });
  return segments;
}
