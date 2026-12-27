import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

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
    <main
      dir="rtl"
      className="min-h-screen bg-[#F6F6F9] text-[#2F2F38]"
      style={{
        fontFamily: "var(--font-fa)",
      }}
    >
      {/* ================= HEADER ================= */}

      <header className="border-b border-[#E9E9EF] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold text-yellow-700">داشبورد مشتری</p>

            <h1 className="mt-1 text-2xl font-black">خوش آمدید 👋</h1>

            <p className="mt-2 text-sm text-neutral-500">
              وضعیت عرضه‌ها و کیف پول خود را در یک نگاه مشاهده کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller/offerings/create")}
            className="rounded-xl bg-[#FF9828] px-5 py-3 text-sm font-black text-white transition hover:bg-[#EF7D00]"
          >
            + ثبت عرضه جدید
          </button>
        </div>
      </header>

      {/* ================= CONTENT ================= */}

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Error */}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
          >
            {error}
          </div>
        )}

        {/* ================= STATISTICS ================= */}

        <section className="grid gap-5 sm:grid-cols-2">
          <StatCard
            title="عرضه‌های فعال"
            value={loading ? "..." : activeOfferings.toLocaleString("fa-IR")}
            description="عرضه فعال در بازار"
          />

          <StatCard
            title="موجودی کیف پول"
            value={
              loading ? "..." : balance ? formatMoney(balance.balance) : "۰"
            }
            description={balance?.currency ?? "IRR"}
          />
        </section>

        {/* ================= RECENT OFFERINGS ================= */}

        <section className="mt-8 overflow-hidden rounded-3xl border border-[#E9E9EF] bg-white shadow-sm">
          {/* Section Header */}

          <div className="flex items-center justify-between border-b border-[#F1F1F5] p-6">
            <div>
              <h2 className="text-lg font-black">آخرین عرضه‌ها</h2>

              <p className="mt-1 text-sm text-neutral-500">۱۰ عرضه اخیر شما</p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/seller/offerings/history")}
              className="text-sm font-bold text-yellow-700 transition hover:text-yellow-800 hover:underline"
            >
              مشاهده همه
            </button>
          </div>

          {/* Loading */}

          {loading && (
            <div className="p-12 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-neutral-200 border-t-[#FF9828]" />

              <p className="mt-4 text-sm font-bold text-neutral-500">
                در حال دریافت اطلاعات...
              </p>
            </div>
          )}

          {/* Empty */}

          {!loading && recentOfferings.length === 0 && (
            <div className="p-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F6F9] text-2xl">
                📦
              </div>

              <h3 className="mt-5 font-black">هنوز عرضه‌ای ثبت نکرده‌اید</h3>

              <p className="mt-2 text-sm text-neutral-500">
                اولین عرضه خود را ثبت کنید تا در این قسمت نمایش داده شود.
              </p>

              <button
                type="button"
                onClick={() => navigate("/seller/offerings/create")}
                className="mt-5 rounded-xl bg-[#FF9828] px-5 py-3 text-sm font-black text-white transition hover:bg-[#EF7D00]"
              >
                ثبت اولین عرضه
              </button>
            </div>
          )}

          {/* Table */}

          {!loading && recentOfferings.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px]">
                <thead className="bg-[#FAFAFC]">
                  <tr className="text-right">
                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      محصول
                    </th>

                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      مقدار
                    </th>

                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      قیمت
                    </th>

                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      وضعیت
                    </th>

                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      کارگزار
                    </th>

                    <th className="px-6 py-4 text-xs font-black text-neutral-500">
                      تاریخ
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F1F5]">
                  {recentOfferings.map((offering, index) => {
                    const isActive = isOfferingActive(offering.status);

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
                        className="transition hover:bg-[#FAFAFC]"
                      >
                        {/* Product */}

                        <td className="px-6 py-5">
                          <span className="font-black">
                            {offering.productName || "-"}
                          </span>
                        </td>

                        {/* Amount */}

                        <td className="px-6 py-5 text-sm">
                          {offering.amount || "-"}
                        </td>

                        {/* Price */}

                        <td className="px-6 py-5 text-sm font-bold">
                          {Number(offering.price ?? 0).toLocaleString("fa-IR")}
                        </td>

                        {/* Status */}

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                              isActive
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-neutral-100 text-neutral-600"
                            }`}
                          >
                            {statusText}
                          </span>
                        </td>

                        {/* Broker */}

                        <td className="px-6 py-5 text-sm">
                          {isPendingBrokerApproval ? (
                            <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1.5 text-xs font-bold text-yellow-700">
                              در انتظار تأیید کارگزار
                            </span>
                          ) : hasBroker ? (
                            <span className="font-bold text-neutral-700">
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
                              className="rounded-xl bg-[#FF9828] px-4 py-2 text-xs font-black text-white transition hover:bg-[#EF7D00]"
                            >
                              انتخاب کارگزار
                            </button>
                          ) : (
                            "-"
                          )}
                        </td>
                        {/* Date */}

                        <td className="px-6 py-5 text-sm text-neutral-500">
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
    </main>
  );
}

/* ================= STAT CARD ================= */

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-[#E9E9EF] bg-white p-6 shadow-sm">
      <p className="text-sm font-bold text-neutral-500">{title}</p>

      <div className="mt-4 flex items-end justify-between gap-4">
        <span className="text-3xl font-black">{value}</span>

        <span className="text-xs text-neutral-400">{description}</span>
      </div>
    </div>
  );
}
