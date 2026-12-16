import { expect, test } from "bun:test";
import { collectPages } from "./collect-pages";

test("complete lists support both roster and fee response formats", async () => {
  for (const field of ["totalItems", "total"]) {
    const items = Array.from({ length: 201 }, (_, index) => ({ id: String(index) }));
    const result = await collectPages(async page => Response.json({
      items: items.slice((page - 1) * 100, page * 100), [field]: items.length,
    }));
    expect(result).toEqual(items);
  }
});
test("failed or inconsistent pages never produce a partial report", async () => {
  for (const second of [new Response(null, { status: 500 }), Response.json({ items: [], total: 2 }),
    Response.json({ items: [{ id: "a" }], total: 2 }), Response.json({ items: [{ id: "b" }], total: 3 })]) {
    await expect(collectPages(async page => page === 1 ? Response.json({ items: [{ id: "a" }], total: 2 }) : second)).rejects.toThrow();
  }
});
