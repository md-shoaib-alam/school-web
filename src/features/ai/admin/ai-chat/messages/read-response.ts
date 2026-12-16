export async function readChatResponse(res: Response, preview: (text: string) => void) {
  if (!res.body || !res.headers.get("content-type")?.includes("application/x-ndjson")) return res.json();
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Incomplete reply");
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line);
        if (event.result) return event.result;
        if (event.progress) preview(event.progress);
        if (typeof event.delta === "string") {
          if (!event.delta) text = "";
          text += event.delta;
          preview(text);
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
