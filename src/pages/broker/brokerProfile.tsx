import { useEffect, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CircleDollarSign,
  Flame,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";

import { getBrokerProfile } from "../../api/brokerApi";
import type { BrokerProfile } from "../../api/brokerApi";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export default function BrokerProfilePage() {
  const [profile, setProfile] = useState<BrokerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر پیدا نشد.");
        }

        const data = await getBrokerProfile(userId);

        setProfile(data);
      } catch (err: any) {
        console.error("Broker profile error:", err);

        if (err?.response?.data) {
          const backendError = err.response.data;

          setError(
            backendError?.error?.message ||
              backendError?.message ||
              "دریافت اطلاعات پروفایل ناموفق بود.",
          );
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خطایی در دریافت اطلاعات پروفایل رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="page">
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
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="page">
        <div className="panel" style={{ padding: "42px 0", textAlign: "center" }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto",
              borderRadius: 16,
              background: "var(--red-soft)",
              color: "var(--red)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            !
          </div>

          <h2
            style={{
              marginTop: 16,
              fontSize: 15,
              fontWeight: 900,
              color: "var(--red)",
            }}
          >
            دریافت اطلاعات پروفایل ناموفق بود
          </h2>

          <p style={{ marginTop: 6, fontSize: 12.5, color: "var(--ink2)" }}>
            {error || "اطلاعات پروفایل پیدا نشد."}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ marginTop: 18 }}
          >
            <RefreshCw className="ic" />
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  const fullName = `${profile.name} ${profile.lastName}`;

  const availableCredit = profile.totalCredit - profile.lockedCredit;

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="crumbs">
        <span>داشبورد</span>

        <ArrowRight className="ic-sm" />

        <b style={{ color: "var(--ink)" }}>پروفایل</b>
      </div>

      <div className="page-head">
        <div>
          <h1>پروفایل کارگزار</h1>

          <p>اطلاعات حساب و وضعیت اعتبار شما</p>
        </div>
      </div>

      {/* ================= اطلاعات کارگزار ================= */}

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <User className="ic" />

          <h2>اطلاعات کارگزار</h2>

          <span style={{ fontSize: 11, color: "var(--ink3)" }}>
            اطلاعات ثبت‌شده در حساب کارگزاری
          </span>
        </div>

        <div className="card-b">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              flexWrap: "wrap",
            }}
          >
            {/* آواتار */}

            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 22,
                background: "var(--navy)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 16px rgba(46,49,89,.25)",
                flex: "none",
              }}
            >
              <User style={{ width: 38, height: 38 }} />
            </div>

            {/* نام و نقش */}

            <div style={{ flex: 1, minWidth: 220 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: 20,
                    fontWeight: 900,
                    color: "var(--navy)",
                  }}
                >
                  {fullName}
                </h3>

                <span className="status-tag st-open">
                  <i></i>
                  <ShieldCheck className="ic-sm" />
                  کارگزار
                </span>
              </div>

              <p
                style={{
                  marginTop: 6,
                  fontSize: 12.3,
                  color: "var(--ink2)",
                }}
              >
                حساب کارگزاری تالار حراج
              </p>
            </div>

            {/* عرضه‌های فعال */}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 13,
                background: "var(--bg)",
                borderRadius: "var(--r-md)",
                padding: "14px 18px",
                flex: "none",
              }}
            >
              <span className="stat-ico i-blue">
                <Flame className="ic" />
              </span>

              <span>
                <span className="stat-val">
                  {formatNumber(profile.countOfActiveOfferings)}
                </span>

                <span className="stat-note" style={{ display: "block" }}>
                  عرضه فعال
                </span>
              </span>
            </div>
          </div>

          {/* نام و نام خانوادگی */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "0 28px",
              marginTop: 16,
            }}
          >
            <div className="kv">
              <span>نام</span>

              <b>{profile.name}</b>
            </div>

            <div className="kv">
              <span>نام خانوادگی</span>

              <b>{profile.lastName}</b>
            </div>
          </div>
        </div>
      </section>

      {/* ================= وضعیت اعتبار ================= */}

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <Wallet className="ic" />

          <h2>وضعیت اعتبار</h2>

          <span style={{ fontSize: 11, color: "var(--ink3)" }}>
            وضعیت فعلی اعتبار حساب کارگزاری
          </span>
        </div>

        <div style={{ padding: 16 }}>
          <section
            className="stats"
            style={{
              marginBottom: 0,
              gridTemplateColumns: "repeat(3, 1fr)",
            }}
          >
            {/* کل اعتبار */}

            <div className="stat">
              <span className="stat-ico i-navy">
                <CircleDollarSign className="ic" />
              </span>

              <span>
                <span className="stat-lbl">کل اعتبار</span>

                <div className="stat-val">
                  {formatNumber(profile.totalCredit)}
                  <small> تومان</small>
                </div>
              </span>
            </div>

            {/* اعتبار قفل شده */}

            <div className="stat">
              <span className="stat-ico i-red">
                <LockKeyhole className="ic" />
              </span>

              <span>
                <span className="stat-lbl">اعتبار قفل شده</span>

                <div className="stat-val">
                  {formatNumber(profile.lockedCredit)}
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
                  {formatNumber(availableCredit)}
                  <small> تومان</small>
                </div>
              </span>
            </div>
          </section>
        </div>
      </section>

      {/* ================= خلاصه وضعیت حساب ================= */}

      <section className="panel">
        <div className="panel-head">
          <BriefcaseBusiness className="ic" />

          <h2>خلاصه وضعیت حساب</h2>
        </div>

        <div className="card-b">
          <div className="card-note" style={{ marginTop: 0 }}>
            <ShieldCheck className="ic" />

            <span>
              شما در حال حاضر{" "}
              <b>{formatNumber(profile.countOfActiveOfferings)}</b> عرضه فعال
              دارید و از مجموع{" "}
              <b>{formatNumber(profile.totalCredit)}</b> تومان اعتبار،{" "}
              <b style={{ color: "var(--red)" }}>
                {formatNumber(profile.lockedCredit)}
              </b>{" "}
              تومان در عرضه‌ها قفل شده است.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
