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
        console.log("🔄 Attempting to refresh token...");
        // IMPORTANT: Use window.origin to hit the Next.js API route
        const refreshResponse = await axios.post(`${window.location.origin}/api/refresh`, {}, {
          withCredentials: true,
          timeout: 5000
        });

        if (refreshResponse.data.success) {
          console.log("✅ Token refreshed successfully");
          // Retry original request using updated cookies
          return axiosInstance(original);
        } else {
          console.error("❌ Token refresh returned unsuccessful:", refreshResponse.data.message);
          // Clear auth and redirect to login
          window.location.href = "/sign-in";
          return Promise.reject(error);
        }
      } catch (err: any) {
        console.error("❌ Token refresh failed:", {
          message: err?.response?.data?.message || err?.message,
          status: err?.response?.status,
        });
        // Clear auth and redirect to login
        window.location.href = "/sign-in";
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
