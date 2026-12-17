import { apiClient } from "./apiClient";

export const gamesApi = {
  getGameById(gameId, signal) {
    return apiClient.request(`/games/${gameId}`, { signal });
  },

  searchGames(query, signal) {
    return apiClient.request(
      `/games/search?q=${encodeURIComponent(query)}`,
      { signal }
    );
  },

  createGame(formData, token, signal) {
    return apiClient.request("/games", {
      method: "POST",
      body: formData,
      token,
      signal,
    });
  },

  updateGame(gameId, formData, token, signal) {
    return apiClient.request(`/games/${gameId}`, {
      method: "PATCH",
      body: formData,
      token,
      signal,
    });
  },

  deleteGame(gameId, token, signal) {
    return apiClient.request(`/games/${gameId}`, {
      method: "DELETE",
      token,
      signal,
    });
  },
};
