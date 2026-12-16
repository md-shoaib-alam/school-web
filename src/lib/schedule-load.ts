// Coalesce immediately superseded mounts, filters and tab changes. Return the
// cleanup directly from the effect so obsolete loads never start.
export function scheduleLoad(load: () => unknown) {
  const timer = setTimeout(() => { void load(); }, 0);
  return () => clearTimeout(timer);
}
