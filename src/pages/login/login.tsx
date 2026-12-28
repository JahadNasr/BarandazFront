import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Gavel, Lock, ShieldCheck } from "lucide-react";
import { requestOtp } from "../../api/authApi";

/*
 * صفحه ورود — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * تا زبان بصری این صفحه با تابلوی بازار و پنل‌ها یکی باشد.
 */
export default function Login() {
  const navigate = useNavigate();

  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedPhone = phoneNumber.replace(/\s|-/g, "");

    if (!/^09\d{9}$/.test(normalizedPhone)) {
      setError("لطفاً یک شماره موبایل معتبر وارد کنید.");
      return;
    }

    try {
      setIsLoading(true);

      await requestOtp(normalizedPhone);

      navigate("/verify-otp", {
        state: { phoneNumber: normalizedPhone },
      });
    } catch (err: unknown) {
      console.error("Request OTP failed:", err);

      /* پیام واقعی سرور (مثلاً خطای پارس‌گرین) نمایش داده می‌شود */
      setError(
        err instanceof Error && err.message
          ? `دریافت کد تأیید ناموفق بود: ${err.message}`
          : "دریافت کد تأیید ناموفق بود. لطفاً دوباره تلاش کنید.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main dir="rtl" className="auth-wrap" style={{ fontFamily: "var(--font-fa)" }}>
      {/* نوار اعلان بالای سایت — مطابق طرح مصوب */}
      <div className="announce">
        ورود به بازار با <b>شماره موبایل</b> انجام می‌شود؛ کد تأیید پیامکی برای
        شما ارسال خواهد شد.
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
                ورود امن با کد تأیید
              </span>

              <h1 className="auth-title">ورود به حساب کاربری</h1>

              <p className="auth-sub">
                شماره موبایل خود را وارد کنید تا کد تأیید ۶ رقمی برای شما ارسال
                شود.
              </p>

              <form onSubmit={handleSubmit} style={{ marginTop: 22 }}>
                <label htmlFor="phoneNumber" className="auth-label">
                  شماره موبایل
                </label>

                <div className="auth-field">
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    dir="ltr"
                    value={phoneNumber}
                    onChange={(event) => {
                      setPhoneNumber(event.target.value.replace(/[^\d\s-]/g, ""));
                      if (error) setError("");
                    }}
                    placeholder="0912 345 6789"
                    maxLength={13}
                    disabled={isLoading}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "phone-error" : undefined}
                  />

                  <span className="suffix num" dir="ltr">
                    +98
                  </span>
                </div>

                {error && (
                  <p
                    id="phone-error"
                    role="alert"
                    className="auth-error"
                    style={{ marginTop: 12 }}
                  >
                    <span aria-hidden="true">!</span>
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary auth-btn"
                  style={{ marginTop: 18 }}
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="ic ic-sm animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="opacity-25"
                        />
                        <path
                          d="M21 12a9 9 0 0 0-9-9"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </svg>
                      در حال ارسال درخواست...
                    </>
                  ) : (
                    <>
                      دریافت کد تأیید
                      <Lock className="ic ic-sm" />
                    </>
                  )}
                </button>
              </form>

              <div className="auth-note" style={{ marginTop: 18 }}>
                <ShieldCheck className="ic" />
                <p>
                  از شماره موبایل شما فقط برای احراز هویت و دسترسی امن به حساب
                  کاربری استفاده می‌شود.
                </p>
              </div>

              <div className="auth-alt">
                حساب کاربری ندارید؟ ورود برای اولین بار به‌معنی{" "}
                <button
                  type="button"
                  onClick={() => navigate("/customer/register")}
                >
                  ثبت‌نام مشتری
                </button>{" "}
                است.
              </div>
            </div>
          </section>

          <p className="auth-foot" style={{ marginTop: 14 }}>
            با ادامه، استفاده از خدمات تالار حراج را می‌پذیرید.
          </p>
        </div>
      </div>
    </main>
  );
}
