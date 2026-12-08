import axios from "axios";
import { getAppKey, clearSession } from "./applicationState";

// The backend address comes from VITE_API_BASE_URL: .env locally,
// .env.production (or an Amplify environment variable) for the live build.
// The localhost fallback is for `npm run dev` only, never a live build.
const baseURL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:5078/api" : "");
if (!baseURL) console.error("VITE_API_BASE_URL is not set -- the portal can't reach the backend.");

const api = axios.create({ baseURL });

// Every call carries this browser's application key (no login in
// self-service); a key that stopped working (opened on another device) goes
// back to the start page.
api.interceptors.request.use((config) => {
  const key = getAppKey();
  if (key) config.headers["x-app-key"] = key;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.response?.data?.code === "APP_KEY_REQUIRED") {
      clearSession();
      if (window.location.pathname !== "/") window.location.assign("/");
    }
    return Promise.reject(error);
  },
);

export default api;
