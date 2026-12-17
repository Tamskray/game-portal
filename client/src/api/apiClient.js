const BASE_URL = process.env.REACT_APP_API_URL;

const getStoredToken = () => {
  try {
    const raw = localStorage.getItem("userData");
    return raw ? JSON.parse(raw)?.token : null;
  } catch {
    return null;
  }
};

async function requestRaw(
  endpoint,
  { method = "GET", body = null, headers = {}, token, signal } = {}
) {
  const finalHeaders = { ...headers };
  const authToken = token || getStoredToken();

  if (authToken && !finalHeaders.Authorization) {
    finalHeaders.Authorization = `Bearer ${authToken}`;
  }

  let preparedBody = body;
  if (body && !(body instanceof FormData) && typeof body !== "string") {
    preparedBody = JSON.stringify(body);
    if (!finalHeaders["Content-Type"]) {
      finalHeaders["Content-Type"] = "application/json";
    }
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    body: preparedBody,
    headers: finalHeaders,
    signal,
  });

  const totalCount = response.headers.get("X-Total-Count");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed");
  }

  return { data, totalCount };
}

export const apiClient = {
  async request(endpoint, options) {
    const { data } = await requestRaw(endpoint, options);
    return data;
  },
  requestWithMeta: requestRaw,
};
