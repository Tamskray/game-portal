import { apiClient } from "./apiClient";

export const postsApi = {
  getPosts({ rubric, limit = 0, page = 0 } = {}, signal) {
    const path = rubric ? `/posts/${rubric}` : "/posts";
    return apiClient.requestWithMeta(
      `${path}?limit=${limit}&page=${page}`,
      { signal }
    );
  },

  getUserPosts(userId, { limit = 0, page = 0 } = {}, signal) {
    return apiClient.requestWithMeta(
      `/posts/user/${userId}?limit=${limit}&page=${page}`,
      { signal }
    );
  },

  getPopularPosts(signal) {
    return apiClient.request("/posts/popular-posts", { signal });
  },

  getPostById(postId, signal) {
    return apiClient.request(`/posts/${postId}`, { signal });
  },

  searchPosts(query, signal) {
    return apiClient.request(
      `/posts/search?q=${encodeURIComponent(query)}`,
      { signal }
    );
  },

  createPost(formData, token, signal) {
    return apiClient.request("/posts", {
      method: "POST",
      body: formData,
      token,
      signal,
    });
  },

  updatePost(postId, formData, token, signal) {
    return apiClient.request(`/posts/${postId}`, {
      method: "PATCH",
      body: formData,
      token,
      signal,
    });
  },

  toggleLike(postId, userId, token, signal) {
    return apiClient.request(`/posts/${postId}/like`, {
      method: "PATCH",
      body: { userId },
      token,
      signal,
    });
  },

  deletePost(postId, token, signal) {
    return apiClient.request(`/posts/${postId}`, {
      method: "DELETE",
      token,
      signal,
    });
  },
};
