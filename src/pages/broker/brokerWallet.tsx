import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, RefreshCw, ShieldCheck, Wallet } from "lucide-react";
import { getBrokerProfile, type BrokerProfile } from "../../api/brokerApi";
import api from "../../api/axios";

/*
 * کیف پول کارگزار — شارژ اعتبار
 *
 * طبق فرایند مصوب (BPMN): تأیید هر عرضه/خرید توسط کارگزار به معنای
 * «قفل اعتبار» اوست؛ بنابراین کارگزار پیش از تأیید درخواست‌ها باید اعتبار
 * خود را از این صفحه شارژ کند. اولین شارژ، رکورد اعتبار را هم می‌سازد.
 */

const formatNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export default function BrokerWallet() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<BrokerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [charging, setCharging] = useState(false);

  const userId = localStorage.getItem("userId") ?? "";

  const load = useCallback(async () => {
    if (!userId) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getBrokerProfile(userId);
      setProfile(data);
    } catch (err) {
      console.error("Loading broker profile failed:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "دریافت اطلاعات کیف پول با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const charge = async () => {
    const value = Number(amount.replace(/[^\d.]/g, ""));

    if (!value || value <= 0) {
      setError("مبلغ شارژ را درست وارد کنید.");
      return;
    }

    try {
      setCharging(true);
      setError("");
      setMessage("");

      await api.post("/Brokers/credit/increase", {
        userId,
        amount: value,
      });

      setMessage(
        `اعتبار شما به مبلغ ${formatNumber(value)} تومان شارژ شد.`,
      );
      setAmount("");

      await load();
    } catch (err) {
      console.error("Charging credit failed:", err);

      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ??
        (err instanceof Error && err.message
          ? err.message
          : "شارژ اعتبار با خطا مواجه شد.");

      setError(msg);
    } finally {
      setCharging(false);
    }
  };

  const total = Number(profile?.totalCredit ?? 0);
  const locked = Number(profile?.lockedCredit ?? 0);
  const available = total - locked;

  return (
    <div className="page">
      {/* سرصفحه */}
      <div className="page-head">
        <div>
          <h1>کیف پول / اعتبار</h1>
          <p>مدیریت اعتبار کارگزاری — تأیید معاملات با قفل این اعتبار انجام می‌شود</p>
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={load}
          disabled={loading}
          style={{ whiteSpace: "nowrap" }}
        >
          <RefreshCw className={`ic ${loading ? "spin" : ""}`} />
          بروزرسانی
        </button>
      </div>

      {/* پیام‌ها */}
      {message && (
        <div className="panel" style={{ padding: "14px 18px", marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              fontWeight: 800,
              color: "var(--green-deep, #1a7f4b)",
            }}
          >
            <ShieldCheck className="ic" />
            <span>{message}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="panel" style={{ padding: "14px 18px", marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              fontWeight: 800,
              color: "var(--red-deep, #b3261e)",
            }}
          >
            <ShieldCheck className="ic" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* کارت‌های اعتبار */}
      <div className="stats" style={{ gridTemplateColumns: "repeat(3, 1fr)", display: "grid", gap: 14, marginBottom: 18 }}>
        <section className="panel" style={{ padding: 18 }}>
          <div className="stat-lbl">اعتبار کل</div>
          <div className="stat-val num" style={{ fontSize: 22, fontWeight: 900 }}>
            {formatNumber(total)}
          </div>
          <div className="stat-note">تومان</div>
        </section>

        <section className="panel" style={{ padding: 18 }}>
          <div className="stat-lbl">
            <Lock className="ic" style={{ width: 13, height: 13, verticalAlign: -2, marginInlineEnd: 4 }} />
            قفل‌شده در معاملات
          </div>
          <div className="stat-val num" style={{ fontSize: 22, fontWeight: 900 }}>
            {formatNumber(locked)}
          </div>
          <div className="stat-note">تومان</div>
        </section>

        <section className="panel" style={{ padding: 18 }}>
          <div className="stat-lbl">اعتبار آزاد</div>
          <div className="stat-val num" style={{ fontSize: 22, fontWeight: 900 }}>
            {formatNumber(available)}
          </div>
          <div className="stat-note">تومان — قابل استفاده برای تأیید جدید</div>
        </section>
      </div>

      {/* فرم شارژ */}
      <section className="panel" style={{ padding: 22 }}>
        <div className="panel-head">
          <Wallet className="ic" />
          <b>شارژ اعتبار</b>
        </div>

        <p style={{ fontSize: 12.5, color: "var(--ink2)", lineHeight: 2, marginBottom: 16 }}>
          مبلغی که وارد می‌کنید به اعتبار شما اضافه می‌شود. با هر تأیید عرضه یا
          درخواست خرید، مبلغ آن معامله از «اعتبار آزاد» شما قفل می‌شود و پس از
          تسویه آزاد خواهد شد.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div className="auth-field" style={{ flex: 1, minWidth: 240 }}>
            <input
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value.replace(/[^\d.]/g, ""));
                if (error) setError("");
              }}
              placeholder="مبلغ به تومان (مثال: 50000000)"
              inputMode="numeric"
              style={{ width: "100%" }}
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={charge}
            disabled={charging}
          >
            {charging ? "در حال شارژ..." : "شارژ اعتبار"}
          </button>
        </div>
      </section>
    </div>
  );
}
