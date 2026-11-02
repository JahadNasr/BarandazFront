import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  registerCustomer,
  type CustomerRole,
} from "../../api/customerRegistrationApi";

export default function CustomerRegistration() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [email, setEmail] = useState("");
  const [customerRole, setCustomerRole] = useState<CustomerRole>(3);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    // شناسه کاربر از زمان احراز هویت در localStorage ذخیره شده است.
    // چون UserId بسیار بزرگ است، باید آن را string نگه داریم.
    const userId = localStorage.getItem("userId");

    if (!userId) {
      setError(
        "شناسه کاربر موجود نیست. لطفاً دوباره وارد شوید و احراز هویت را انجام دهید.",
      );
      navigate("/login", { replace: true });
      return;
    }

    if (!/^\d{10}$/.test(nationalCode)) {
      setError("کد ملی باید دقیقاً ۱۰ رقم باشد.");
      return;
    }

    if (!name.trim() || !lastName.trim()) {
      setError("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    setLoading(true);

    try {
      await registerCustomer({
        userId,
        name: name.trim(),
        lastName: lastName.trim(),
        nationalCode,
        customerRole,
        email: email.trim() || null,
      });

      setSuccess("اطلاعات شما با موفقیت ثبت شد.");

      navigate("/seller/dashboard", {
        replace: true,
        state: {
          customerRegistered: true,
        },
      });
    } catch (err: unknown) {
      console.error("Customer registration failed:", err);

      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosError = err as {
          response?: {
            status?: number;
            data?: {
              message?: string;
              title?: string;
            };
          };
        };

        const serverMessage =
          axiosError.response?.data?.message ??
          axiosError.response?.data?.title;

        if (serverMessage) {
          setError(serverMessage);
        } else if (axiosError.response?.status === 400) {
          setError("اطلاعات ارسال‌شده معتبر نیست.");
        } else if (axiosError.response?.status === 401) {
          setError("احراز هویت شما منقضی شده است. دوباره وارد شوید.");
        } else {
          setError("ثبت اطلاعات با خطا مواجه شد. دوباره تلاش کنید.");
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#e5e5e0] bg-[#fafaf8] px-4 py-3 text-right text-[#171717] outline-none transition placeholder:text-neutral-400 focus:border-[#eab308] focus:ring-2 focus:ring-yellow-200";

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] px-4 py-8 text-[#171717] sm:py-12"
      style={{ fontFamily: "Shabnam, Vazirmatn, sans-serif" }}
    >
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5">
        <div className="grid md:grid-cols-[0.85fr_1.15fr]">
          {/* معرفی */}
          <section className="relative overflow-hidden bg-[#171717] p-7 text-white sm:p-10">
            <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full border-[30px] border-yellow-400/10" />

            <button
              type="button"
              onClick={() => navigate("/market")}
              className="relative mb-12 text-sm text-neutral-300 transition hover:text-yellow-400"
            >
              ← بازگشت به بازار
            </button>

            <div className="relative">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#facc15] text-2xl font-black text-black">
                ب
              </div>

              <p className="mb-3 text-sm font-semibold text-[#facc15]">
                به برانداز خوش آمدید
              </p>

              <h1 className="mb-5 text-3xl font-black leading-relaxed sm:text-4xl">
                شروع فعالیت
                <br />
                در بازار معاملات
              </h1>

              <p className="max-w-sm text-sm leading-8 text-neutral-300">
                اطلاعات خود را ثبت کنید تا بتوانید به‌عنوان خریدار، فروشنده یا
                هر دو در بازار فعالیت کنید.
              </p>

              <div className="mt-10 space-y-4 text-sm text-neutral-200">
                <p>✓ ثبت اطلاعات هویتی</p>
                <p>✓ انتخاب نوع فعالیت</p>
                <p>✓ دسترسی به امکانات بازار</p>
              </div>
            </div>
          </section>

          {/* فرم */}
          <section className="p-6 sm:p-10 lg:p-12">
            <div className="mb-8">
              <span className="mb-3 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                ثبت‌نام مشتری
              </span>

              <h2 className="text-2xl font-black sm:text-3xl">
                تکمیل اطلاعات حساب
              </h2>

              <p className="mt-3 text-sm leading-7 text-neutral-500">
                اطلاعات زیر را با دقت وارد کنید.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* نام و نام خانوادگی */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">نام</label>

                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                    }}
                    placeholder="نام شما"
                    autoComplete="given-name"
                    required
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نام خانوادگی
                  </label>

                  <input
                    className={inputClass}
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setError("");
                    }}
                    placeholder="نام خانوادگی شما"
                    autoComplete="family-name"
                    required
                    maxLength={100}
                  />
                </div>
              </div>

              {/* کد ملی */}
              <div>
                <label className="mb-2 block text-sm font-bold">کد ملی</label>

                <input
                  className={inputClass}
                  value={nationalCode}
                  onChange={(e) => {
                    setNationalCode(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    );
                    setError("");
                  }}
                  placeholder="۱۰ رقم کد ملی"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  required
                />
              </div>

              {/* ایمیل */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  ایمیل{" "}
                  <span className="font-normal text-neutral-400">
                    (اختیاری)
                  </span>
                </label>

                <input
                  className={inputClass}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="example@email.com"
                  autoComplete="email"
                  maxLength={254}
                />
              </div>

              {/* نقش مشتری */}
              <div>
                <label className="mb-3 block text-sm font-bold">
                  نوع فعالیت شما
                </label>

                <div className="space-y-3">
                  {[
                    {
                      value: 1 as CustomerRole,
                      title: "خریدار",
                      desc: "برای خرید محصولات",
                    },
                    {
                      value: 2 as CustomerRole,
                      title: "فروشنده",
                      desc: "برای عرضه محصولات",
                    },
                    {
                      value: 3 as CustomerRole,
                      title: "خریدار و فروشنده",
                      desc: "برای خرید و عرضه محصولات",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        customerRole === option.value
                          ? "border-yellow-400 bg-yellow-50"
                          : "border-[#e5e5e0] hover:border-neutral-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="customerRole"
                        value={option.value}
                        checked={customerRole === option.value}
                        onChange={() => setCustomerRole(option.value)}
                        className="h-4 w-4 accent-yellow-400"
                      />

                      <span className="flex-1">
                        <span className="block text-sm font-bold">
                          {option.title}
                        </span>

                        <span className="mt-1 block text-xs text-neutral-500">
                          {option.desc}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* خطا */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
                >
                  {error}
                </div>
              )}

              {/* موفقیت */}
              {success && (
                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                >
                  {success}
                </div>
              )}

              {/* ثبت */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#facc15] px-5 py-4 font-black text-[#171717] transition hover:bg-[#eab308] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "در حال ثبت اطلاعات..." : "ثبت‌نام مشتری"}
              </button>

              <p className="text-center text-xs leading-6 text-neutral-400">
                پیش از ثبت، از صحت اطلاعات هویتی خود اطمینان حاصل کنید.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
