import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./apiClient";
import { postsApi } from "./postsApi";

describe("postsApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("requests paginated posts with optional rubric", async () => {
    const spy = vi
      .spyOn(apiClient, "requestWithMeta")
      .mockResolvedValue({ data: { posts: [] }, totalCount: "0" });

    await postsApi.getPosts({ rubric: "news", limit: 3, page: 1 });
    expect(spy).toHaveBeenCalledWith("/posts/news?limit=3&page=1", {
      signal: undefined,
    });

    await postsApi.getPosts({ limit: 3, page: 0 });
    expect(spy).toHaveBeenCalledWith("/posts?limit=3&page=0", {
      signal: undefined,
    });
  });

  it("encodes search query in searchPosts", async () => {
    const spy = vi.spyOn(apiClient, "request").mockResolvedValue([]);

    await postsApi.searchPosts("Witcher 3");
    expect(spy).toHaveBeenCalledWith("/posts/search?q=Witcher%203", {
      signal: undefined,
    });
  });

  it("sends PATCH request on toggleLike", async () => {
    const spy = vi.spyOn(apiClient, "request").mockResolvedValue({ likes: {} });

    await postsApi.toggleLike("post-1", "user-1", "jwt-token");
    expect(spy).toHaveBeenCalledWith("/posts/post-1/like", {
      method: "PATCH",
      body: { userId: "user-1" },
      token: "jwt-token",
      signal: undefined,
    });
  });
});
