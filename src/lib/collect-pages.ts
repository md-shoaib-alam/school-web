export async function collectPages<T extends { id: string }>(getPage: (page: number) => Promise<Response>): Promise<T[]> {
  const rows: T[] = [];
  const ids = new Set<string>();
  let expected: number | undefined;
  for (let page = 1; ; page++) {
    const res = await getPage(page);
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const data = await res.json();
    const total = Number(data.totalItems ?? data.total);
    if (!Array.isArray(data.items) || !Number.isSafeInteger(total) || total < 0) throw new Error('Invalid list response');
    expected ??= total;
    if (expected !== total) throw new Error('Records changed. Please reload.');
    for (const row of data.items) {
      if (!row.id || ids.has(row.id)) throw new Error('Inconsistent records. Please reload.');
      ids.add(row.id);
      rows.push(row);
    }
    if (rows.length === total) return rows;
    if (!data.items.length || rows.length > total) throw new Error('Incomplete list. Please reload.');
  }
}
