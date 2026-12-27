import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { requestOtp, verifyOtp } from "../../api/authApi";

interface LocationState {
  phoneNumber?: string;
}

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const phoneNumber = state?.phoneNumber ?? "";

  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState("");

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otpCode)) {
      setError("کد تأیید باید دقیقاً ۶ رقم باشد.");
      return;
    }

    try {
      setIsLoading(true);

      const auth = await verifyOtp(phoneNumber, otpCode);

      console.log(auth);

      if (!auth.userId || auth.userId.trim() === "") {
        throw new Error(
          "شناسه کاربر در پاسخ احراز هویت وجود ندارد. پاسخ بک‌اند را بررسی کنید.",
        );
      }

      if (!auth.accessToken) {
        throw new Error("توکن دسترسی در پاسخ احراز هویت وجود ندارد.");
      }

      if (!auth.userRole) {
        throw new Error("نقش کاربر در پاسخ احراز هویت وجود ندارد.");
      }

      localStorage.setItem("accessToken", auth.accessToken);
      localStorage.setItem("refreshToken", auth.refreshToken);
      localStorage.setItem("userId", auth.userId);
      localStorage.setItem("userRole", auth.userRole);

      const role = auth.userRole.toLowerCase();

      if (auth.isNewUser || role === "notset") {
        navigate("/market", {
          replace: true,
        });

        return;
      }

      switch (role) {
        case "customer":
          navigate("/seller/dashboard", {
            replace: true,
          });
          break;

        case "broker":
          navigate("/broker", {
            replace: true,
          });
          break;

        default:
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("userId");
          localStorage.removeItem("userRole");

          setError(
            "نقش حساب کاربری شما معتبر نیست. لطفاً با پشتیبانی تماس بگیرید.",
          );
          break;
      }
    } catch (err: unknown) {
      console.error("OTP verification failed:", err);

      if (err instanceof Error && !axios.isAxiosError(err)) {
        setError(err.message);
      } else if (axios.isAxiosError(err) && err.response?.status === 400) {
        setError("کد تأیید یا اطلاعات واردشده معتبر نیست.");
      } else {
        setError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");

    try {
      setIsResending(true);

      await requestOtp(phoneNumber);

      setMessage("درخواست ارسال مجدد کد با موفقیت ثبت شد.");
    } catch (err: unknown) {
      console.error("Resend OTP failed:", err);

      setError("ارسال مجدد کد ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setIsResending(false);
    }
  };

  if (!phoneNumber) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F6F6F9] p-6"
      >
        <section className="w-full max-w-md rounded-3xl border border-[#E9E9EF] bg-white p-8 text-center shadow-xl">
          <h1 className="text-xl font-black text-[#2F2F38]">
            شماره موبایل یافت نشد
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#6F7180]">
            برای ادامه فرایند احراز هویت، ابتدا شماره موبایل خود را وارد کنید.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            className="mt-6 w-full rounded-xl bg-[#FF9828] px-6 py-3 font-bold text-white transition hover:bg-[#EF7D00]"
          >
            بازگشت به ورود
          </button>
        </section>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F6F6F9] px-5 py-10 text-[#2F2F38]"
      style={{
        fontFamily: "var(--font-fa)",
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[#2F2F38]" />

      <section className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#E9E9EF] bg-white shadow-2xl">
        <div className="h-1.5 bg-[#FF9828]" />

        <div className="p-6 sm:p-9">
          <div className="mb-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF9828] text-xl font-black">
              ب
            </div>

            <p className="text-xs font-bold text-[#C77700]">احراز هویت امن</p>

            <h1 className="mt-3 text-2xl font-black">تأیید شماره موبایل</h1>

            <p className="mt-3 text-sm leading-7 text-[#6F7180]">
              کد تأیید ارسال‌شده به شماره زیر را وارد کنید.
            </p>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F6F6F9] p-4">
              <span dir="ltr" className="font-bold">
                {phoneNumber}
              </span>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="text-xs font-bold text-[#8A5300] hover:underline"
              >
                ویرایش شماره
              </button>
            </div>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label htmlFor="otpCode" className="mb-3 block text-sm font-bold">
                کد تأیید ۶ رقمی
              </label>

              <input
                id="otpCode"
                name="otpCode"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                autoFocus
                maxLength={6}
                value={otpCode}
                onChange={(event) => {
                  setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6));

                  setError("");
                }}
                placeholder="••••••"
                disabled={isLoading}
                className="h-[68px] w-full rounded-2xl border-2 border-[#E9E9EF] bg-[#FAFAFC] text-center text-2xl font-black tracking-[0.7em] outline-none transition focus:border-[#EF7D00] focus:ring-4 focus:ring-[#FF9828]/15 disabled:opacity-60"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-7 text-red-700"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || otpCode.length !== 6}
              className="w-full rounded-2xl bg-[#FF9828] px-5 py-4 font-extrabold text-white transition hover:bg-[#EF7D00] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "در حال بررسی..." : "تأیید و ورود"}
            </button>
          </form>

          <div className="mt-7 border-t border-[#F1F1F5] pt-6 text-center">
            <p className="text-sm text-[#6F7180]">کد تأیید را دریافت نکردید؟</p>

            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || isLoading}
              className="mt-3 rounded-lg px-3 py-2 font-bold text-[#8A5300] transition hover:bg-[#FFF3E5] disabled:opacity-50"
            >
              {isResending ? "در حال ارسال..." : "ارسال مجدد کد"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
