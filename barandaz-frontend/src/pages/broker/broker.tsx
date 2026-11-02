import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  Flame,
  Wallet,
  LockKeyhole,
  CircleDollarSign,
  BriefcaseBusiness,
  ArrowLeft,
} from "lucide-react";

import {
  getBrokerProfile,
  getBrokerOfferings,
  type BrokerProfile,
  type BrokerOffering,
} from "../../api/brokerApi";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

/* =========================================================
   Offering Status
========================================================= */

type OfferingStatusType = "active" | "pending" | "completed";

interface OfferingStatusResult {
  text: string;
  type: OfferingStatusType;
}

function getOfferingStatus(status: number): OfferingStatusResult {
  switch (status) {
    case 0:
      return {
        text: "پیش‌نویس",
        type: "pending",
      };

    case 1:
      return {
        text: "در انتظار تأیید ناظر",
        type: "pending",
      };

    case 2:
      return {
        text: "آماده عرضه",
        type: "pending",
      };

    case 3:
      return {
        text: "فعال",
        type: "active",
      };

    case 4:
      return {
        text: "بخشی رزرو شده",
        type: "active",
      };

    case 5:
      return {
        text: "کاملاً رزرو شده",
        type: "completed",
      };

    case 6:
      return {
        text: "فروخته شده",
        type: "completed",
      };

    case 7:
      return {
        text: "تجمیع شده",
        type: "completed",
      };

    case 8:
      return {
        text: "منقضی شده",
        type: "completed",
      };

    case 9:
      return {
        text: "لغو شده",
        type: "completed",
      };

    case 10:
      return {
        text: "نیازمند اصلاح",
        type: "pending",
      };

    case 11:
      return {
        text: "تأیید شده توسط کارگزار",
        type: "active",
      };

    case 12:
      return {
        text: "رد شده توسط کارگزار",
        type: "completed",
      };

    case 13:
      return {
        text: "در انتظار تأیید کارگزار",
        type: "pending",
      };

    default:
      return {
        text: "نامشخص",
        type: "completed",
      };
  }
}

/* =========================================================
   Status Badge
========================================================= */

