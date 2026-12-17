import { apiClient } from "./apiClient";

export const usersApi = {
  getUsers(token, signal) {
    return apiClient.request("/users", { token, signal });
  },

  getUserById(userId, signal) {
    return apiClient.request(`/users/${userId}`, { signal });
  },

  getUserProfile(userId, { limit = 0, page = 0 } = {}, token, signal) {
    return apiClient.requestWithMeta(
      `/users/profile/${userId}?limit=${limit}&page=${page}`,
      { token, signal }
    );
  },

  updateProfile(userId, formData, token, signal) {
    return apiClient.request(`/users/update-profile/${userId}`, {
      method: "PATCH",
      body: formData,
      token,
      signal,
    });
  },

  changeRole(userId, newRole, token, signal) {
    return apiClient.request(`/users/role/${userId}`, {
      method: "PATCH",
      body: { newRole },
      token,
      signal,
    });
  },

  deleteUser(userId, token, signal) {
    return apiClient.request(`/users/${userId}`, {
      method: "DELETE",
      token,
      signal,
    });
  },
};
