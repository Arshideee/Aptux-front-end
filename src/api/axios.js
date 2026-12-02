import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "https://localhost:7084/api";

export const TOKEN_KEYS = { access: "aptux_access", refresh: "aptux_refresh" };

const api = axios.create({ baseURL: BASE_URL });

// The store registers this so axios can log the user out without importing the store.
let onAuthFailed = () => {};
export const setAuthFailedHandler = (fn) => {
  onAuthFailed = fn;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEYS.access);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null; // only one refresh at a time

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";
    const isAuthCall = url.includes("/Auth/login") || url.includes("/Auth/refresh-token");

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      const refreshToken = localStorage.getItem(TOKEN_KEYS.refresh);
      if (!refreshToken) {
        onAuthFailed();
        return Promise.reject(error);
      }

      try {
        if (!refreshing) {
          refreshing = axios
            .post(`${BASE_URL}/Auth/refresh-token`, { refreshToken })
            .then((r) => r.data)
            .finally(() => {
              refreshing = null;
            });
        }
        const data = await refreshing;

        localStorage.setItem(TOKEN_KEYS.access, data.accessToken);
        if (data.refreshToken) localStorage.setItem(TOKEN_KEYS.refresh, data.refreshToken);

        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        onAuthFailed();
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  }
);

// Turns any API error into a readable string
export const errorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  const d = err?.response?.data;
  if (!d) return err?.message === "Network Error" ? "Cannot reach the server." : fallback;
  if (typeof d === "string") return d;
  if (d.message) return d.message;
  if (d.errors) return Object.values(d.errors).flat().join(" ");
  return d.title || fallback;
};

export default api;
