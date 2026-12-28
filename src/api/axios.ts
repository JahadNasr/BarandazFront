import axios from "axios";

/*
 * لایه مرکزی ارتباط با بک‌اند:
 * - baseURL از متغیر محیطی VITE_API_BASE_URL خوانده می‌شود (پیش‌فرض /api با پروکسی Vite)
 * - توکن JWT پس از ورود در localStorage ذخیره شده و به‌صورت خودکار در هدر
 *   Authorization: Bearer ... به همه درخواست‌ها اضافه می‌شود؛ بدون این، همه
 *   Endpointهای احراز هویت‌شده با 401 شکست می‌خوردند.
 * - پیام خطای واقعی سرور استخراج و در error.message قرار می‌گیرد تا UI بتواند
 *   پیام فارسی بک‌اند را نمایش دهد.
 */

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;

    /*
     * ساختارهای ممکن خطای بک‌اند:
     *  1) BadRequest(result.Error)  → بدنه: { code, message, details }
     *  2) GlobalExceptionHandler    → بدنه: { isSuccess:false, error:{message}, errors:[...] }
     */
    const serverMessage =
      data?.message ??
      data?.error?.message ??
      (typeof data?.error === "string" ? data.error : undefined) ??
      (Array.isArray(data?.errors) && data.errors.length > 0
        ? String(data.errors[0])
        : undefined);

    if (serverMessage) {
      error.message = serverMessage;
    } else if (error.code === "ERR_NETWORK") {
      error.message =
        "ارتباط با سرور برقرار نشد. مطمئن شوید بک‌اند در حال اجراست.";
    }

    return Promise.reject(error);
  },
);

export default api;
