// Central Axios instance for all API calls

import axios from "axios";
import * as storage from "../utils/storage";


// Use your machine's IP address for physical devices, or localhost for emulators/web
const DEV_HOST = "192.168.1.36"; 
const BASE_URL = `http://${DEV_HOST}:3000`;

console.log("[API] Initializing with BASE_URL:", BASE_URL);

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000, // Increased timeout
});

// Response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API] Success: ${response.config.method.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`[API] Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

// Automatically attach the JWT token to every request
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await storage.getItem("userToken");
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

// Auth
export const registerUser = (data) => apiClient.post("/api/auth/register", data);
export const loginUser    = (data) => apiClient.post("/api/auth/login", data);

// Timetable
export const getTimetable      = ()         => apiClient.get("/api/timetable");
export const getTimetableByDay = (day)      => apiClient.get(`/api/timetable/${day}`);
export const addSubject        = (data)     => apiClient.post("/api/timetable", data);
export const deleteSubject     = (id)       => apiClient.delete(`/api/timetable/${id}`);
export const updateSubject     = (id, data) => apiClient.put(`/api/timetable/${id}`, data);

export default apiClient;