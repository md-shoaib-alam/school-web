// Browser hardware hints are approximate. Unknown values keep full effects.
export function isVeryLowPerformanceDevice(): boolean {
  if (typeof window === "undefined") return false;
  if (new URLSearchParams(window.location.search).get("perf") === "low") return true;
  const { deviceMemory, hardwareConcurrency } = navigator as Navigator & { deviceMemory?: number };
  return (deviceMemory != null && deviceMemory > 0 && deviceMemory <= 2) ||
    (hardwareConcurrency > 0 && hardwareConcurrency <= 2);
}
