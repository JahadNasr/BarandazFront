import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { requestOtp } from "../../api/authApi";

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
      setError("دریافت کد تأیید ناموفق بود. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen overflow-hidden bg-[#f7f7f4] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-8 px-5 py-8 lg:grid-cols-2 lg:gap-10 lg:px-10 lg:py-12">
        {/* =========================================================
            BRAND / MARKET SECTION
        ========================================================= */}

        <section className="hidden lg:block">
          <div className="relative flex min-h-[620px] flex-col overflow-hidden rounded-[2rem] border border-[#e6e6e1] bg-white p-10 shadow-xl shadow-black/[0.025]">
            {/* Soft decorative background */}

            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#facc15]/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[#e8f0df] blur-3xl" />

            {/* Decorative circles */}

            <div className="pointer-events-none absolute -left-24 top-32 h-52 w-52 rounded-full border border-[#facc15]/20" />

            <div className="pointer-events-none absolute -left-16 top-40 h-36 w-36 rounded-full border border-[#facc15]/15" />

            {/* Floating dots */}

            <div className="pointer-events-none absolute right-14 top-20 h-2.5 w-2.5 animate-pulse rounded-full bg-[#facc15]" />

            <div
              className="pointer-events-none absolute right-32 top-28 h-1.5 w-1.5 animate-pulse rounded-full bg-[#a8b89a]"
              style={{ animationDelay: "700ms" }}
            />

            <div
              className="pointer-events-none absolute bottom-32 left-20 h-2 w-2 animate-pulse rounded-full bg-[#facc15]"
              style={{ animationDelay: "1200ms" }}
            />

            {/* Logo */}

            <div className="relative z-10 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#facc15] text-black shadow-lg shadow-[#facc15]/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path
                    d="M12 21V11M12 15C5 15 4 8 4 5C11 5 14 9 12 15ZM12 12C12 6 17 3 21 3C21 10 17 13 12 12Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div>
                <h1 className="text-2xl font-black tracking-tight">
                  تالار حراج
                </h1>

                <p className="mt-1 text-xs text-[#737373]">
                  بازار معاملات محصولات کشاورزی
                </p>
              </div>
            </div>

            {/* Main content */}

            <div className="relative z-10 flex flex-1 flex-col justify-center">
              <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#faf7e8] px-4 py-2 text-xs font-bold text-[#806b12]">
                <span className="h-2 w-2 rounded-full bg-[#facc15]" />
                بازار هوشمند کشاورزی
              </span>

              <h2 className="max-w-xl text-[42px] font-black leading-[1.7] tracking-tight">
                معاملات کشاورزی،
                <br />
                <span className="text-[#b08f00]">ساده و شفاف</span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-8 text-[#737373]">
                بستری برای عرضه محصولات، ارتباط میان فعالان بازار و مدیریت
                ساده‌تر معاملات کشاورزی.
              </p>

              {/* Living illustration */}

              <div className="relative mt-12 h-[150px] overflow-hidden">
                {/* Horizon */}

                <div className="absolute bottom-8 left-0 right-0 h-px bg-[#e9e9e3]" />

                {/* Growing line */}

                <svg
                  viewBox="0 0 600 140"
                  fill="none"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 118 C90 118 105 92 175 92 C245 92 255 112 330 78 C405 44 440 62 505 40 C545 27 570 28 600 18"
                    stroke="#e7c52b"
                    strokeWidth="2"
                    strokeDasharray="7 8"
                    strokeLinecap="round"
                  />

                  <path
                    d="M0 130 C80 130 115 113 180 113 C245 113 285 125 350 102 C415 79 455 94 510 72 C550 57 575 60 600 51"
                    stroke="#dfe5d8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Plant */}

                <div className="absolute bottom-7 right-[22%]">
                  <div className="relative h-24 w-20">
                    {/* Stem */}

                    <div className="absolute bottom-0 left-1/2 h-20 w-[2px] -translate-x-1/2 bg-[#8fa27c]" />

                    {/* Leaves */}

                    <div className="absolute bottom-12 left-1/2 h-5 w-10 -translate-x-[85%] -rotate-[28deg] rounded-full rounded-tr-none bg-[#cbd8bd]" />

                    <div className="absolute bottom-16 left-1/2 h-5 w-10 translate-x-[-5%] rotate-[28deg] rounded-full rounded-tl-none bg-[#b9caaa]" />

                    <div className="absolute bottom-4 left-1/2 h-4 w-8 -translate-x-[90%] -rotate-[35deg] rounded-full rounded-tr-none bg-[#d8e2cc]" />
                  </div>
                </div>

                {/* Small floating leaves */}

                <div className="absolute bottom-20 left-[28%] h-3 w-7 -rotate-[25deg] rounded-full rounded-tr-none bg-[#dbe5d3]" />

                <div className="absolute bottom-28 left-[38%] h-2.5 w-6 rotate-[35deg] rounded-full rounded-tl-none bg-[#e4eadf]" />
              </div>
            </div>

            {/* Bottom text */}

            <div className="relative z-10 border-t border-[#eeeeea] pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#faf7e8]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5 text-[#9d8210]"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 21V11M12 15C5 15 4 8 4 5C11 5 14 9 12 15ZM12 12C12 6 17 3 21 3C21 10 17 13 12 12Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div>
                  <p className="text-sm font-bold">
                    از عرضه تا معامله، یک مسیر ساده
                  </p>

                  <p className="mt-1 text-xs text-[#a3a3a3]">
                    تالار حراج، ارتباط میان بازار و فعالان کشاورزی
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            LOGIN SECTION
        ========================================================= */}

        <section className="mx-auto w-full max-w-[590px]">
          {/* Mobile brand */}

          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#facc15] text-black shadow-md shadow-[#facc15]/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <path
                  d="M12 21V11M12 15C5 15 4 8 4 5C11 5 14 9 12 15ZM12 12C12 6 17 3 21 3C21 10 17 13 12 12Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <h1 className="text-xl font-black">تالار حراج</h1>

              <p className="mt-1 text-xs text-[#737373]">
                بازار معاملات محصولات کشاورزی
              </p>
            </div>
          </div>

          {/* Login box */}

          <div className="min-h-[620px] overflow-hidden rounded-[2rem] border border-[#e5e5e0] bg-white shadow-xl shadow-black/[0.025]">
            <div className="h-1.5 bg-[#facc15]" />

            <div className="flex h-[calc(100%-6px)] flex-col justify-center p-6 sm:p-10">
              <div className="mb-8">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#faf7e8] text-[#171717]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-7 w-7"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <path
                      d="M12 14v3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f2] px-3 py-1.5 text-[11px] font-bold text-[#525252]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ca8a04]" />
                  ورود امن به حساب
                </span>

                <h2 className="mt-4 text-2xl font-black tracking-tight">
                  ورود به حساب کاربری
                </h2>

                <p className="mt-3 text-sm leading-7 text-[#737373]">
                  برای ادامه، شماره موبایل خود را وارد کنید. کد تأیید برای شما
                  ارسال خواهد شد.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="phoneNumber"
                    className="mb-3 block text-sm font-bold text-[#262626]"
                  >
                    شماره موبایل
                  </label>

                  <div className="flex h-14 items-center overflow-hidden rounded-2xl border-2 border-[#e5e5e0] bg-[#fafaf8] transition focus-within:border-[#eab308] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#facc15]/15">
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      dir="ltr"
                      value={phoneNumber}
                      onChange={(event) => {
                        setPhoneNumber(
                          event.target.value.replace(/[^\d\s-]/g, ""),
                        );

                        if (error) setError("");
                      }}
                      placeholder="0912 345 6789"
                      maxLength={13}
                      disabled={isLoading}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? "phone-error" : undefined}
                      className="h-full min-w-0 flex-1 bg-transparent px-4 text-left text-base tracking-wider outline-none placeholder:text-[#c4c4c0] disabled:opacity-60"
                    />

                    <div className="mx-3 flex shrink-0 items-center gap-2 border-r border-[#e5e5e0] pr-3 text-sm text-[#525252]">
                      <span aria-hidden="true">🇮🇷</span>

                      <span dir="ltr">+98</span>
                    </div>
                  </div>

                  {error && (
                    <p
                      id="phone-error"
                      role="alert"
                      className="mt-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#facc15] px-5 font-extrabold text-black shadow-lg shadow-[#facc15]/15 transition hover:bg-[#eab308] focus:outline-none focus:ring-4 focus:ring-[#facc15]/25 disabled:cursor-not-allowed disabled:bg-[#e5e5e0] disabled:text-[#a3a3a3] disabled:shadow-none"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="h-5 w-5 animate-spin"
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
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path
                          d="M19 12H5m0 0 6-6m-6 6 6 6"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#eeeeea] bg-[#fafaf8] p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#faf7e8] text-[#806b12]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="m12 3 8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />

                    <path
                      d="m9 12 2 2 4-4"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <p className="text-xs leading-6 text-[#737373]">
                  از شماره موبایل شما برای احراز هویت و دسترسی امن به حساب
                  کاربری برانداز استفاده می‌شود.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs leading-6 text-[#a3a3a3]">
            با ادامه، استفاده از خدمات برانداز را می‌پذیرید.
          </p>
        </section>
      </div>
    </main>
  );
}
