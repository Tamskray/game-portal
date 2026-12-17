import { apiClient } from "./apiClient";

export const commentsApi = {
  getByPostId(postId, { limit = 0, page = 0 } = {}, signal) {
    return apiClient.requestWithMeta(
      `/comments/post/${postId}?limit=${limit}&page=${page}`,
      { signal }
    );
  },

  createComment(payload, token, signal) {
    return apiClient.request("/comments", {
      method: "POST",
      body: payload,
      token,
      signal,
    });
  },

  deleteComment(commentId, token, signal) {
    return apiClient.request(`/comments/${commentId}`, {
      method: "DELETE",
      token,
      signal,
    });
  },
};
