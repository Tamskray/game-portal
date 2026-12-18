import { describe, expect, it } from "vitest";
import { getPageCount, getPagesArray } from "./pages";

describe("pages utils", () => {
  it("calculates total page count correctly", () => {
    expect(getPageCount(10, 3)).toBe(4);
    expect(getPageCount(9, 3)).toBe(3);
    expect(getPageCount(0, 3)).toBe(0);
  });

  it("generates zero-based pages array", () => {
    expect(getPagesArray(4)).toEqual([0, 1, 2, 3]);
    expect(getPagesArray(0)).toEqual([]);
  });
});
