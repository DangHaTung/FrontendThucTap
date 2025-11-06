import axios from "axios";
import toast from "react-hot-toast";

// Lấy baseURL từ .env (ưu tiên Vite)
const API_URL = (import.meta.env.VITE_PUBLIC_URL || "http://localhost:5000/api").replace(/\/$/, "");



// Tạo instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor để tự động thêm token (nếu có)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor để tự động hiển thị lỗi bằng toast
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Chỉ hiển thị toast cho lỗi từ server (có response)
    if (error.response) {
      const message = error.response.data?.message || 'Đã xảy ra lỗi';
      
      // Không hiển thị toast cho lỗi 401 (unauthorized) vì có thể là do hết session
      if (error.response.status !== 401) {
        toast.error(message);
      }
    } else if (error.request) {
      // Lỗi không nhận được response (network error)
      toast.error('Không thể kết nối đến server');
    } else {
      // Lỗi khác
      toast.error(error.message || 'Đã xảy ra lỗi');
    }
    
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await api.post("/login", { email, password });
    return data; // { token, user, ... }
  },

  register: async (email: string, password: string, username: string) => {
    const { data } = await api.post("/register", { email, password, username });
    return data;
  },

  me: async () => {
    const { data } = await api.get("/me");
    return data;
  },

  updateMe: async (payload: { username?: string; avatar?: string; password?: string; confirmPassword?: string }) => {
    const { data } = await api.put("/me", payload);
    return data;
  }
};

export default api;
