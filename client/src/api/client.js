import axios from "axios";
import { clearSavedData } from "../installState";
import { reportLoadFailure } from "../pageLoad";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5001/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refreshToken = localStorage.getItem("refresh_token");
    const isAuthCall = original.url.includes("/auth/");

    if (error.response?.status === 401 && refreshToken && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });
        localStorage.setItem("access_token", data.access_token);
        original.headers.Authorization = `Bearer ${data.access_token}`;
        return api(original);
      } catch (problem) {
        if (problem.response) {
          clearSavedData();
          window.location.href = "/login";
        }
      }
    }
    if (original.method === "get") reportLoadFailure(errorMessage(error));
    return Promise.reject(error);
  }
);

export function assetUrl(path) {
  if (path?.startsWith("/api/")) {
    return api.defaults.baseURL.replace(/\/api$/, "") + path;
  }
  return path;
}

export function errorMessage(error) {
  if (!error.response) return "The portal could not be reached. Check the internet connection and try again.";
  const data = error.response.data;
  if (data?.error) return data.error;
  if (data?.errors) return Object.values(data.errors).flat().join(", ");
  return "Something went wrong. Please try again.";
}

export default api;
