import { useEffect, useState } from "react";
import {
  getCustomerProfile,
  type CustomerProfile,
} from "../../api/customerProfileApi";
import { BadgeCheck, Clock, User } from "lucide-react";

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await getCustomerProfile();

        setProfile(data);
      } catch (err: unknown) {
        console.error("Customer profile loading failed:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("دریافت اطلاعات پروفایل با خطا مواجه شد.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const getRoleText = (role: string) => {
    switch (role?.toLowerCase()) {
      case "buyer":
        return "خریدار";

      case "seller":
        return "فروشنده";

      case "both":
        return "خریدار و فروشنده";

      default:
        return role || "نامشخص";
    }
  };

  const getStatusText = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "تأیید شده";

      case "pending":
        return "در انتظار تأیید";

      case "inactive":
        return "غیرفعال";

      default:
        return status || "نامشخص";
    }
  };

  /* کلاس تگ وضعیت مطابق دیزاین‌سیستم تالار — فقط ظاهر، منطق وضعیت‌ها دست‌نخورده است */
  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "st-open";

      case "pending":
        return "st-fill";

      case "inactive":
        return "st-done";

      default:
        return "st-done";
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("fa-IR");
  };

  const maskNationalCode = (nationalCode: string) => {
    if (!nationalCode) {
      return "-";
    }

    if (nationalCode.length !== 10) {
      return nationalCode;
    }

    return `${nationalCode.substring(0, 3)}****${nationalCode.substring(7)}`;
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>پروفایل من</h1>

          <p>اطلاعات حساب و وضعیت کاربری خود را مشاهده کنید.</p>
        </div>
      </div>

      {/* خطا */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}

      {loading && (
        <div
          style={{
            minHeight: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 38,
                height: 38,
                margin: "0 auto",
                borderRadius: "50%",
                border: "3.5px solid var(--line)",
                borderTopColor: "var(--orange)",
                animation: "spin 0.9s linear infinite",
              }}
            />

            <p
              style={{
                marginTop: 14,
                fontSize: 12.5,
                fontWeight: 700,
                color: "var(--ink2)",
              }}
            >
              در حال دریافت اطلاعات...
            </p>
          </div>
        </div>
      )}

      {/* ================= محتوای پروفایل ================= */}

      {!loading && !error && profile && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {/* کارت معرفی — سرمه‌ای مطابق طرح مصوب */}

          <section
            style={{
              background: "var(--navy)",
              borderRadius: "var(--r-lg)",
              padding: "22px 26px",
              color: "#fff",
              boxShadow: "0 10px 26px rgba(46,49,89,.28)",
              display: "flex",
              alignItems: "center",
              gap: 18,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background:
                  "linear-gradient(145deg,var(--orange),var(--orange-deep))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                fontWeight: 900,
                color: "#fff",
                flex: "none",
                boxShadow: "0 6px 16px rgba(255,152,40,.4)",
              }}
            >
              {profile.name?.charAt(0) ?? "ک"}
            </div>

            <div style={{ flex: 1, minWidth: 200 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <h2 style={{ fontSize: 19, fontWeight: 900 }}>
                  {profile.name} {profile.lastName}
                </h2>

                <span
                  className={`status-tag ${getStatusClass(profile.status)}`}
                  style={{ fontSize: 12 }}
                >
                  <i></i>
                  {getStatusText(profile.status)}
                </span>
              </div>

              <p
                style={{
                  marginTop: 4,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "#C9CBE2",
                }}
              >
                {getRoleText(profile.role)}
              </p>
            </div>
          </section>

          <div className="layout">
            {/* اطلاعات شخصی */}

            <section className="panel">
              <div className="panel-head">
                <User className="ic" />
                <h2>اطلاعات شخصی</h2>

                <span style={{ fontSize: 11, color: "var(--ink3)" }}>
                  اطلاعات ثبت‌شده در حساب کاربری
                </span>
              </div>

              <div className="card-b">
                <div className="kv">
                  <span>نام</span>
                  <b>{profile.name || "-"}</b>
                </div>

                <div className="kv">
                  <span>نام خانوادگی</span>
                  <b>{profile.lastName || "-"}</b>
                </div>

                <div className="kv">
                  <span>کد ملی</span>
                  <b dir="ltr">{maskNationalCode(profile.nationalCode)}</b>
                </div>

                <div className="kv">
                  <span>ایمیل</span>
                  <b dir="ltr" style={{ overflowWrap: "anywhere" }}>
                    {profile.email ?? "ثبت نشده"}
                  </b>
                </div>

                <div className="kv">
                  <span>نقش</span>
                  <b>{getRoleText(profile.role)}</b>
                </div>

                <div className="kv">
                  <span>تاریخ ثبت‌نام</span>
                  <b>{formatDate(profile.createdAt)}</b>
                </div>
              </div>
            </section>

            {/* ستون کناری */}

            <aside className="aside">
              {/* وضعیت حساب */}

              <div className="card">
                <div className="card-h">
                  <BadgeCheck className="ic" />
                  وضعیت حساب
                </div>

                <div className="card-b">
                  <span
                    className={`status-tag ${getStatusClass(profile.status)}`}
                    style={{ fontSize: 12.5 }}
                  >
                    <i></i>
                    {getStatusText(profile.status)}
                  </span>

                  <span
                    style={{
                      display: "block",
                      marginTop: 10,
                      fontSize: 11,
                      color: "var(--ink3)",
                    }}
                  >
                    وضعیت فعال‌سازی امکانات حساب
                  </span>

                  <div className="card-note">
                    <BadgeCheck className="ic" />
                    <span>
                      {profile.status?.toLowerCase() === "approved"
                        ? "حساب شما تأیید شده و امکان استفاده از همه امکانات تالار را دارید."
                        : "برای فعال شدن کامل امکانات حساب، منتظر تأیید کارشناسان بمانید."}
                    </span>
                  </div>
                </div>
              </div>

              {/* تاریخچه وضعیت حساب */}

              <div className="card">
                <div className="card-h">
                  <Clock className="ic" />
                  تاریخچه وضعیت حساب
                </div>

                <div className="card-b">
                  <div className="kv">
                    <span>تاریخ ثبت‌نام</span>
                    <b>{formatDate(profile.createdAt)}</b>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
