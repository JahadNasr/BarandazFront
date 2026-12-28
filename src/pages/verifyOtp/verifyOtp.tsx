import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Gavel, MessageSquareDot } from "lucide-react";
import { requestOtp, verifyOtp } from "../../api/authApi";

interface LocationState {
  phoneNumber?: string;
}

/*
 * صفحه تأیید کد — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css).
 * منطق (ذخیره توکن‌ها و مسیریابی بر اساس نقش) بدون تغییر حفظ شده است.
 */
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
        setError(
          err.message && err.message !== "Bad Request"
            ? err.message
            : "کد تأیید یا اطلاعات واردشده معتبر نیست.",
        );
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

      setError(
        err instanceof Error && err.message
          ? `ارسال مجدد کد ناموفق بود: ${err.message}`
          : "ارسال مجدد کد ناموفق بود. دوباره تلاش کنید.",
      );
    } finally {
      setIsResending(false);
    }
  };

  if (!phoneNumber) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center p-6"
        style={{ background: "var(--bg)", fontFamily: "var(--font-fa)" }}
      >
        <section className="auth-card" style={{ maxWidth: 420 }}>
          <div className="auth-strip" />

          <div className="auth-body text-center">
            <h1 className="auth-title" style={{ fontSize: 17 }}>
              شماره موبایل یافت نشد
            </h1>

            <p className="auth-sub">
              برای ادامه فرایند احراز هویت، ابتدا شماره موبایل خود را وارد کنید.
            </p>

            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="btn btn-primary auth-btn"
              style={{ marginTop: 18 }}
            >
              بازگشت به ورود
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main dir="rtl" className="auth-wrap" style={{ fontFamily: "var(--font-fa)" }}>
      <div className="announce">
        کد تأیید تا <b>۲ دقیقه</b> اعتبار دارد؛ در صورت دریافت نشدن از دکمه
        «ارسال مجدد کد» استفاده کنید.
      </div>

      <div className="auth-shell">
        <div>
          <section className="auth-card">
            <div className="auth-strip" />

            <div className="auth-body">
              {/* برند */}
              <div className="auth-brand">
                <span className="brand-mark">
                  <Gavel className="ic" />
                </span>

                <span className="brand-txt">
                  <b>تالار حراج برانداز</b>
                  <small>بازار معاملات محصولات کشاورزی</small>
                </span>
              </div>

              <span
                className="status-tag st-open"
                style={{ marginBottom: 10 }}
              >
                <i />
                احراز هویت امن
              </span>

              <h1 className="auth-title">تأیید شماره موبایل</h1>

              <p className="auth-sub">
                کد تأیید ۶ رقمی ارسال‌شده به شماره زیر را وارد کنید.
              </p>

              <div className="auth-phone-chip">
                <b className="num">{phoneNumber}</b>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="btn btn-ghost"
                  style={{ padding: "6px 12px", fontSize: 11.5 }}
                >
                  ویرایش شماره
                </button>
              </div>

              <form onSubmit={handleVerify} style={{ marginTop: 20 }}>
                <label htmlFor="otpCode" className="auth-label">
                  کد تأیید ۶ رقمی
                </label>

                <div className="auth-field">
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
                    className="otp-input num"
                  />
                </div>

                {error && (
                  <p role="alert" className="auth-error" style={{ marginTop: 12 }}>
                    <span aria-hidden="true">!</span>
                    <span>{error}</span>
                  </p>
                )}

                {message && (
                  <p role="status" className="auth-ok" style={{ marginTop: 12 }}>
                    <span aria-hidden="true">✓</span>
                    <span>{message}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || otpCode.length !== 6}
                  className="btn btn-primary auth-btn"
                  style={{ marginTop: 18 }}
                >
                  {isLoading ? "در حال بررسی..." : "تأیید و ورود"}
                </button>
              </form>

              <div className="auth-alt">
                کد تأیید را دریافت نکردید؟{" "}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending || isLoading}
                >
                  {isResending ? "در حال ارسال..." : "ارسال مجدد کد"}
                </button>
              </div>

              <div className="auth-note" style={{ marginTop: 16 }}>
                <MessageSquareDot className="ic" />
                <p>
                  برای اصلاح شماره، از دکمه{" "}
                  <ArrowRight
                    className="ic"
                    style={{ width: 12, height: 12, verticalAlign: "middle" }}
                  />{" "}
                  «ویرایش شماره» استفاده کنید.
                </p>
              </div>
            </div>
          </section>

          <p className="auth-foot" style={{ marginTop: 14 }}>
            در صورت بروز مشکل در دریافت کد، با پشتیبانی تالار حراج تماس بگیرید.
          </p>
        </div>
      </div>
    </main>
  );
}
