import { useEffect, useState } from "react";

// Animate the first nonempty list only. Later layout switches use shared motion.
export function useFirstListPaint(ready: boolean) {
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    if (!ready || painted) return;
    const frame = requestAnimationFrame(() => setPainted(true));
    return () => cancelAnimationFrame(frame);
  }, [ready, painted]);
  return !painted;
}
