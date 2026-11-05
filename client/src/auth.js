const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error("VITE_API_URL must be configured for production.");
}

export const API_BASE =
  configuredApiUrl || (import.meta.env.DEV ? "http://localhost:3000" : "");
export const TOKEN_KEY = "flowpilot_token";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}, notifyOnUnauthorized = true) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && notifyOnUnauthorized) {
    clearToken();
    window.dispatchEvent(new Event("flowpilot:unauthorized"));
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}
