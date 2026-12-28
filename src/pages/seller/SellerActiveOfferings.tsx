import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Package, PackageOpen, Plus } from "lucide-react";

import {
  getCustomerActiveOfferings,
  type CustomerActiveOffering,
} from "../../api/customerDashboardApi";

export default function CustomerActiveOfferings() {
  const navigate = useNavigate();

  const [offerings, setOfferings] = useState<CustomerActiveOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOfferings = async () => {
      try {
        setLoading(true);
        setError("");

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر یافت نشد.");
        }

        const data = await getCustomerActiveOfferings(userId);

        setOfferings(data);
      } catch (err: unknown) {
        console.error("Customer active offerings loading failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            setError("احراز هویت شما منقضی شده است.");
          } else if (err.response?.status === 404) {
            setError("اطلاعات عرضه‌های فعال یافت نشد.");
          } else if (err.response?.status === 400) {
            console.error("Backend 400 response:", err.response.data);
            setError("اطلاعات کاربر برای دریافت عرضه‌ها معتبر نیست.");
          } else {
            setError("دریافت عرضه‌های فعال با خطا مواجه شد.");
          }
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("ارتباط با سرور برقرار نشد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadOfferings();
  }, []);

  const getStatusText = (status: number) => {
    switch (status) {
      case 1:
        return "فعال";

      default:
        return "فعال";
    }
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("fa-IR");
  };

  const formatTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>عرضه‌های فعال</h1>

          <p>لیست عرضه‌هایی که در حال حاضر فعال هستند.</p>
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

      {/* ================= آمار ================= */}

      <section className="stats">
        <div className="stat">
          <span className="stat-ico i-green">
            <Package className="ic" />
          </span>

          <span>
            <span className="stat-lbl">عرضه‌های فعال</span>

            <div className="stat-val">
              {loading ? "…" : offerings.length.toLocaleString("fa-IR")}
              <small> عرضه در بازار</small>
            </div>
          </span>
        </div>
      </section>

      {/* ================= محتوا ================= */}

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

      {/* Empty */}

      {!loading && !error && offerings.length === 0 && (
        <section className="panel">
          <div
            style={{
              padding: "56px 24px",
              textAlign: "center",
            }}
          >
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
              <PackageOpen style={{ width: 28, height: 28 }} />
            </div>

            <h2
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              هیچ عرضه فعالی ندارید
            </h2>

            <p
              style={{
                marginTop: 6,
                fontSize: 12,
                color: "var(--ink2)",
                maxWidth: 420,
                marginInline: "auto",
                lineHeight: 1.9,
              }}
            >
              در حال حاضر هیچ‌کدام از عرضه‌های شما فعال نیستند. می‌توانید یک
              عرضه جدید ثبت کنید.
            </p>

            <button
              type="button"
              onClick={() => navigate("/seller/offerings/create")}
              className="btn btn-primary"
              style={{ marginTop: 18 }}
            >
              <Plus className="ic" />
              ثبت عرضه جدید
            </button>
          </div>
        </section>
      )}

      {/* جدول عرضه‌های فعال */}

      {!loading && !error && offerings.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <Package className="ic" />
            <h2>لیست عرضه‌های فعال</h2>

            <span style={{ fontSize: 11, color: "var(--ink3)" }}>
              مدیریت عرضه
            </span>

            <span className="lg open" style={{ marginInlineStart: "auto" }}>
              <i></i>
              {offerings.length.toLocaleString("fa-IR")} عرضه فعال
            </span>
          </div>

          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 760 }}>
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>تاریخ ثبت</th>
                  <th>وضعیت</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => (
                  <tr
                    key={`${offering.productName}-${offering.createDate}-${index}`}
                  >
                    {/* محصول */}

                    <td className="prod">
                      <b>{offering.productName}</b>
                    </td>

                    {/* مقدار */}

                    <td className="qty">
                      <b>{offering.amount}</b>
                    </td>

                    {/* تاریخ و ساعت ثبت */}

                    <td style={{ whiteSpace: "nowrap" }}>
                      <b style={{ fontSize: 12.3, color: "var(--ink)" }}>
                        {formatDate(offering.createDate)}
                      </b>

                      <div
                        style={{
                          fontSize: 10.5,
                          color: "var(--ink3)",
                          marginTop: 2,
                        }}
                      >
                        ساعت {formatTime(offering.createDate)}
                      </div>
                    </td>

                    {/* وضعیت */}

                    <td>
                      <span className="status-tag st-open">
                        <i></i>
                        {getStatusText(offering.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
