import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Clock,
  Coins,
  Eye,
  Package,
  PackageOpen,
  Plus,
  Wallet,
} from "lucide-react";

import {
  getCustomerBalance,
  getCustomerOfferings,
  type CustomerBalance,
  type CustomerOffering,
} from "../../api/customerDashboardApi";

/**
 * وضعیت‌هایی که از Backend به صورت enum عددی ارسال می‌شوند.
 */
const offeringStatusMap: Record<number, string> = {
  0: "Draft",
  1: "PendingApproval",
  2: "ReadyForBoard",
  3: "Available",
  4: "PartiallyReserved",
  5: "FullyReserved",
  6: "Sold",
  7: "Aggregated",
  8: "Expired",
  9: "Canceled",
  10: "ModificationRquirement",
  11: "ApprovedByBroker",
  12: "RejectedByBroker",
  13: "PendingToBrokerApproval",
};

const getStatusText = (status: unknown): string => {
  if (typeof status === "number") {
    return offeringStatusMap[status] ?? String(status);
  }

  if (typeof status === "string") {
    return status;
  }

  return "";
};

const isOfferingActive = (status: unknown): boolean => {
  const normalizedStatus = getStatusText(status).toLowerCase();

  return (
    normalizedStatus === "available" ||
    normalizedStatus === "active" ||
    normalizedStatus === "فعال"
  );
};

const getStatusDisplayText = (status: unknown): string => {
  const normalizedStatus = getStatusText(status);

  switch (normalizedStatus.toLowerCase()) {
    case "draft":
      return "پیش‌نویس";

    case "pendingapproval":
      return "در انتظار تأیید";

    case "readyforboard":
      return "آماده بررسی";

    case "available":
    case "active":
      return "فعال";

    case "partiallyreserved":
      return "رزرو شده";

    case "fullyreserved":
      return "کاملاً رزرو شده";

    case "sold":
      return "فروخته شده";

    case "aggregated":
      return "تجمیع شده";

    case "expired":
      return "منقضی شده";

    case "canceled":
      return "لغو شده";

    case "modificationrquirement":
      return "نیازمند اصلاح";

    case "فعال":
      return "فعال";

    case "approvedbybroker":
      return "تأیید شده توسط کارگزار";

    case "rejectedbybroker":
      return "رد شده توسط کارگزار";

    case "pendingtobrokerapproval":
    case "13":
      return "در انتظار تأیید کارگزار";

    default:
      return normalizedStatus || "-";
  }
};

/* رنگ تگ وضعیت مطابق دیزاین‌سیستم تالار */
const getStatusTagClass = (status: unknown): string => {
  const normalizedStatus = getStatusText(status).toLowerCase();

  if (
    normalizedStatus === "available" ||
    normalizedStatus === "active" ||
    normalizedStatus === "فعال"
  ) {
    return "st-open";
  }

  if (
    normalizedStatus === "partiallyreserved" ||
    normalizedStatus === "pendingtobrokerapproval" ||
    normalizedStatus === "13" ||
    normalizedStatus === "pendingapproval" ||
    normalizedStatus === "readyforboard"
  ) {
    return "st-fill";
  }

  return "st-done";
};

