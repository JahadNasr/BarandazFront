import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BriefcaseBusiness,
  CircleDollarSign,
  ClipboardList,
  Flame,
  LockKeyhole,
  Wallet,
} from "lucide-react";

import {
  getBrokerProfile,
  getBrokerOfferings,
  type BrokerProfile,
  type BrokerOffering,
} from "../../api/brokerApi";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

/* =========================================================
   Offering Status
========================================================= */

type OfferingStatusType = "active" | "pending" | "completed";

interface OfferingStatusResult {
  text: string;
  type: OfferingStatusType;
}

function getOfferingStatus(status: number): OfferingStatusResult {
  switch (status) {
    case 0:
      return {
        text: "پیش‌نویس",
        type: "pending",
      };

    case 1:
      return {
        text: "در انتظار تأیید ناظر",
        type: "pending",
      };

    case 2:
      return {
        text: "آماده عرضه",
        type: "pending",
      };

    case 3:
      return {
        text: "فعال",
        type: "active",
      };

    case 4:
      return {
        text: "بخشی رزرو شده",
        type: "active",
      };

    case 5:
      return {
        text: "کاملاً رزرو شده",
        type: "completed",
      };

    case 6:
      return {
        text: "فروخته شده",
        type: "completed",
      };

    case 7:
      return {
        text: "تجمیع شده",
        type: "completed",
      };

    case 8:
      return {
        text: "منقضی شده",
        type: "completed",
      };

    case 9:
      return {
        text: "لغو شده",
        type: "completed",
      };

    case 10:
      return {
        text: "نیازمند اصلاح",
        type: "pending",
      };

    case 11:
      return {
        text: "تأیید شده توسط کارگزار",
        type: "active",
      };

    case 12:
      return {
        text: "رد شده توسط کارگزار",
        type: "completed",
      };

    case 13:
      return {
        text: "در انتظار تأیید کارگزار",
        type: "pending",
      };

    default:
      return {
        text: "نامشخص",
        type: "completed",
      };
  }
}

/* =========================================================
   Status Badge — کلاس‌های دیزاین‌سیستم تالار
========================================================= */

function StatusBadge({ status }: { status: number }) {
  const result = getOfferingStatus(status);

  const tagClass =
    result.type === "active"
      ? "st-open"
      : result.type === "pending"
        ? "st-fill"
        : "st-done";

  return (
    <span className={`status-tag ${tagClass}`}>
      <i></i>
      {result.text}
    </span>
  );
}

/* =========================================================
   Dashboard
========================================================= */

