import { apiClient } from "./apiClient";

export const authApi = {
  login(credentials, signal) {
    return apiClient.request("/auth/login", {
      method: "POST",
      body: credentials,
      signal,
    });
  },

  signup(formData, signal) {
    return apiClient.request("/auth/signup", {
      method: "POST",
      body: formData,
      signal,
    });
  },
};
