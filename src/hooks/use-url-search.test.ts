import { expect, test } from "bun:test";
import { listHref } from "./use-url-search";

for (const list of ["staff","teachers","parents"]) {
  test(list+" search keeps filters and resets pagination", () => {
    const url = "https://example.test/demo/"+list+"?page=4&limit=30&tag=a&tag=b#list";
    const path = listHref(url,{search:"A & B",page:""});
    expect(path).toEqual("/demo/"+list+"?limit=30&tag=a&tag=b&search=A+%26+B#list");
    expect(listHref(new URL(path,url).href,{search:""})).toEqual("/demo/"+list+"?limit=30&tag=a&tag=b#list");
  });
}
