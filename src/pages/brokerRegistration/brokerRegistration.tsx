import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  registerBroker,
  type BrokerNaturalStatus,
} from "../../api/brokerRegistration";

export default function BrokerRegistration() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [landlinePhone, setLandlinePhone] = useState("");
  const [brokerProvince, setBrokerProvince] = useState("");
  const [brokerCity, setBrokerCity] = useState("");
  const [brokerAddress, setBrokerAddress] = useState("");
  const [status, setStatus] = useState<BrokerNaturalStatus>(1);
  const [bornDate, setBornDate] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-right text-[var(--ink)] outline-none transition placeholder:text-neutral-400 focus:border-[var(--orange-deep)] focus:ring-2 focus:ring-[#FFD9B0]";

  const clearError = () => {
    if (error) {
      setError("");
    }
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    /*
     * UserId را از localStorage می‌گیریم.
     *
     * مهم:
     * UserId پروژه بزرگ‌تر از محدوده امن JavaScript است،
     * بنابراین آن را به number تبدیل نمی‌کنیم.
     */
    const userId = localStorage.getItem("userId");

    if (!userId) {
      setError(
        "شناسه کاربر موجود نیست. لطفاً دوباره وارد شوید و احراز هویت را انجام دهید.",
      );

      navigate("/login", { replace: true });
      return;
    }

    if (!name.trim() || !lastName.trim()) {
      setError("نام و نام خانوادگی را وارد کنید.");
      return;
    }

    if (!fatherName.trim()) {
      setError("نام پدر را وارد کنید.");
      return;
    }

    if (!/^\d{10}$/.test(nationalCode)) {
      setError("کد ملی باید دقیقاً ۱۰ رقم باشد.");
      return;
    }

    if (!/^09\d{9}$/.test(phoneNumber)) {
      setError("شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.");
      return;
    }

    if (!brokerProvince.trim()) {
      setError("استان را وارد کنید.");
      return;
    }

    if (!brokerCity.trim()) {
      setError("شهر را وارد کنید.");
      return;
    }

    if (!brokerAddress.trim()) {
      setError("آدرس را وارد کنید.");
      return;
    }

    if (!bornDate) {
      setError("تاریخ تولد را وارد کنید.");
      return;
    }

    setLoading(true);

    try {
      await registerBroker({
        userId,
        name: name.trim(),
        lastName: lastName.trim(),
        fatherName: fatherName.trim(),
        nationalCode,
        phoneNumber,
        landlinePhone: landlinePhone.trim(),
        brokerProvince: brokerProvince.trim(),
        brokerCity: brokerCity.trim(),
        brokerAddress: brokerAddress.trim(),
        status,
        bornDate,
      });

      /*
       * بعد از ثبت موفق، نقش کاربر را هم به Broker تغییر می‌دهیم
       * تا فرانت‌اند وضعیت جدید را داشته باشد.
       */
      localStorage.setItem("userRole", "Broker");

      setSuccess("اطلاعات کارگزاری شما با موفقیت ثبت شد.");

      navigate("/broker/dashboard", {
        replace: true,
        state: {
          brokerRegistered: true,
        },
      });
    } catch (err: unknown) {
      console.error("Broker registration failed:", err);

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
          setError("ثبت اطلاعات کارگزار با خطا مواجه شد.");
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

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--ink)] sm:py-12"
      style={{ fontFamily: "var(--font-fa)" }}
    >
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5">
        <div className="grid md:grid-cols-[0.85fr_1.15fr]">
          {/* Sidebar */}
          <section className="relative overflow-hidden bg-[var(--navy)] p-7 text-white sm:p-10">
            <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full border-[30px] border-yellow-400/10" />

            <button
              type="button"
              onClick={() => navigate("/market")}
              className="relative mb-12 text-sm text-neutral-300 transition hover:text-yellow-400"
            >
              ← بازگشت به بازار
            </button>

            <div className="relative">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--orange)] text-2xl font-black text-white">
                ب
              </div>

              <p className="mb-3 text-sm font-semibold text-[#FF9828]">
                ثبت‌نام کارگزار
              </p>

              <h1 className="mb-5 text-3xl font-black leading-relaxed sm:text-4xl">
                شروع فعالیت
                <br />
                به‌عنوان کارگزار
              </h1>

              <p className="max-w-sm text-sm leading-8 text-neutral-300">
                اطلاعات هویتی و محل فعالیت خود را ثبت کنید تا بتوانید به‌عنوان
                کارگزار در بازار برانداز فعالیت کنید.
              </p>

              <div className="mt-10 space-y-4 text-sm text-neutral-200">
                <p>✓ ثبت اطلاعات هویتی</p>
                <p>✓ ثبت اطلاعات تماس</p>
                <p>✓ ثبت محل فعالیت</p>
                <p>✓ فعال‌سازی حساب کارگزاری</p>
              </div>
            </div>
          </section>

          {/* Form */}
          <section className="p-6 sm:p-10 lg:p-12">
            <div className="mb-8">
              <span className="mb-3 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                ثبت‌نام کارگزار
              </span>

              <h2 className="text-2xl font-black sm:text-3xl">
                تکمیل اطلاعات کارگزاری
              </h2>

              <p className="mt-3 text-sm leading-7 text-neutral-500">
                اطلاعات زیر را با دقت وارد کنید.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* نام */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">نام</label>

                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError();
                    }}
                    placeholder="نام"
                    autoComplete="given-name"
                    maxLength={100}
                    required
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
                      clearError();
                    }}
                    placeholder="نام خانوادگی"
                    autoComplete="family-name"
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              {/* نام پدر و کد ملی */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    نام پدر
                  </label>

                  <input
                    className={inputClass}
                    value={fatherName}
                    onChange={(e) => {
                      setFatherName(e.target.value);
                      clearError();
                    }}
                    placeholder="نام پدر"
                    maxLength={100}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">کد ملی</label>

                  <input
                    className={inputClass}
                    value={nationalCode}
                    onChange={(e) => {
                      setNationalCode(
                        e.target.value.replace(/\D/g, "").slice(0, 10),
                      );
                      clearError();
                    }}
                    placeholder="۱۰ رقم کد ملی"
                    inputMode="numeric"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              {/* تاریخ تولد */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  تاریخ تولد
                </label>

                <input
                  type="date"
                  className={inputClass}
                  value={bornDate}
                  onChange={(e) => {
                    setBornDate(e.target.value);
                    clearError();
                  }}
                  required
                />
              </div>

              {/* موبایل و تلفن ثابت */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    شماره موبایل
                  </label>

                  <input
                    className={inputClass}
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(
                        e.target.value.replace(/\D/g, "").slice(0, 11),
                      );
                      clearError();
                    }}
                    placeholder="09123456789"
                    inputMode="numeric"
                    maxLength={11}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    تلفن ثابت
                    <span className="mr-1 font-normal text-neutral-400">
                      (اختیاری)
                    </span>
                  </label>

                  <input
                    className={inputClass}
                    value={landlinePhone}
                    onChange={(e) => {
                      setLandlinePhone(e.target.value);
                      clearError();
                    }}
                    placeholder="02112345678"
                    inputMode="tel"
                    maxLength={20}
                  />
                </div>
              </div>

              {/* استان و شهر */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">استان</label>

                  <input
                    className={inputClass}
                    value={brokerProvince}
                    onChange={(e) => {
                      setBrokerProvince(e.target.value);
                      clearError();
                    }}
                    placeholder="استان محل فعالیت"
                    maxLength={100}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">شهر</label>

                  <input
                    className={inputClass}
                    value={brokerCity}
                    onChange={(e) => {
                      setBrokerCity(e.target.value);
                      clearError();
                    }}
                    placeholder="شهر محل فعالیت"
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              {/* آدرس */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  آدرس محل فعالیت
                </label>

                <textarea
                  className={`${inputClass} min-h-28 resize-none`}
                  value={brokerAddress}
                  onChange={(e) => {
                    setBrokerAddress(e.target.value);
                    clearError();
                  }}
                  placeholder="آدرس کامل محل فعالیت"
                  maxLength={500}
                  required
                />
              </div>

              {/* وضعیت شخص */}
              <div>
                <label className="mb-3 block text-sm font-bold">نوع شخص</label>

                <div className="space-y-3">
                  {[
                    {
                      value: 1 as BrokerNaturalStatus,
                      title: "حقیقی",
                      desc: "ثبت‌نام به‌عنوان شخص حقیقی",
                    },
                    {
                      value: 2 as BrokerNaturalStatus,
                      title: "حقوقی",
                      desc: "ثبت‌نام به‌عنوان شخص حقوقی",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        status === option.value
                          ? "border-yellow-400 bg-yellow-50"
                          : "border-[var(--line)] hover:border-neutral-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="status"
                        value={option.value}
                        checked={status === option.value}
                        onChange={() => {
                          setStatus(option.value);
                          clearError();
                        }}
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

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-700"
                >
                  {success}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[var(--orange)] px-5 py-4 font-black text-white transition hover:bg-[var(--orange-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "در حال ثبت اطلاعات..." : "ثبت‌نام کارگزار"}
              </button>

              <p className="text-center text-xs leading-6 text-neutral-400">
                پیش از ثبت، از صحت اطلاعات هویتی و محل فعالیت خود اطمینان حاصل
                کنید.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
