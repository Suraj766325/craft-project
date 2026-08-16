import axios from "axios";
import { store } from "../store/store.js";
import { clearCredentials, setCredentials } from "../slices/authSlice.js";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes("/auth/refresh")) {
      original._retry = true;
      try {
        const { data } = await api.post("/auth/refresh");
        store.dispatch(setCredentials(data.data));
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch (refreshError) {
        store.dispatch(clearCredentials());
      }
    }
    return Promise.reject(error);
  }
);

export const uploadConfig = { headers: { "Content-Type": "multipart/form-data" } };
