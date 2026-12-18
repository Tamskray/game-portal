import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./apiClient";
import { authApi } from "./authApi";

describe("authApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends POST /auth/login with credentials", async () => {
    const spy = vi.spyOn(apiClient, "request").mockResolvedValue({ token: "t" });

    await authApi.login({ email: "a@b.com", password: "123" });
    expect(spy).toHaveBeenCalledWith("/auth/login", {
      method: "POST",
      body: { email: "a@b.com", password: "123" },
      signal: undefined,
    });
  });

  it("sends POST /auth/signup with form data", async () => {
    const spy = vi.spyOn(apiClient, "request").mockResolvedValue({ token: "t" });
    const payload = { username: "test" };

    await authApi.signup(payload);
    expect(spy).toHaveBeenCalledWith("/auth/signup", {
      method: "POST",
      body: payload,
      signal: undefined,
    });
  });
});
