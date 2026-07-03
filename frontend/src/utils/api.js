import axios from "axios";

// Base URL comes from an env var so the same build works locally and on Vercel.
// Locally: create frontend/.env with VITE_API_URL=http://localhost:4000/api
// On Vercel: set VITE_API_URL in the project's Environment Variables to your
// deployed backend URL, e.g. https://your-backend.onrender.com/api
export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const api = axios.create({
  baseURL: BASE_URL,
});

// Attach the token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is invalid/expired, force logout so the UI doesn't get stuck
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
