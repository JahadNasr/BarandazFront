import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, ShoppingBag } from "lucide-react";
import {
  getMyPurchases,
  statusLabel,
  type PurchaseRequest,
} from "../../api/purchaseApi";

/*
 * خریدهای من — درخواست‌های خرید ثبت‌شده توسط مشتری
 * وضعیت هر درخواست را نشان می‌دهد (در انتظار تأیید کارگزار / قفل شده و ...)
 */

const formatNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export default function SellerPurchases() {
  const navigate = useNavigate();

  const [items, setItems] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userId") ?? "";

  const load = useCallback(async () => {
    if (!userId) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getMyPurchases(userId);

      setItems(data);
    } catch (err) {
      console.error("Loading purchases failed:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "دریافت خریدها با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="page">
      {/* سرصفحه */}
      <div className="page-head">
        <div>
          <h1>خریدهای من</h1>
          <p>
            درخواست‌های خرید شما و وضعیت آن‌ها — پس از تأیید کارگزار، اعتبار او
            قفل شده و کد رهگیری فعال می‌شود.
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
            <ShoppingBag className="ic" />
            <span>{error}</span>
          </div>
        </div>
      )}

      <section className="panel">
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ink3)" }}>
            در حال دریافت خریدها...
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "56px 0", textAlign: "center" }}>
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
              <ShoppingBag style={{ width: 28, height: 28 }} />
            </div>

            <h3
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              هنوز درخواست خریدی ثبت نکرده‌اید.
            </h3>

            <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
              از تابلوی بازار یک عرضه را انتخاب کنید و درخواست خرید ثبت کنید.
            </p>

            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 18 }}
              onClick={() => navigate("/market")}
            >
              رفتن به تابلوی بازار
            </button>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>عرضه‌کننده</th>
                  <th>مقدار</th>
                  <th>مبلغ کل</th>
                  <th>وضعیت</th>
                  <th>کد رهگیری</th>
                  <th>تاریخ ثبت</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => {
                  const pendingApproval = item.status === "PendingBrokerApproval";

                  return (
                    <tr key={item.id}>
                      <td>{item.productName ?? "—"}</td>
                      <td>{item.supplierName ?? "—"}</td>
                      <td className="num">{formatNumber(item.quantity)}</td>
                      <td className="num">
                        {formatNumber(item.totalAmount)} تومان
                      </td>
                      <td>
                        <span
                          className={`badge ${pendingApproval ? "i-amber" : "i-green"}`}
                        >
                          {statusLabel(item.status)}
                        </span>
                      </td>
                      <td className="num" style={{ whiteSpace: "nowrap" }}>
                        {item.trackingCode || "—"}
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