export default function Customer() {
  const navigate = useNavigate();

  const [balance, setBalance] = useState<CustomerBalance | null>(null);
  const [offerings, setOfferings] = useState<CustomerOffering[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      navigate("/login", { replace: true });
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [balanceData, offeringsData] = await Promise.all([
          getCustomerBalance(userId),
          getCustomerOfferings(userId),
        ]);

        setBalance(balanceData);
        setOfferings(offeringsData);
      } catch (err: unknown) {
        console.error("Customer dashboard loading failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("userId");
            localStorage.removeItem("userRole");

            navigate("/login", { replace: true });
            return;
          }

          setError(
            err.response?.data?.message ??
              "دریافت اطلاعات داشبورد با خطا مواجه شد.",
          );
        } else {
          setError("دریافت اطلاعات داشبورد با خطا مواجه شد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate, userId]);

  const activeOfferings = useMemo(
    () => offerings.filter((item) => isOfferingActive(item.status)).length,
    [offerings],
  );

  const recentOfferings = offerings.slice(0, 10);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("fa-IR").format(value);

  const formatDate = (date: string) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return new Intl.DateTimeFormat("fa-IR").format(parsedDate);
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>داشبورد مشتری</h1>

          <p>
            وضعیت عرضه‌ها و کیف پول خود را در یک نگاه مشاهده کنید و عرضه جدید
            ثبت کنید.
          </p>

          <div className="mech-chips">
            <span className="mech-chip">
              <Clock className="ic" />
              دوره تسویه: <b>۱۰ روز</b>
            </span>

            <span className="mech-chip">
              <Coins className="ic" />
              واحد پول: <b>تومان</b>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/seller/offerings/create")}
          className="btn btn-primary"
          style={{ marginInlineStart: "auto" }}
        >
          <Plus className="ic" />
          ثبت عرضه جدید
        </button>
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
              {loading ? "…" : activeOfferings.toLocaleString("fa-IR")}
              <small> عرضه در بازار</small>
            </div>
          </span>
        </div>

        <div className="stat">
          <span className="stat-ico i-orange">
            <Wallet className="ic" />
          </span>
          <span>
            <span className="stat-lbl">موجودی کیف پول</span>
            <div className="stat-val">
              {loading ? "…" : balance ? formatMoney(balance.balance) : "۰"}
              <small> تومان</small>
            </div>
          </span>
        </div>

        <div className="stat">
          <span className="stat-ico i-navy">
            <PackageOpen className="ic" />
          </span>
          <span>
            <span className="stat-lbl">مجموع عرضه‌ها</span>
            <div className="stat-val">
              {loading ? "…" : offerings.length.toLocaleString("fa-IR")}
              <small> مورد از ابتدا</small>
            </div>
          </span>
        </div>
      </section>

      {/* ================= آخرین عرضه‌ها ================= */}

      <section className="panel">
        <div className="panel-head">
          <Eye className="ic" />
          <h2>آخرین عرضه‌ها</h2>
          <span style={{ fontSize: 11, color: "var(--ink3)" }}>
            ۱۰ عرضه اخیر شما
          </span>

          <button
            type="button"
            onClick={() => navigate("/seller/offerings/history")}
            className="btn btn-ghost"
            style={{ marginInlineStart: "auto", padding: "7px 13px" }}
          >
            مشاهده همه
            <ArrowLeft className="ic-sm" />
          </button>
        </div>

        {/* Loading */}

        {loading && (
          <div style={{ padding: "46px 0", textAlign: "center" }}>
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
              در حال دریافت اطلاعات...
            </p>
          </div>
        )}

        {/* Empty */}

        {!loading && recentOfferings.length === 0 && (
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
              <PackageOpen style={{ width: 28, height: 28 }} />
            </div>

            <h3
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              هنوز عرضه‌ای ثبت نکرده‌اید
            </h3>

            <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
              اولین عرضه خود را ثبت کنید تا در این قسمت نمایش داده شود.
            </p>

            <button
              type="button"
              onClick={() => navigate("/seller/offerings/create")}
              className="btn btn-primary"
              style={{ marginTop: 18 }}
            >
              <Plus className="ic" />
              ثبت اولین عرضه
            </button>
          </div>
        )}

        {/* Table */}

        {!loading && recentOfferings.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 860 }}>
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>قیمت پایه</th>
                  <th>وضعیت</th>
                  <th>کارگزار</th>
                  <th>تاریخ</th>
                </tr>
              </thead>

              <tbody>
                {recentOfferings.map((offering, index) => {
                  const normalizedStatus = getStatusText(
                    offering.status,
                  ).toLowerCase();

                  const isPendingBrokerApproval =
                    normalizedStatus === "pendingtobrokerapproval" ||
                    normalizedStatus === "13";
                  const statusText = getStatusDisplayText(offering.status);

                  const isDraft =
                    getStatusText(offering.status).toLowerCase() === "draft";

                  const hasBroker =
                    offering.supplierBrokerId !== null &&
                    offering.supplierBrokerId !== undefined;

                  return (
                    <tr
                      key={`${offering.productName}-${offering.createDate}-${index}`}
                    >
                      {/* محصول */}

                      <td className="prod">
                        <b>{offering.productName || "-"}</b>
                      </td>

                      {/* مقدار */}

                      <td className="qty">
                        <b>
                          {Number(offering.amount) > 0
                            ? Number(offering.amount).toLocaleString("fa-IR")
                            : (offering.amount || "-")}
                        </b>
                      </td>

                      {/* قیمت */}

                      <td className="price">
                        <b>
                          {Number(offering.price ?? 0).toLocaleString("fa-IR")}
                        </b>
                        <div className="sub">تومان</div>
                      </td>

                      {/* وضعیت */}

                      <td>
                        <span
                          className={`status-tag ${getStatusTagClass(offering.status)}`}
                        >
                          <i></i>
                          {statusText}
                        </span>
                      </td>

                      {/* کارگزار */}

                      <td>
                        {isPendingBrokerApproval ? (
                          <span className="status-tag st-fill">
                            <i></i>
                            در انتظار تأیید کارگزار
                          </span>
                        ) : hasBroker ? (
                          <span
                            style={{ fontSize: 12.3, fontWeight: 700 }}
                          >
                            {offering.supplierBrokerName ||
                              "کارگزار انتخاب شده"}
                          </span>
                        ) : isDraft ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (!offering.id) return;

                              navigate(
                                `/seller/offerings/${offering.id}/select-broker`,
                              );
                            }}
                            className="btn btn-primary"
                            style={{ padding: "7px 13px", fontSize: 11.5 }}
                          >
                            انتخاب کارگزار
                          </button>
                        ) : (
                          "-"
                        )}
                      </td>

                      {/* تاریخ */}

                      <td style={{ fontSize: 12, color: "var(--ink2)" }}>
                        {formatDate(offering.createDate)}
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
