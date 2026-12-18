// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { usePagination } from "./pagination-hook";

describe("usePagination", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with given limit and updates pagesArray", () => {
    const { result } = renderHook(() =>
      usePagination({ initialLimit: 3, persistSession: false })
    );

    expect(result.current.limit).toBe(3);
    expect(result.current.page).toBe(0);

    act(() => {
      result.current.updateTotalCount(10);
    });

    expect(result.current.totalPages).toBe(4);
    expect(result.current.pagesArray).toEqual([0, 1, 2, 3]);
  });

  it("changes page, saves to localStorage, and calls callback", () => {
    const onPageChange = vi.fn();
    const { result } = renderHook(() =>
      usePagination({ initialLimit: 4, persistSession: true })
    );

    act(() => {
      result.current.changePage(2, onPageChange);
    });

    expect(result.current.page).toBe(2);
    expect(onPageChange).toHaveBeenCalledWith(4, 2);
    expect(JSON.parse(localStorage.getItem("sessionData"))).toEqual({
      postPage: 2,
    });
  });
});
