import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Gavel, ShieldCheck } from "lucide-react";
import {
  registerBroker,
  type BrokerNaturalStatus,
} from "../../api/brokerRegistration";

/*
 * ثبت‌نام کارگزار — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * زبان بصری یکسان با صفحات ورود و تأیید کد (auth-*).
 * منطق ثبت‌نام بدون تغییر حفظ شده است.
 */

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
    <main dir="rtl" className="auth-wrap">
      <div className="auth-shell">
        <div className="auth-card" style={{ maxWidth: 560 }}>
          <div className="auth-strip"></div>

          <div className="auth-body">
            {/* برند */}
            <div className="auth-brand">
              <span className="brand-mark">
                <Gavel />
              </span>
              <span>
                <b>تالار حراج</b>
                <small>بازار معاملات محصولات کشاورزی</small>
              </span>
            </div>

            <h1 className="auth-title">ثبت‌نام کارگزار</h1>

            <p className="auth-sub">
              اطلاعات هویتی و محل فعالیت خود را ثبت کنید تا به‌عنوان کارگزار در
              تالار حراج فعالیت کنید.
            </p>

            <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              {/* نام و نام خانوادگی */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  <label className="auth-label">نام</label>

                  <div className="auth-field">
                    <input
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
                </div>

                <div>
                  <label className="auth-label">نام خانوادگی</label>

                  <div className="auth-field">
                    <input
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
              </div>

              {/* نام پدر و کد ملی */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 16,
                }}
              >
                <div>
                  <label className="auth-label">نام پدر</label>

                  <div className="auth-field">
                    <input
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
                </div>

                <div>
                  <label className="auth-label">کد ملی</label>

                  <div className="auth-field">
                    <input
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
              </div>

              {/* تاریخ تولد */}
              <div style={{ marginTop: 16 }}>
                <label className="auth-label">تاریخ تولد</label>

                <div className="auth-field">
                  <input
                    type="date"
                    value={bornDate}
                    onChange={(e) => {
                      setBornDate(e.target.value);
                      clearError();
                    }}
                    required
                  />
                </div>
              </div>

              {/* موبایل و تلفن ثابت */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 16,
                }}
              >
                <div>
                  <label className="auth-label">شماره موبایل</label>

                  <div className="auth-field">
                    <input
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
                </div>

                <div>
                  <label className="auth-label">
                    تلفن ثابت{" "}
                    <span style={{ color: "var(--ink3)" }}>(اختیاری)</span>
                  </label>

                  <div className="auth-field">
                    <input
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
              </div>

              {/* استان و شهر */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 16,
                }}
              >
                <div>
                  <label className="auth-label">استان</label>

                  <div className="auth-field">
                    <input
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
                </div>

                <div>
                  <label className="auth-label">شهر</label>

                  <div className="auth-field">
                    <input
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
              </div>

              {/* آدرس */}
              <div style={{ marginTop: 16 }}>
                <label className="auth-label">آدرس محل فعالیت</label>

                <div className="auth-field">
                  <textarea
                    value={brokerAddress}
                    onChange={(e) => {
                      setBrokerAddress(e.target.value);
                      clearError();
                    }}
                    placeholder="آدرس کامل محل فعالیت"
                    maxLength={500}
                    required
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      padding: "13px 15px",
                      fontSize: 14,
                      fontWeight: 700,
                      color: "var(--ink)",
                      resize: "none",
                      minHeight: 84,
                      textAlign: "right",
                    }}
                  />
                </div>
              </div>

              {/* نوع شخص */}
              <div style={{ marginTop: 18 }}>
                <label className="auth-label">نوع شخص</label>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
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
                  ].map((option) => {
                    const active = status === option.value;

                    return (
                      <label
                        key={option.value}
                        onClick={() => {
                          setStatus(option.value);
                          clearError();
                        }}
                        className="fsel"
                        style={{
                          justifyContent: "flex-start",
                          gap: 9,
                          padding: "11px 14px",
                          borderRadius: 12,
                          cursor: "pointer",
                          borderColor: active
                            ? "var(--orange-line)"
                            : undefined,
                          background: active ? "var(--orange-soft)" : "#fff",
                          color: active ? "var(--orange-deep)" : undefined,
                        }}
                      >
                        <input
                          type="radio"
                          name="status"
                          value={option.value}
                          checked={active}
                          onChange={() => {
                            setStatus(option.value);
                            clearError();
                          }}
                          style={{ accentColor: "var(--orange)" }}
                        />

                        <span style={{ flex: 1 }}>
                          <span
                            style={{
                              display: "block",
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: active
                                ? "var(--orange-deep)"
                                : "var(--ink)",
                            }}
                          >
                            {option.title}
                          </span>

                          <span
                            style={{
                              display: "block",
                              fontSize: 10.8,
                              color: "var(--ink3)",
                              marginTop: 2,
                            }}
                          >
                            {option.desc}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* خطا */}
              {error && (
                <div
                  role="alert"
                  className="auth-error"
                  style={{ marginTop: 16 }}
                >
                  <ShieldCheck className="ic" />
                  <span>{error}</span>
                </div>
              )}

              {/* موفقیت */}
              {success && (
                <div
                  role="status"
                  className="auth-ok"
                  style={{ marginTop: 16 }}
                >
                  <ShieldCheck className="ic" />
                  <span>{success}</span>
                </div>
              )}

              {/* ثبت */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary auth-btn"
                style={{ marginTop: 20 }}
              >
                <BriefcaseBusiness className="ic" />
                {loading ? "در حال ثبت اطلاعات..." : "ثبت‌نام کارگزار"}
              </button>
            </form>

            {/* بازگشت */}
            <div className="auth-alt">
              <button type="button" onClick={() => navigate("/market")}>
                بازگشت به تابلوی بازار
              </button>
            </div>
          </div>

          <div className="auth-foot">
            پیش از ثبت، از صحت اطلاعات هویتی و محل فعالیت خود اطمینان حاصل کنید.
          </div>
        </div>
      </div>
    </main>
  );
}
