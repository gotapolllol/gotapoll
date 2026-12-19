//src/api/axios.js



import config from "@/config/config";
import axios from "axios";

const api = axios.create({
  baseURL: `${config.APP_URL || ""}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// console.log(config.APP_URL)

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response?.data,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(
        new Event("auth:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;

