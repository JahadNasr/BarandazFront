import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const backendError = error.response?.data?.error;

    if (backendError?.message) {
      error.message = backendError.message;
    }

    return Promise.reject(error);
  },
);

export default api;
