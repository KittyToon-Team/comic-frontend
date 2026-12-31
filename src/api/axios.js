import axios from "axios";

// In development, use Vite's proxy so the browser talks to the frontend origin.
// In production, set VITE_API_BASE_URL to the backend origin (without /api).
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");

export function resolveImageUrl(url) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    const path = url.startsWith("/") ? url : `/${url}`;
    return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

const api = axios.create({
    baseURL: API_BASE_URL ? `${API_BASE_URL}/api` : "/api",
    timeout: 15000,
});

api.interceptors.request.use(
    (config) => {
        // A malformed/stale local session must never prevent a public login request.
        try {
            const raw = localStorage.getItem("currentUser");
            const user = raw ? JSON.parse(raw) : null;
            if (user?.token) {
                config.headers = config.headers || {};
                config.headers.Authorization = `Bearer ${user.token}`;
            }
        } catch {
            localStorage.removeItem("currentUser");
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        if (status === 401) {
            localStorage.removeItem("currentUser");
            const currentPath = window.location.pathname;
            if (
                currentPath.startsWith("/admin") ||
                currentPath.startsWith("/profile") ||
                currentPath.startsWith("/topup")
            ) {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
