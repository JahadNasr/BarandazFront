import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  ClipboardList,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import {
  approvePurchaseRequest,
  getBrokerPurchaseRequests,
  rejectPurchaseRequest,
  type BrokerPurchaseRequest,
} from "../../api/brokerApi";

/*
 * کارتابل درخواست‌های خرید برای کارگزار
 *
 * طبق فرایند مصوب (BPMN — ثبت خرید):
 * ۱. خریدار درخواست خرید (مقدار + کارگزار خود) را ثبت می‌کند
 * ۲. کارگزار درخواست را بررسی می‌کند:
 *    - تأیید = قفل اعتبار کارگزار به مبلغ معامله + صدور کد رهگیری
 *    - رد = آزاد شدن درخواست
 */

const formatNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

const formatPrice = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

const STATUS_LABELS: Record<string, string> = {
  PendingBrokerApproval: "در انتظار تأیید شما",
  PendingCreditCheck: "در انتظار بررسی اعتبار",
  Locked: "تأیید شده — اعتبار قفل شد",
  Shipped: "ارسال شده",
  Settled: "تسویه شده",
  Released: "آزاد شده",
  Cancelled: "لغو شده",
};

export default function BrokerPurchaseRequests() {
  const navigate = useNavigate();

  const [items, setItems] = useState<BrokerPurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<string>("");

  const userId = localStorage.getItem("userId") ?? "";

  const load = useCallback(async () => {
    if (!userId) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getBrokerPurchaseRequestsSafe(userId);
      setItems(data);
    } catch (err) {
      console.error("Loading purchase requests failed:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "دریافت درخواست‌های خرید با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const approve = async (transactionId: string) => {
    try {
      setBusyId(transactionId);
      setMessage("");
      setError("");

      const result = await approvePurchaseRequest(userId, transactionId);

      setMessage(
        `درخواست با موفقیت تأیید شد. اعتبار شما به مبلغ ${formatPrice(
          result?.lockedAmount ?? 0,
        )} تومان قفل شد. کد رهگیری: ${result?.trackingCode ?? "—"}`,
      );

      await load();
    } catch (err) {
      console.error("Approve purchase request failed:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "تأیید درخواست با خطا مواجه شد.",
      );
    } finally {
      setBusyId("");
    }
  };

  const reject = async (transactionId: string) => {
    try {
      setBusyId(transactionId);
      setMessage("");
      setError("");

      await rejectPurchaseRequest(userId, transactionId);

      setMessage("درخواست خرید رد شد.");

      await load();
    } catch (err) {
      console.error("Reject purchase request failed:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "رد درخواست با خطا مواجه شد.",
      );
    } finally {
      setBusyId("");
    }
  };

  const pending = items.filter(
    (item) => item.status === "PendingBrokerApproval",
  );

  const others = items.filter(
    (item) => item.status !== "PendingBrokerApproval",
  );

  return (
    <div className="page">
      {/* سرصفحه */}
      <div className="page-head">
        <div>
          <h1>درخواست‌های خرید</h1>
          <p>
            درخواست‌هایی که خریداران برای تأیید شما ثبت کرده‌اند — تأیید شما به
            معنای قفل اعتبار به مبلغ معامله است.
          </p>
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

      {/* در انتظار تأیید */}
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <ClipboardList className="ic" />
          <b>در انتظار تأیید شما ({formatNumber(pending.length)})</b>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ink3)" }}>
            در حال دریافت درخواست‌ها...
          </div>
        ) : pending.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ink3)" }}>
            درخواست خرید جدیدی برای تأیید وجود ندارد.
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>خریدار</th>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>مبلغ کل</th>
                  <th>تاریخ ثبت</th>
                  <th>عملیات</th>
                </tr>
              </thead>

              <tbody>
                {pending.map((item) => (
                  <tr key={item.id}>
                    <td>{item.buyerName ?? "—"}</td>
                    <td>{item.productName ?? "—"}</td>
                    <td className="num">
                      {formatNumber(item.quantity)}
                    </td>
                    <td className="num">
                      {formatPrice(item.totalAmount)} تومان
                    </td>
                    <td className="num" style={{ whiteSpace: "nowrap" }}>
                      {new Intl.DateTimeFormat("fa-IR", {
                        year: "2-digit",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.createdAt))}
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={busyId === item.id}
                          onClick={() => approve(item.id)}
                        >
                          <Lock className="ic" />
                          تأیید و قفل اعتبار
                        </button>

                        <button
                          type="button"
                          className="btn btn-ghost"
                          disabled={busyId === item.id}
                          onClick={() => reject(item.id)}
                        >
                          رد درخواست
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* سابقه */}
      <section className="panel">
        <div className="panel-head">
          <ShoppingBag className="ic" />
          <b>سابقه درخواست‌ها</b>
        </div>

        {others.length === 0 ? (
          <div style={{ padding: 36, textAlign: "center", color: "var(--ink3)" }}>
            سابقه‌ای وجود ندارد.
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>خریدار</th>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>مبلغ کل</th>
                  <th>وضعیت</th>
                  <th>کد رهگیری</th>
                </tr>
              </thead>

              <tbody>
                {others.map((item) => (
                  <tr key={item.id}>
                    <td>{item.buyerName ?? "—"}</td>
                    <td>{item.productName ?? "—"}</td>
                    <td className="num">{formatNumber(item.quantity)}</td>
                    <td className="num">
                      {formatPrice(item.totalAmount)} تومان
                    </td>
                    <td>
                      <span className="badge i-green">
                        {STATUS_LABELS[item.status] ?? item.status}
                      </span>
                    </td>
                    <td className="num" style={{ whiteSpace: "nowrap" }}>
                      {item.trackingCode || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* راهنما */}
      <section className="panel" style={{ padding: "16px 18px" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <BadgeCheck
            className="ic"
            style={{ marginTop: 2, color: "var(--navy)" }}
          />
          <p style={{ fontSize: 12.5, lineHeight: 2, color: "var(--ink2)" }}>
            با تأیید هر درخواست، مبلغ کل معامله از اعتبار آزاد شما قفل می‌شود و
            کد رهگیری برای خریدار صادر خواهد شد. در صورت رد درخواست، هیچ مبلغی
            از اعتبار شما قفل نمی‌گردد.
          </p>
        </div>
      </section>
    </div>
  );
}

/* helper — جدا کردن پوشش Result<T> از کامپوننت */
async function getBrokerPurchaseRequestsSafe(
  userId: string,
): Promise<BrokerPurchaseRequest[]> {
  const data = await getBrokerPurchaseRequests(userId);

  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && "value" in data) {
    return (data as { value: BrokerPurchaseRequest[] }).value ?? [];
  }

  return [];
}
