import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/*
 * پروکسی توسعه:
 * - پیش‌فرض به پروفایل «https» بک‌اند وصل می‌شود
 *   (dotnet run --launch-profile https → https://localhost:7175)
 * - مسیرهای بک‌اند پیشوند /api ندارند (مثل /Board و /Otp) — بنابراین
 *   پروکسی با rewrite، پیشوند /api را از مسیر حذف می‌کند.
 * - اگر بک‌اند را با پروفایل http اجرا می‌کنید (http://localhost:5281):
 *     PowerShell:  $env:VITE_PROXY_TARGET="http://localhost:5281"; npm run dev
 *     Bash:        VITE_PROXY_TARGET=http://localhost:5281 npm run dev
 */
const proxyTarget = process.env.VITE_PROXY_TARGET || "https://localhost:7175";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        secure: false, // ← گواهی self-signed بک‌اند نادیده گرفته می‌شود
        rewrite: (path) => path.replace(/^\/api/, ""), // ← بک‌اند پیشوند /api ندارد
      },
    },
  },
});
