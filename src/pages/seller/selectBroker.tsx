import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  getBrokers,
  sendOfferingRequestToBroker,
  type Broker,
} from "../../api/brokerApi";

import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  Award,
  CheckCircle2,
  CircleCheck,
  Pencil,
  UserRound,
  Users,
} from "lucide-react";

/*
 * انتخاب کارگزار — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * منطق دریافت لیست، مرتب‌سازی، انتخاب و ارسال درخواست بدون تغییر حفظ شده است.
 */

const calculateSuccessRate = (broker: Broker): number => {
  if (!broker.countOfAllBrokerage || broker.countOfAllBrokerage <= 0) {
    return 0;
  }

  return (broker.countOfSuccessBrokerage / broker.countOfAllBrokerage) * 100;
};

export default function SelectBroker() {
  const navigate = useNavigate();

  const { offeringId } = useParams<{
    offeringId: string;
  }>();

  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [error, setError] = useState("");

  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null);

  const [sortType, setSortType] = useState<"successRate" | "total">(
    "successRate",
  );

  // ------------------------------------------
  // دریافت لیست کارگزارها
  // ------------------------------------------

  useEffect(() => {
    const loadBrokers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBrokers();

        setBrokers(data);
      } catch (err: unknown) {
        console.error("Loading brokers failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("userId");
            localStorage.removeItem("userRole");

            navigate("/login", {
              replace: true,
            });

            return;
          }

          setError(
            err.response?.data?.message ??
              err.response?.data?.error?.message ??
              "دریافت لیست کارگزارها با خطا مواجه شد.",
          );
        } else {
          setError("دریافت لیست کارگزارها با خطا مواجه شد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadBrokers();
  }, [navigate]);

  // ------------------------------------------
  // مرتب‌سازی کارگزارها
  // ------------------------------------------

  const sortedBrokers = useMemo(() => {
    return [...brokers].sort((a, b) => {
      const rateA = calculateSuccessRate(a);
      const rateB = calculateSuccessRate(b);

      if (sortType === "successRate") {
        if (rateB !== rateA) {
          return rateB - rateA;
        }

        return b.countOfAllBrokerage - a.countOfAllBrokerage;
      }

      if (b.countOfAllBrokerage !== a.countOfAllBrokerage) {
        return b.countOfAllBrokerage - a.countOfAllBrokerage;
      }

      return rateB - rateA;
    });
  }, [brokers, sortType]);

  // ------------------------------------------
  // ارسال درخواست به کارگزار
  // ------------------------------------------

  const handleSendRequest = async () => {
    if (!selectedBroker) {
      setError("لطفاً ابتدا یک کارگزار انتخاب کنید.");
      return;
    }

    if (!offeringId) {
      setError("شناسه عرضه مشخص نیست.");
      return;
    }

    const parsedOfferingId = offeringId;
    const parsedBrokerId = selectedBroker.id;

    try {
      setSendingRequest(true);
      setError("");

      console.log("========== SEND BROKER REQUEST ==========");
      console.log("OfferingId:", parsedOfferingId);
      console.log("BrokerId:", parsedBrokerId);
      console.log("=========================================");

      const result = await sendOfferingRequestToBroker({
        offeringId: String(parsedOfferingId),
        brokerId: String(parsedBrokerId),
      });

      console.log("Send broker request response:", result);

      if (!result.isSuccess) {
        setError(
          result.error?.message ?? "ارسال درخواست به کارگزار با خطا مواجه شد.",
        );

        return;
      }

      navigate("/seller/dashboard");
    } catch (err: unknown) {
      console.error("Sending broker request failed:", err);

      if (axios.isAxiosError(err)) {
        console.error("STATUS:", err.response?.status);
        console.error("RESPONSE DATA:", err.response?.data);

        if (err.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("userId");
          localStorage.removeItem("userRole");

          navigate("/login", {
            replace: true,
          });

          return;
        }

        setError(
          err.response?.data?.message ??
            err.response?.data?.error?.message ??
            "ارسال درخواست به کارگزار با خطا مواجه شد.",
        );
      } else {
        setError("ارسال درخواست به کارگزار با خطا مواجه شد.");
      }
    } finally {
      setSendingRequest(false);
    }
  };

  // ------------------------------------------
  // UI
  // ------------------------------------------

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>انتخاب کارگزار</h1>

          <p>
            کارگزاری را انتخاب کنید که می‌خواهید عرضه شما را مدیریت کند.
          </p>

          <div className="mech-chips">
            <span className="mech-chip">
              <Users className="ic" />
              مدیریت عرضه
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/seller")}
          className="btn btn-ghost"
          style={{ marginInlineStart: "auto" }}
        >
          <ArrowRight className="ic" />
          بازگشت
        </button>
      </div>

      {/* ================= خطا ================= */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <AlertCircle className="ic" />
          <span>{error}</span>
        </div>
      )}

      {/* ================= شمارش و مرتب‌سازی ================= */}

      <section className="filters">
        <span className="fgroup">
          <Users className="ic-sm" />
          <span>
            <b style={{ color: "var(--navy)" }}>
              {brokers.length.toLocaleString("fa-IR")} کارگزار
            </b>{" "}
            — بر اساس عملکرد و سابقه می‌توانید انتخاب کنید.
          </span>
        </span>

        <span className="fgroup" style={{ marginInlineStart: "auto" }}>
          <span className="lbl">
            <ArrowUpDown className="ic-sm" />
            مرتب‌سازی:
          </span>

          <select
            value={sortType}
            onChange={(e) =>
              setSortType(e.target.value as "successRate" | "total")
            }
            style={{
              border: "1px solid var(--line)",
              borderRadius: 10,
              background: "#fff",
              padding: "7px 11px",
              fontSize: 12.5,
              fontWeight: 700,
              color: "var(--ink)",
              outline: "none",
            }}
          >
            <option value="successRate">بهترین عملکرد</option>

            <option value="total">بیشترین سابقه</option>
          </select>
        </span>
      </section>

      {/* ================= بارگذاری ================= */}

      {loading && (
        <div className="card" style={{ padding: "46px 0", textAlign: "center" }}>
          <div
            className="spin"
            style={{
              width: 34,
              height: 34,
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
            در حال دریافت لیست کارگزارها...
          </p>
        </div>
      )}

      {/* ================= خالی ================= */}

      {!loading && sortedBrokers.length === 0 && (
        <div className="card" style={{ padding: "46px 0", textAlign: "center" }}>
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
            <UserRound style={{ width: 28, height: 28 }} />
          </div>

          <h2
            style={{
              marginTop: 16,
              fontSize: 14.5,
              fontWeight: 900,
              color: "var(--navy)",
            }}
          >
            کارگزاری پیدا نشد
          </h2>

          <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
            در حال حاضر کارگزاری برای انتخاب وجود ندارد.
          </p>
        </div>
      )}

      {/* ================= لیست کارگزارها ================= */}

      {!loading && sortedBrokers.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {sortedBrokers.map((broker, index) => {
            const rate = calculateSuccessRate(broker);

            const hasSuccessfulBrokerage = broker.countOfSuccessBrokerage > 0;

            const isSelected = selectedBroker?.id === broker.id;

            return (
              <div
                key={broker.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!sendingRequest) {
                    setSelectedBroker(broker);
                    setError("");
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();

                    if (!sendingRequest) {
                      setSelectedBroker(broker);
                      setError("");
                    }
                  }
                }}
                className="card"
                style={{
                  cursor: sendingRequest ? "not-allowed" : "pointer",
                  borderColor: isSelected ? "var(--orange-line)" : undefined,
                  boxShadow: isSelected
                    ? "0 0 0 3px rgba(255,152,40,.13)"
                    : undefined,
                  opacity: sendingRequest ? 0.85 : 1,
                  transition: "border-color .15s, box-shadow .15s",
                }}
              >
                {/* نوار نشانگر انتخاب */}

                {isSelected && (
                  <div style={{ height: 4, background: "var(--orange)" }} />
                )}

                <div className="card-b" style={{ position: "relative" }}>
                  {/* نشان انتخاب‌شده */}

                  {isSelected && (
                    <span
                      className="status-tag"
                      style={{
                        position: "absolute",
                        top: 14,
                        insetInlineEnd: 14,
                        background: "var(--orange-soft)",
                        color: "var(--orange-deep)",
                      }}
                    >
                      <CircleCheck className="ic-sm" />
                      انتخاب شده
                    </span>
                  )}

                  {/* بهترین عملکرد */}

                  {index === 0 && !isSelected && (
                    <span
                      className="status-tag st-fill"
                      style={{
                        position: "absolute",
                        top: 14,
                        insetInlineEnd: 14,
                      }}
                    >
                      <Award className="ic-sm" />
                      بهترین عملکرد
                    </span>
                  )}

                  {/* اطلاعات کارگزار */}

                  <div
                    style={{ display: "flex", alignItems: "center", gap: 13 }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        flex: "none",
                        borderRadius: 15,
                        border: "1.5px solid var(--navy-2)",
                        background: "var(--navy-soft)",
                        color: "var(--navy)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <UserRound style={{ width: 24, height: 24 }} />
                    </div>

                    <div>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: 15,
                          fontWeight: 900,
                          color: "var(--ink)",
                        }}
                      >
                        {broker.name} {broker.lastName}
                      </h2>

                      <p
                        style={{
                          margin: 0,
                          marginTop: 2,
                          fontSize: 11,
                          color: "var(--ink3)",
                        }}
                      >
                        کارگزار بازار
                      </p>
                    </div>
                  </div>

                  {/* نرخ موفقیت */}

                  <div style={{ marginTop: 16 }}>
                    {hasSuccessfulBrokerage ? (
                      <>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: 8,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: "var(--ink2)",
                            }}
                          >
                            نرخ موفقیت
                          </span>

                          <span
                            className="num"
                            style={{
                              fontSize: 16,
                              fontWeight: 900,
                              color: "var(--navy)",
                            }}
                          >
                            {rate.toLocaleString("fa-IR", {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 1,
                            })}
                            ٪
                          </span>
                        </div>

                        <div className="pbar">
                          <i
                            style={{ width: `${Math.min(rate, 100)}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "flex-start",
                          background: "var(--bg)",
                          borderRadius: "var(--r-md)",
                          padding: "11px 14px",
                        }}
                      >
                        <span
                          style={{
                            width: 36,
                            height: 36,
                            flex: "none",
                            borderRadius: 10,
                            background: "var(--line-2)",
                            color: "var(--ink3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Award className="ic" />
                        </span>

                        <span>
                          <span
                            style={{
                              display: "block",
                              fontSize: 12,
                              fontWeight: 700,
                              color: "var(--ink2)",
                            }}
                          >
                            سابقه موفقی ثبت نشده
                          </span>

                          <span
                            style={{
                              display: "block",
                              marginTop: 2,
                              fontSize: 10.8,
                              color: "var(--ink3)",
                            }}
                          >
                            هنوز معامله موفقی برای این کارگزار ثبت نشده است.
                          </span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* آمار */}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                      marginTop: 14,
                    }}
                  >
                    <div
                      style={{
                        background: "var(--bg)",
                        borderRadius: "var(--r-md)",
                        padding: "12px 14px",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: "var(--ink3)",
                        }}
                      >
                        کل عرضه‌ها
                      </p>

                      <p
                        className="num"
                        style={{
                          margin: 0,
                          marginTop: 4,
                          fontSize: 17,
                          fontWeight: 900,
                          color: "var(--navy)",
                        }}
                      >
                        {broker.countOfAllBrokerage.toLocaleString("fa-IR")}
                      </p>
                    </div>

                    <div
                      style={{
                        background: "var(--bg)",
                        borderRadius: "var(--r-md)",
                        padding: "12px 14px",
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: "var(--ink3)",
                        }}
                      >
                        عرضه‌های موفق
                      </p>

                      <p
                        className="num"
                        style={{
                          margin: 0,
                          marginTop: 4,
                          fontSize: 17,
                          fontWeight: 900,
                          color: "var(--green)",
                        }}
                      >
                        {broker.countOfSuccessBrokerage.toLocaleString("fa-IR")}
                      </p>
                    </div>
                  </div>

                  {/* راهنمای انتخاب */}

                  <div
                    style={{
                      marginTop: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      color: isSelected ? "var(--orange-deep)" : "var(--ink3)",
                    }}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="ic-sm" />
                        این کارگزار انتخاب شده است
                      </>
                    ) : (
                      "برای انتخاب، روی این کارت کلیک کنید"
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= نوار تأیید پایین ================= */}

      {selectedBroker && (
        <div
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            background: "rgba(255,255,255,.95)",
            backdropFilter: "blur(6px)",
            borderTop: "1px solid var(--line)",
            boxShadow: "0 -8px 24px rgba(46,49,89,.08)",
            padding: "14px 24px",
          }}
        >
          <div
            style={{
              maxWidth: 1320,
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--ink2)",
                }}
              >
                کارگزار انتخاب‌شده
              </p>

              <p
                style={{
                  margin: 0,
                  marginTop: 2,
                  fontSize: 13.5,
                  fontWeight: 900,
                  color: "var(--navy)",
                }}
              >
                {selectedBroker.name} {selectedBroker.lastName}
              </p>
            </div>

            <div
              style={{
                marginInlineStart: "auto",
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                disabled={sendingRequest}
                onClick={() => setSelectedBroker(null)}
                className="btn btn-ghost"
              >
                <Pencil className="ic-sm" />
                تغییر انتخاب
              </button>

              <button
                type="button"
                disabled={sendingRequest}
                onClick={handleSendRequest}
                className="btn btn-primary"
              >
                <CheckCircle2 className="ic" />

                {sendingRequest ? "در حال ارسال..." : "تأیید و ارسال درخواست"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
