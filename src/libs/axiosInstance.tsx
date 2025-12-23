// axiosInstance.ts
import axios from "axios";
import { API_BASE_URL } from "@/utils/api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,   // Backend base URL only for APIs
  withCredentials: true,
});

axiosInstance.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      try {
        // IMPORTANT: Use window.origin to hit the Next.js API route
        await axios.post(`${window.location.origin}/api/refresh`, {}, {
          withCredentials: true
        });

        // Retry original request using updated cookies
        return axiosInstance(original);
      } catch (err) {
        console.log("REFRESH FAILED:", err);
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
