import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./apiClient";

describe("apiClient", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", {
      getItem: vi.fn(() => JSON.stringify({ token: "test-jwt-token" })),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("attaches Authorization header and returns parsed JSON", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => "12" },
      json: async () => ({ items: ["a", "b"] }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await apiClient.requestWithMeta("/posts?limit=2&page=0");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toContain("/posts?limit=2&page=0");
    expect(options.headers.Authorization).toBe("Bearer test-jwt-token");
    expect(result).toEqual({ data: { items: ["a", "b"] }, totalCount: "12" });
  });

  it("throws an Error with backend message when response is not ok", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      headers: { get: () => null },
      json: async () => ({ message: "User is not authorized" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(apiClient.request("/users")).rejects.toThrow(
      "User is not authorized"
    );
  });
});
