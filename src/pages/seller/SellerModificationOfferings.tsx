import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  disconnectBroker,
  getCustomerModificationOfferings,
  type CustomerModificationOffering,
} from "../../api/customerOfferingsApi";

import {
  CheckCircle2,
  Edit3,
  MessageSquare,
  RefreshCw,
  TriangleAlert,
  X,
} from "lucide-react";

function getStatusText(status: number) {
  switch (status) {
    case 0:
      return "در انتظار بررسی";

    case 1:
      return "فعال";

    case 2:
      return "نیازمند اصلاح";

    case 3:
      return "تأیید شده";

    case 4:
      return "رد شده";

    default:
      return "نامشخص";
  }
}

/* کلاس تگ وضعیت مطابق دیزاین‌سیستم تالار — فقط ظاهر، منطق وضعیت‌ها دست‌نخورده است */
function getStatusTagClass(status: number) {
  switch (status) {
    case 1:
    case 3:
      return "st-open";

    case 0:
    case 2:
      return "st-fill";

    default:
      return "st-done";
  }
}

function formatDate(date: string) {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleDateString("fa-IR");
}

export default function CustomerModificationOfferings() {
  const navigate = useNavigate();

  const [offerings, setOfferings] = useState<CustomerModificationOffering[]>(
    [],
  );

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState("");

  /* =========================================================
     Message Modal
  ========================================================= */

  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);

  /* =========================================================
     Disconnect Modal
  ========================================================= */

  const [disconnectTarget, setDisconnectTarget] =
    useState<CustomerModificationOffering | null>(null);

  const [disconnecting, setDisconnecting] = useState(false);

  const [disconnectError, setDisconnectError] = useState("");

  /* =========================================================
     Load
  ========================================================= */

  const loadOfferings = async () => {
    try {
      setIsLoading(true);

      setError("");

      const data = await getCustomerModificationOfferings();

      setOfferings(data);
    } catch (err: unknown) {
      console.error("Customer modification offerings loading failed:", err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 400) {
          setError(
            err.response?.data?.message ??
              "دریافت عرضه‌های نیازمند اصلاح ناموفق بود.",
          );
        } else if (err.response?.status === 401) {
          setError(
            "دسترسی شما منقضی شده است. لطفاً دوباره وارد حساب کاربری شوید.",
          );
        } else {
          setError("ارتباط با سرور برقرار نشد.");
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("خطایی هنگام دریافت اطلاعات رخ داد.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOfferings();
  }, []);

  /* =========================================================
     Disconnect Broker
  ========================================================= */

  const handleDisconnectBroker = async () => {
    if (!disconnectTarget) {
      return;
    }

    try {
      setDisconnecting(true);

      setDisconnectError("");

      await disconnectBroker(
        disconnectTarget.offeringId,
        disconnectTarget.brokerId,
      );

      setDisconnectTarget(null);

      await loadOfferings();
    } catch (err: unknown) {
      console.error("Disconnect broker failed:", err);

      if (axios.isAxiosError(err)) {
        setDisconnectError(
          err.response?.data?.message ??
            err.response?.data?.Message ??
            "قطع همکاری با کارگزار انجام نشد.",
        );
      } else if (err instanceof Error) {
        setDisconnectError(err.message);
      } else {
        setDisconnectError("خطایی هنگام قطع همکاری رخ داد.");
      }
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>عرضه‌های نیازمند اصلاح</h1>

          <p>
            عرضه‌هایی که توسط کارشناسان بررسی شده‌اند و برای ادامه فرایند نیاز
            به اصلاح دارند.
          </p>
        </div>
      </div>

      {/* ================= راهنما ================= */}

      <div className="card" style={{ marginBottom: 16 }}>
        <div
          className="card-b"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 13,
          }}
        >
          <span
            className="stat-ico i-orange"
            style={{ width: 46, height: 46, flex: "none" }}
          >
            <TriangleAlert className="ic" />
          </span>

          <div>
            <h2
              style={{
                fontSize: 13.5,
                fontWeight: 900,
                color: "var(--amber)",
              }}
            >
              راهنمای عرضه‌های نیازمند اصلاح
            </h2>

            <p
              style={{
                marginTop: 5,
                fontSize: 12,
                lineHeight: 1.9,
                color: "var(--ink2)",
              }}
            >
              عرضه‌های زیر توسط کارشناسان بررسی شده‌اند و برای ادامه فرایند نیاز
              به اصلاح دارند. در صورت تمایل می‌توانید اطلاعات عرضه را اصلاح
              کنید یا همکاری با کارگزار فعلی را متوقف کنید.
            </p>
          </div>
        </div>
      </div>

      {/* ================= فهرست عرضه‌ها ================= */}

      <section className="panel">
        <div className="panel-head">
          <Edit3 className="ic" />
          <h2>فهرست عرضه‌ها</h2>

          <span style={{ fontSize: 11, color: "var(--ink3)" }}>
            پنل مشتری — عرضه‌هایی که نیاز به اصلاح دارند
          </span>

          {!isLoading && !error && (
            <span className="lg" style={{ marginInlineStart: "auto" }}>
              <i></i>
              {offerings.length.toLocaleString("fa-IR")} عرضه
            </span>
          )}
        </div>

        {/* Loading */}

        {isLoading && (
          <div
            style={{
              minHeight: 350,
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
                در حال دریافت عرضه‌ها...
              </p>
            </div>
          </div>
        )}

        {/* Error */}

        {!isLoading && error && (
          <div style={{ padding: 24 }}>
            <div
              style={{
                maxWidth: 460,
                margin: "0 auto",
                textAlign: "center",
                padding: "28px 20px",
              }}
            >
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

              <p
                style={{
                  marginTop: 16,
                  fontSize: 12.8,
                  fontWeight: 700,
                  lineHeight: 1.9,
                  color: "var(--red)",
                }}
              >
                {error}
              </p>

              <button
                type="button"
                onClick={loadOfferings}
                className="btn btn-primary"
                style={{ marginTop: 16 }}
              >
                <RefreshCw className="ic" />
                تلاش مجدد
              </button>
            </div>
          </div>
        )}

        {/* Empty */}

        {!isLoading && !error && offerings.length === 0 && (
          <div
            style={{
              minHeight: 350,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 24px",
            }}
          >
            <div style={{ maxWidth: 440, textAlign: "center" }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  margin: "0 auto",
                  borderRadius: 18,
                  background: "var(--green-soft)",
                  color: "var(--green)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircle2 style={{ width: 27, height: 27 }} />
              </div>

              <h3
                style={{
                  marginTop: 16,
                  fontSize: 14,
                  fontWeight: 900,
                  color: "var(--navy)",
                }}
              >
                هیچ عرضه‌ای نیازمند اصلاح نیست
              </h3>

              <p
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  lineHeight: 1.9,
                  color: "var(--ink2)",
                }}
              >
                در حال حاضر هیچ‌کدام از عرضه‌های شما نیاز به اصلاح ندارند.
              </p>

              <button
                type="button"
                onClick={() => navigate("/seller/dashboard")}
                className="btn btn-primary"
                style={{ marginTop: 18 }}
              >
                بازگشت به داشبورد
              </button>
            </div>
          </div>
        )}

        {/* Table */}

        {!isLoading && !error && offerings.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 1020 }}>
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>تاریخ ثبت</th>
                  <th>وضعیت</th>
                  <th>پیام کارشناس</th>
                  <th>عملیات</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => (
                  <tr key={`${offering.offeringId}-${index}`}>
                    {/* محصول */}

                    <td className="prod">
                      <b>{offering.productName || "-"}</b>
                    </td>

                    {/* مقدار */}

                    <td className="qty">
                      <b>{offering.amount || "-"}</b>
                    </td>

                    {/* تاریخ ثبت */}

                    <td style={{ fontSize: 12, color: "var(--ink2)" }}>
                      {formatDate(offering.createDate)}
                    </td>

                    {/* وضعیت */}

                    <td>
                      <span
                        className={`status-tag ${getStatusTagClass(offering.status)}`}
                      >
                        <i></i>
                        {getStatusText(offering.status)}
                      </span>
                    </td>

                    {/* پیام کارشناس */}

                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedMessage(
                            offering.message || "توضیحی ثبت نشده است.",
                          )
                        }
                        className="btn btn-ghost"
                        style={{ padding: "7px 12px", fontSize: 11.5 }}
                      >
                        <MessageSquare className="ic-sm" />
                        مشاهده پیام
                      </button>
                    </td>

                    {/* عملیات */}

                    <td>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            console.log("Offering:", offering);
                            console.log("Offering ID:", offering.offeringId);
                            console.log("Broker ID:", offering.brokerId);

                            navigate(
                              `/seller/offerings/modification/${offering.offeringId}/edit?brokerId=${encodeURIComponent(
                                String(offering.brokerId),
                              )}`,
                            );
                          }}
                          className="btn btn-primary"
                          style={{ padding: "7px 13px", fontSize: 11.5 }}
                        >
                          <Edit3 className="ic-sm" />
                          اصلاح عرضه
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDisconnectError("");

                            setDisconnectTarget(offering);
                          }}
                          className="btn btn-ghost"
                          style={{
                            padding: "7px 13px",
                            fontSize: 11.5,
                            color: "var(--red)",
                            borderColor: "var(--red-soft)",
                          }}
                        >
                          قطع همکاری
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

      {/* =======================================================
          Message Modal
      ======================================================= */}

      {selectedMessage !== null && (
        <div
          className="fixed inset-0 z-50"
          style={{
            background: "rgba(46,49,89,.45)",
            padding: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="panel"
            style={{ width: "100%", maxWidth: 620 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-head">
              <MessageSquare className="ic" />
              <h2>پیام کارشناس</h2>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="بستن"
                className="btn btn-ghost"
                style={{ marginInlineStart: "auto", padding: "6px 9px" }}
              >
                <X className="ic-sm" />
              </button>
            </div>

            <div className="card-b">
              <div
                className="auth-error"
                style={{
                  maxHeight: "60vh",
                  overflowY: "auto",
                  display: "block",
                }}
              >
                <p
                  style={{
                    whiteSpace: "pre-wrap",
                    fontSize: 12.8,
                    lineHeight: 2.1,
                  }}
                >
                  {selectedMessage}
                </p>
              </div>

              <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="btn btn-ghost"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          Disconnect Confirmation Modal
      ======================================================= */}

      {disconnectTarget && (
        <div
          className="fixed inset-0 z-50"
          style={{
            background: "rgba(46,49,89,.45)",
            padding: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => {
            if (!disconnecting) {
              setDisconnectTarget(null);
            }
          }}
        >
          <div
            className="panel"
            style={{ width: "100%", maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-b">
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  background: "var(--red-soft)",
                  color: "var(--red)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 23,
                  fontWeight: 900,
                }}
              >
                !
              </div>

              <h2
                style={{
                  marginTop: 16,
                  fontSize: 15.5,
                  fontWeight: 900,
                  color: "var(--navy)",
                }}
              >
                قطع همکاری با کارگزار
              </h2>

              <p
                style={{
                  marginTop: 8,
                  fontSize: 12.3,
                  lineHeight: 1.9,
                  color: "var(--ink2)",
                }}
              >
                آیا مطمئن هستید که می‌خواهید همکاری خود را با این کارگزار متوقف
                کنید؟
              </p>

              <div
                style={{
                  marginTop: 14,
                  background: "var(--bg)",
                  borderRadius: "var(--r-sm)",
                  padding: "12px 14px",
                }}
              >
                <p style={{ fontSize: 11.5, color: "var(--ink3)" }}>عرضه:</p>

                <p
                  style={{
                    marginTop: 3,
                    fontSize: 13,
                    fontWeight: 900,
                    color: "var(--ink)",
                  }}
                >
                  {disconnectTarget.productName}
                </p>
              </div>

              {disconnectError && (
                <div
                  role="alert"
                  className="auth-error"
                  style={{ marginTop: 14 }}
                >
                  <span>{disconnectError}</span>
                </div>
              )}

              <div
                style={{
                  marginTop: 20,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  disabled={disconnecting}
                  onClick={() => setDisconnectTarget(null)}
                  className="btn btn-ghost"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  disabled={disconnecting}
                  onClick={handleDisconnectBroker}
                  className="btn"
                  style={{
                    background: "var(--red)",
                    color: "#fff",
                    boxShadow: "0 4px 10px rgba(228,28,56,.25)",
                  }}
                >
                  {disconnecting ? "در حال قطع همکاری..." : "بله، قطع همکاری"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