function StatusBadge({ status }: { status: number }) {
  const result = getOfferingStatus(status);

  if (result.type === "active") {
    return (
      <span className="inline-flex items-center rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
        {result.text}
      </span>
    );
  }

  if (result.type === "pending") {
    return (
      <span className="inline-flex items-center rounded-lg bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-700">
        {result.text}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
      {result.text}
    </span>
  );
}

/* =========================================================
   Dashboard
========================================================= */

export default function BrokerDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<BrokerProfile | null>(null);

  const [offerings, setOfferings] = useState<BrokerOffering[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     Load Dashboard
  ========================================================= */

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر پیدا نشد.");
        }

        const [profileData, offeringsData] = await Promise.all([
          getBrokerProfile(userId),
          getBrokerOfferings(userId),
        ]);

        setProfile(profileData);

        // فقط ۱۰ عرضه آخر
        setOfferings(offeringsData.slice(0, 10));
      } catch (err: any) {
        console.error("Broker dashboard error:", err);

        if (err?.response?.data) {
          const backendError = err.response.data;

          setError(
            backendError?.error?.message ||
              backendError?.message ||
              backendError?.Message ||
              "دریافت اطلاعات داشبورد ناموفق بود.",
          );
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خطایی در دریافت اطلاعات داشبورد رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  /* =========================================================
     Available Credit
  ========================================================= */

  const availableCredit =
    profile && profile.totalCredit >= profile.lockedCredit
      ? profile.totalCredit - profile.lockedCredit
      : 0;

  /* =========================================================
     Render
  ========================================================= */

  return (
    <div className="mx-auto max-w-[1450px] px-5 pb-10 pt-8 lg:px-10">
      {/* =====================================================
          Error
      ===================================================== */}

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      {/* =====================================================
          Welcome
      ===================================================== */}

      <section className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">
            {loading
              ? "سلام"
              : profile
                ? `سلام، ${profile.name} ${profile.lastName}`
                : "سلام"}
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            به داشبورد کارگزار تالار حراج خوش آمدید.
          </p>
        </div>

        <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-[#facc15] sm:flex">
          <BriefcaseBusiness className="h-7 w-7 text-black" />
        </div>
      </section>

      {/* =====================================================
          Stats
      ===================================================== */}

      <section className="mb-8 grid gap-5 md:grid-cols-3">
        {/* Active */}

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-neutral-700">
                تعداد عرضه های فعال
              </p>

              <p className="mt-5 text-4xl font-black text-blue-700">
                {loading
                  ? "..."
                  : formatNumber(profile?.countOfActiveOfferings ?? 0)}
              </p>

              <p className="mt-2 text-xs text-blue-700">
                عرضه هایی که در حال حاضر فعال هستند
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100">
              <Flame className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Credit */}

        <div className="rounded-2xl border border-yellow-100 bg-gradient-to-br from-yellow-50 to-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-neutral-700">کل اعتبار</p>

              <p className="mt-5 text-3xl font-black">
                {loading ? "..." : formatNumber(profile?.totalCredit ?? 0)}
              </p>

              <p className="mt-2 text-xs text-neutral-500">تومان</p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100">
              <CircleDollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        {/* Locked Credit */}

        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-neutral-700">
                کل اعتبار قفل شده
              </p>

              <p className="mt-5 text-3xl font-black text-emerald-700">
                {loading ? "..." : formatNumber(profile?.lockedCredit ?? 0)}
              </p>

              <p className="mt-2 text-xs text-neutral-500">تومان</p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100">
              <LockKeyhole className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          Available Credit
      ===================================================== */}

      <section className="mb-8">
        <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-neutral-700">
                اعتبار قابل استفاده
              </p>

              <p className="mt-3 text-3xl font-black text-purple-700">
                {loading ? "..." : formatNumber(availableCredit)}
              </p>

              <p className="mt-2 text-xs text-neutral-500">
                کل اعتبار منهای اعتبار قفل شده
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100">
              <Wallet className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          Offerings
      ===================================================== */}

      <section className="overflow-hidden rounded-2xl border border-[#e5e5e0] bg-white shadow-sm">
        {/* Header */}

        <div className="flex flex-col gap-4 border-b border-[#eeeeea] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100">
              <ClipboardList className="h-5 w-5 text-neutral-700" />
            </div>

            <div>
              <h2 className="font-black">۱۰ عرضه اخیر کارگزار</h2>

              <p className="mt-1 text-xs text-neutral-400">
                آخرین عرضه های ثبت شده توسط شما
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/broker/history")}
            className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-50"
          >
            مشاهده همه
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        {/* ===================================================
            Loading
        =================================================== */}

        {loading && (
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-[#facc15]" />

            <p className="mt-5 text-sm font-bold text-neutral-500">
              در حال دریافت عرضه‌های کارگزار...
            </p>
          </div>
        )}

        {/* ===================================================
            Empty
        =================================================== */}

        {!loading && offerings.length === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
              <ClipboardList className="h-7 w-7 text-neutral-400" />
            </div>

            <h3 className="mt-5 text-sm font-black text-neutral-700">
              عرضه‌ای برای نمایش وجود ندارد
            </h3>

            <p className="mt-2 text-xs text-neutral-400">
              در حال حاضر هیچ عرضه‌ای برای این کارگزار ثبت نشده است.
            </p>
          </div>
        )}

        {/* ===================================================
            Table
        =================================================== */}

        {!loading && offerings.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-[#fafaf8] text-xs font-bold text-neutral-500">
                  <th className="px-5 py-4 text-right">#</th>

                  <th className="px-5 py-4 text-right">شناسه عرضه</th>

                  <th className="px-5 py-4 text-right">نوع کالا</th>

                  <th className="px-5 py-4 text-right">قیمت هر واحد</th>

                  <th className="px-5 py-4 text-right">تعداد</th>

                  <th className="px-5 py-4 text-right">وضعیت</th>

                  <th className="px-5 py-4 text-right">مشتری</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => (
                  <tr
                    key={offering.id}
                    className="border-t border-[#eeeeea] hover:bg-[#fafaf8]"
                  >
                    {/* Number */}

                    <td className="px-5 py-4 text-sm text-neutral-400">
                      {formatNumber(index + 1)}
                    </td>

                    {/* Offering ID */}

                    <td className="px-5 py-4 text-sm font-bold">
                      {offering.id}
                    </td>

                    {/* Product */}

                    <td className="px-5 py-4 text-sm">
                      {offering.product || "-"}
                    </td>

                    {/* Unit Price */}

                    <td className="px-5 py-4 text-sm">
                      {formatNumber(offering.unitPrice)} تومان
                    </td>

                    {/* Quantity */}

                    <td className="px-5 py-4 text-sm">
                      {offering.quantity || "-"}
                    </td>

                    {/* Status */}

                    <td className="px-5 py-4">
                      <StatusBadge status={offering.status} />
                    </td>

                    {/* Customer */}

                    <td className="px-5 py-4 text-sm text-neutral-500">
                      {offering.customerID || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
