import { useEffect, useState } from "react";

import { ClipboardList } from "lucide-react";

import { getBrokerOfferings, type BrokerOffering } from "../../api/brokerApi";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function getStatus(status: string) {
  const value = status.toLowerCase();

  if (value === "active" || value === "فعال") {
    return "فعال";
  }

  if (value === "pending" || value === "در انتظار تأیید") {
    return "در انتظار تأیید";
  }

  return "پایان یافته";
}

/* رنگ تگ وضعیت مطابق دیزاین‌سیستم تالار */
function getStatusTagClass(statusText: string) {
  if (statusText === "فعال") {
    return "st-open";
  }

  if (statusText === "در انتظار تأیید") {
    return "st-fill";
  }

  return "st-done";
}

export default function BrokerHistory() {
  const [offerings, setOfferings] = useState<BrokerOffering[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر پیدا نشد.");
        }

        const data = await getBrokerOfferings(userId);

        setOfferings(data);
      } catch (err: any) {
        setError(
          err?.response?.data?.error?.message ||
            err?.response?.data?.message ||
            err?.message ||
            "دریافت تاریخچه ناموفق بود.",
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>تاریخچه عرضه ها</h1>

          <p>تمام عرضه های ثبت شده توسط کارگزار</p>
        </div>
      </div>

      {/* ================= خطا ================= */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <span>{error}</span>
        </div>
      )}

      {/* ================= فهرست ================= */}

      <section className="panel">
        <div className="panel-head">
          <ClipboardList className="ic" />

          <h2>عرضه‌های کارگزار</h2>

          <span className="lg" style={{ marginInlineStart: "auto" }}>
            {loading
              ? "…"
              : `${offerings.length.toLocaleString("fa-IR")} عرضه`}
          </span>
        </div>

        {/* Loading */}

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

        {/* Empty */}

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
              هیچ عرضه ای ثبت نشده است.
            </h3>

            <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
              پس از ثبت عرضه، تاریخچه کامل در این بخش نمایش داده می‌شود.
            </p>
          </div>
        )}

        {/* Table */}

        {!loading && offerings.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 820 }}>
              <thead>
                <tr>
                  <th>#</th>

                  <th>شناسه</th>

                  <th>محصول</th>

                  <th>قیمت</th>

                  <th>مقدار</th>

                  <th>وضعیت</th>

                  <th>مشتری</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => {
                  const statusText = getStatus(offering.status.toString());

                  const tagClass = getStatusTagClass(statusText);

                  return (
                    <tr key={offering.id}>
                      {/* ردیف */}

                      <td style={{ fontSize: 12, color: "var(--ink3)" }}>
                        {formatNumber(index + 1)}
                      </td>

                      {/* شناسه */}

                      <td className="oid">{offering.id}</td>

                      {/* محصول */}

                      <td className="prod">
                        <b>{offering.product}</b>
                      </td>

                      {/* قیمت */}

                      <td className="price">
                        <b>{formatNumber(offering.unitPrice)}</b>

                        <div className="sub">تومان</div>
                      </td>

                      {/* مقدار */}

                      <td className="qty">
                        <b>{offering.quantity}</b>
                      </td>

                      {/* وضعیت */}

                      <td>
                        <span className={`status-tag ${tagClass}`}>
                          <i></i>
                          {statusText}
                        </span>
                      </td>

                      {/* مشتری */}

                      <td style={{ fontSize: 12, color: "var(--ink2)" }}>
                        {offering.customerID || "-"}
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
