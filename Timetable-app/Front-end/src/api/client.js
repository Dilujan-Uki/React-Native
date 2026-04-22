// src/api/client.js
// Central Axios instance for all API calls
// Change BASE_URL to your computer's local IP when testing on phone

import axios from "axios";
import * as SecureStore from "expo-secure-store";

// ⚠️ IMPORTANT: Replace with your computer's local IP address
// Find it by running: ipconfig (Windows) or ifconfig (Mac/Linux)
// Example: http://192.168.1.5:3000
// Do NOT use localhost - that points to the phone itself, not your PC!
const BASE_URL = "http://192.168.1.YOUR_IP:3000";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
});

// ─────────────────────────────────────────
// Request Interceptor
// Automatically attaches the JWT token to every request
// ─────────────────────────────────────────
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync("userToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.log("Could not load token:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────────────────
// API Functions
// ─────────────────────────────────────────

// Auth
export const registerUser = (data) => apiClient.post("/api/auth/register", data);
export const loginUser = (data) => apiClient.post("/api/auth/login", data);

// Timetable
export const getTimetable = () => apiClient.get("/api/timetable");
export const getTimetableByDay = (day) => apiClient.get(`/api/timetable/${day}`);
export const addSubject = (data) => apiClient.post("/api/timetable", data);
export const deleteSubject = (id) => apiClient.delete(`/api/timetable/${id}`);
export const updateSubject = (id, data) => apiClient.put(`/api/timetable/${id}`, data);

export default apiClient;