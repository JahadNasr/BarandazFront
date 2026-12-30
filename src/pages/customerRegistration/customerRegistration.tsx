import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Gavel, ShieldCheck, Store } from "lucide-react";
import {
  registerCustomer,
  type CustomerRole,
} from "../../api/customerRegistrationApi";

/*
 * ثبت‌نام مشتری — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * زبان بصری یکسان با صفحات ورود و تأیید کد (auth-*).
 * منطق ثبت‌نام بدون تغییر حفظ شده است.
 */

interface RoleOption {
  value: CustomerRole;
  title: string;
  desc: string;
}

const roleOptions: RoleOption[] = [
  { value: 1, title: "خریدار", desc: "برای خرید محصولات از تالار حراج" },
  { value: 2, title: "فروشنده", desc: "برای عرضه محصولات در تالار" },
  { value: 3, title: "خریدار و فروشنده", desc: "برای خرید و عرضه محصولات" },
];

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

  function getServerErrorMessage(err: unknown): string {
    if (typeof err !== "object" || err === null || !("response" in err)) {
      return "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.";
    }

    const axiosError = err as {
      response?: {
        data?: {
          code?: string;
          message?: string;
          details?: Record<string, unknown>;
        };
      };
    };

    const serverMessage = axiosError.response?.data?.message;

    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage;
    }

    return "ثبت اطلاعات با خطا مواجه شد. دوباره تلاش کنید.";
  }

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

      /*
       * نقش کاربر را هم به‌روز می‌کنیم تا UI بتواند مسیر درست را
       * نشان دهد (مثل هدر تابلو و داشبورد).
       */
      localStorage.setItem("userRole", "Customer");

      navigate("/seller/dashboard", {
        replace: true,
        state: {
          customerRegistered: true,
        },
      });
    } catch (err: unknown) {
      console.error("Customer registration failed:", err);

      setError(getServerErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="auth-wrap">
      <div className="auth-shell">
        <div className="auth-card">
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

            <h1 className="auth-title">ثبت‌نام مشتری</h1>

            <p className="auth-sub">
              اطلاعات هویتی خود را تکمیل کنید تا به‌عنوان خریدار، فروشنده یا هر
              دو در بازار فعالیت کنید.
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
                        setError("");
                      }}
                      placeholder="نام شما"
                      autoComplete="given-name"
                      required
                      maxLength={100}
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
                        setError("");
                      }}
                      placeholder="نام خانوادگی شما"
                      autoComplete="family-name"
                      required
                      maxLength={100}
                    />
                  </div>
                </div>
              </div>

              {/* کد ملی */}
              <div style={{ marginTop: 16 }}>
                <label className="auth-label">کد ملی</label>

                <div className="auth-field">
                  <input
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
                  <span className="suffix">کد ملی</span>
                </div>
              </div>

              {/* ایمیل */}
              <div style={{ marginTop: 16 }}>
                <label className="auth-label">
                  ایمیل <span style={{ color: "var(--ink3)" }}>(اختیاری)</span>
                </label>

                <div className="auth-field">
                  <input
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
              </div>

              {/* نقش مشتری */}
              <div style={{ marginTop: 18 }}>
                <label className="auth-label">نوع فعالیت شما</label>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {roleOptions.map((option) => {
                    const active = customerRole === option.value;

                    return (
                      <label
                        key={option.value}
                        onClick={() => setCustomerRole(option.value)}
                        className="fsel"
                        style={{
                          width: "100%",
                          justifyContent: "flex-start",
                          gap: 10,
                          padding: "11px 14px",
                          borderRadius: 12,
                          cursor: "pointer",
                          borderColor: active ? "var(--orange-line)" : undefined,
                          background: active
                            ? "var(--orange-soft)"
                            : "#fff",
                          color: active ? "var(--orange-deep)" : undefined,
                        }}
                      >
                        <input
                          type="radio"
                          name="customerRole"
                          value={option.value}
                          checked={active}
                          onChange={() => setCustomerRole(option.value)}
                          style={{ accentColor: "var(--orange)" }}
                        />

                        <span style={{ flex: 1 }}>
                          <span
                            style={{
                              display: "block",
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: active ? "var(--orange-deep)" : "var(--ink)",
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
                <Store className="ic" />
                {loading ? "در حال ثبت اطلاعات..." : "ثبت‌نام مشتری"}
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
            پیش از ثبت، از صحت اطلاعات هویتی خود اطمینان حاصل کنید.
          </div>
        </div>
      </div>
    </main>
  );
}
