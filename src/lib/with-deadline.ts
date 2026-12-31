// A shared GraphQL batch or session refresh may outlive this caller.
// Bound the wait even when the underlying request can't be cancelled.
export async function withDeadline<T>(ms: number, run: (signal: AbortSignal) => Promise<T>, parent?: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, ms);
  parent?.addEventListener("abort", abort, { once: true });
  try {
    if (parent?.aborted) throw parent.reason;
    const timeout = new Promise<never>((_, reject) => {
      controller.signal.addEventListener("abort", () => reject(new Error("Request timed out. Please try again.")), { once: true });
    });
    return await Promise.race([run(controller.signal), timeout]);
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener("abort", abort);
  }
}
