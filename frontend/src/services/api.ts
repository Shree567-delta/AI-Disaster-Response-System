import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Authorization Bearer token automatically if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("disaster_auth_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercept 401 unauthenticated responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired token if necessary
      if (window.location.pathname !== "/login" && window.location.pathname !== "/") {
        localStorage.removeItem("disaster_auth_token");
        localStorage.removeItem("disaster_user_profile");
      }
    }
    return Promise.reject(error);
  }
);
