import { expect, test } from "bun:test";
import { periodProgress } from "./period-progress";

const empty = { lessonCount: 0, completed: 0, marked: 0, expected: 0 };
test("only the calendar can close a school day", () => {
  expect(periodProgress(false, empty)).toEqual({ status: "pending", progress: "No lessons scheduled" });
  expect(periodProgress(false).status).toBe("pending");
  expect(periodProgress(true, empty).status).toBe("off-day");
  expect(periodProgress(true, {...empty, lessonCount: 4}).status).toBe("off-day");
});

test("working day progress follows the scheduled lessons", () => {
  const day = {...empty, lessonCount: 4, expected: 68};
  expect(periodProgress(false, day).status).toBe("pending");
  expect(periodProgress(false, {...day, completed: 3, marked: 51})).toMatchObject({status:"partial", rate:75});
  expect(periodProgress(false, {...day, completed: 4, marked: 68}).status).toBe("marked");
});
