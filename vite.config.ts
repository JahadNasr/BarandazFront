import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/*
 * پروکسی توسعه:
 * - پیش‌فرض به پروفایل «http» بک‌اند وصل می‌شود (dotnet run → http://localhost:5281)
 * - اگر بک‌اند را با پروفایل https اجرا می‌کنید:
 *     PowerShell:  $env:VITE_PROXY_TARGET="https://localhost:7175"; npm run dev
 *     Bash:        VITE_PROXY_TARGET=https://localhost:7175 npm run dev
 */
const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5281";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        secure: false, // ← گواهی self-signed بک‌اند نادیده گرفته می‌شود
      },
    },
  },
});
