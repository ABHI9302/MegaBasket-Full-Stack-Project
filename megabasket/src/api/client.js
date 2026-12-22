
// Central Spring Boot Backend Configuration

export const API_URL =
  (import.meta.env.VITE_API_URL || "http://localhost:9595").replace(/\/$/, "");

export const USE_BACKEND = true;

const TOKEN_KEY = "cfh_token";

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export async function api(path, { method = "GET", body } = {}) {

  const headers = {
    "Content-Type": "application/json",
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;

  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Backend is not connected. Please start the Spring Boot server."
    );
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
    }

    throw new Error(
      data?.message || `Request failed (${res.status})`
    );
  }

  return data;
}