export default function BrokerDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<BrokerProfile | null>(null);

  const [offerings, setOfferings] = useState<BrokerOffering[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     Load Dashboard
  ========================================================= */

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر پیدا نشد.");
        }

        const [profileData, offeringsData] = await Promise.all([
          getBrokerProfile(userId),
          getBrokerOfferings(userId),
        ]);

        setProfile(profileData);

        // فقط ۱۰ عرضه آخر
        setOfferings(offeringsData.slice(0, 10));
      } catch (err: any) {
        console.error("Broker dashboard error:", err);

        if (err?.response?.data) {
          const backendError = err.response.data;

          setError(
            backendError?.error?.message ||
              backendError?.message ||
              backendError?.Message ||
              "دریافت اطلاعات داشبورد ناموفق بود.",
          );
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خطایی در دریافت اطلاعات داشبورد رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  /* =========================================================
     Available Credit
  ========================================================= */

  const availableCredit =
    profile && profile.totalCredit >= profile.lockedCredit
      ? profile.totalCredit - profile.lockedCredit
      : 0;

  /* =========================================================
     Render
  ========================================================= */

  return (
    <div className="page">
      {/* =====================================================
          سرصفحه
      ===================================================== */}

      <div className="page-head">
        <div>
          <h1>
            {loading
              ? "سلام"
              : profile
                ? `سلام، ${profile.name} ${profile.lastName}`
                : "سلام"}
          </h1>

          <p>به داشبورد کارگزار تالار حراج خوش آمدید.</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/broker/requests")}
          className="btn btn-primary"
          style={{ marginInlineStart: "auto" }}
        >
          <ClipboardList className="ic" />
          بررسی درخواست‌های عرضه
        </button>
      </div>

      {/* =====================================================
          خطا
      ===================================================== */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <span>{error}</span>
        </div>
      )}

      {/* =====================================================
          آمار
      ===================================================== */}

      <section className="stats">
        {/* تعداد عرضه‌های فعال */}

        <div className="stat">
          <span className="stat-ico i-orange">
            <Flame className="ic" />
          </span>

          <span>
            <span className="stat-lbl">تعداد عرضه های فعال</span>

            <div className="stat-val">
              {loading
                ? "…"
                : formatNumber(profile?.countOfActiveOfferings ?? 0)}
            </div>

            <span className="stat-note">
              عرضه هایی که در حال حاضر فعال هستند
            </span>
          </span>
        </div>

        {/* کل اعتبار */}

        <div className="stat">
          <span className="stat-ico i-navy">
            <CircleDollarSign className="ic" />
          </span>

          <span>
            <span className="stat-lbl">کل اعتبار</span>

            <div className="stat-val">
              {loading ? "…" : formatNumber(profile?.totalCredit ?? 0)}
              <small> تومان</small>
            </div>
          </span>
        </div>

        {/* کل اعتبار قفل شده */}

        <div className="stat">
          <span className="stat-ico i-red">
            <LockKeyhole className="ic" />
          </span>

          <span>
            <span className="stat-lbl">کل اعتبار قفل شده</span>

            <div className="stat-val">
              {loading ? "…" : formatNumber(profile?.lockedCredit ?? 0)}
              <small> تومان</small>
            </div>
          </span>
        </div>

        {/* اعتبار قابل استفاده */}

        <div className="stat">
          <span className="stat-ico i-green">
            <Wallet className="ic" />
          </span>

          <span>
            <span className="stat-lbl">اعتبار قابل استفاده</span>

            <div className="stat-val">
              {loading ? "…" : formatNumber(availableCredit)}
              <small> تومان</small>
            </div>

            <span className="stat-note">کل اعتبار منهای اعتبار قفل شده</span>
          </span>
        </div>
      </section>

      {/* =====================================================
          عرضه‌ها
      ===================================================== */}

      <section className="panel">
        {/* سربرگ پنل */}

        <div className="panel-head">
          <BriefcaseBusiness className="ic" />

          <h2>۱۰ عرضه اخیر کارگزار</h2>

          <span style={{ fontSize: 11, color: "var(--ink3)" }}>
            آخرین عرضه های ثبت شده توسط شما
          </span>

          <button
            type="button"
            onClick={() => navigate("/broker/history")}
            className="btn btn-ghost"
            style={{ marginInlineStart: "auto", padding: "7px 13px" }}
          >
            مشاهده همه
            <ArrowLeft className="ic-sm" />
          </button>
        </div>

        {/* ===================================================
            Loading
        =================================================== */}

        {loading && (
          <div style={{ padding: "46px 0", textAlign: "center" }}>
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
        )}

        {/* ===================================================
            Empty
        =================================================== */}

        {!loading && offerings.length === 0 && (
          <div style={{ padding: "46px 0", textAlign: "center" }}>
            <div
              style={{
                width: 62,
                height: 62,
                margin: "0 auto",
                borderRadius: 18,
                background: "var(--navy-soft)",
                color: "var(--navy)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ClipboardList style={{ width: 28, height: 28 }} />
            </div>

            <h3
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              عرضه‌ای برای نمایش وجود ندارد
            </h3>

            <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
              در حال حاضر هیچ عرضه‌ای برای این کارگزار ثبت نشده است.
            </p>
          </div>
        )}

        {/* ===================================================
            Table
        =================================================== */}

        {!loading && offerings.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 860 }}>
              <thead>
                <tr>
                  <th>#</th>

                  <th>شناسه عرضه</th>

                  <th>نوع کالا</th>

                  <th>قیمت هر واحد</th>

                  <th>تعداد</th>

                  <th>وضعیت</th>

                  <th>مشتری</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => (
                  <tr key={offering.id}>
                    {/* ردیف */}

                    <td style={{ fontSize: 12, color: "var(--ink3)" }}>
                      {formatNumber(index + 1)}
                    </td>

                    {/* شناسه عرضه */}

                    <td className="oid">{offering.id}</td>

                    {/* نوع کالا */}

                    <td className="prod">
                      <b>{offering.product || "-"}</b>
                    </td>

                    {/* قیمت هر واحد */}

                    <td className="price">
                      <b>{formatNumber(offering.unitPrice)}</b>

                      <div className="sub">تومان</div>
                    </td>

                    {/* تعداد */}

                    <td className="qty">
                      <b>{offering.quantity || "-"}</b>
                    </td>

                    {/* وضعیت */}

                    <td>
                      <StatusBadge status={offering.status} />
                    </td>

                    {/* مشتری */}

                    <td style={{ fontSize: 12, color: "var(--ink2)" }}>
                      {offering.customerID || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
