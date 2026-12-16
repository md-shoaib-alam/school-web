"use client";

export function HighlightText({ text, query }: { text?: string | null; query?: string }) {
  if (!text) return null;
  const q = query?.trim();
  if (!q) return <>{text}</>;
  const tokens = Array.from(
    new Set(q.split(/\s+/).filter((t) => t.length > 0)),
  ).sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return <>{text}</>;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  const parts = text.split(regex);
  if (parts.length <= 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        tokenSet.has(part.toLowerCase()) ? (
          <mark
            key={i}
            className="bg-blue-100 text-blue-700 underline decoration-blue-500/70 decoration-2 underline-offset-2 dark:bg-blue-950/70 dark:text-blue-300 rounded-[3px] px-0.5 font-semibold"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
