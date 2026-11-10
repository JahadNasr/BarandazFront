import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  getCustomerOfferings,
  type CustomerOffering,
} from "../../api/customerDashboardApi";

export default function CustomerOfferingsHistory() {
  const navigate = useNavigate();

  const [offerings, setOfferings] = useState<CustomerOffering[]>([]);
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

        const data = await getCustomerOfferings(userId);

        setOfferings(data);
      } catch (err: unknown) {
        console.error("Customer offerings history loading failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            setError("احراز هویت شما منقضی شده است.");
          } else if (err.response?.status === 404) {
            setError("اطلاعات عرضه‌ها یافت نشد.");
          } else {
            setError("دریافت تاریخچه عرضه‌ها با خطا مواجه شد.");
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

  const getStatusInfo = (status: string) => {
    const normalizedStatus = status?.toLowerCase();

    switch (normalizedStatus) {
      case "active":
        return {
          text: "فعال",
          className: "bg-green-100 text-green-700",
        };

      case "pending":
        return {
          text: "در انتظار بررسی",
          className: "bg-yellow-100 text-yellow-700",
        };

      case "rejected":
        return {
          text: "رد شده",
          className: "bg-red-100 text-red-700",
        };

      case "inactive":
      case "closed":
        return {
          text: "بسته شده",
          className: "bg-neutral-100 text-neutral-700",
        };

      default:
        return {
          text: status || "نامشخص",
          className: "bg-neutral-100 text-neutral-700",
        };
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
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* Header */}
      <header className="border-b border-[#e5e5e0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold text-yellow-700">مدیریت عرضه</p>

            <h1 className="mt-1 text-2xl font-black">تاریخچه عرضه‌ها</h1>

            <p className="mt-2 text-sm text-neutral-500">
              مشاهده تمام عرضه‌هایی که تاکنون ثبت کرده‌اید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller/dashboard")}
            className="rounded-xl border border-[#e5e5e0] bg-white px-4 py-3 text-sm font-bold transition hover:bg-[#f5f5f2]"
          >
            بازگشت به داشبورد
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Summary */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-neutral-500">
                  مجموع عرضه‌ها
                </p>

                <p className="mt-3 text-3xl font-black">
                  {loading ? "..." : offerings.length}
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-xl">
                📦
              </div>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="animate-pulse p-6">
              <div className="h-5 w-40 rounded bg-neutral-200" />

              <div className="mt-6 space-y-4">
                <div className="h-16 rounded-2xl bg-neutral-100" />
                <div className="h-16 rounded-2xl bg-neutral-100" />
                <div className="h-16 rounded-2xl bg-neutral-100" />
              </div>
            </div>
          </section>
        )}

        {/* Empty */}
        {!loading && !error && offerings.length === 0 && (
          <section className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#f5f5f2] text-3xl">
              📦
            </div>

            <h2 className="mt-6 text-xl font-black">
              هنوز عرضه‌ای ثبت نکرده‌اید
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-neutral-500">
              بعد از ثبت اولین عرضه، تاریخچه عرضه‌های شما در این بخش نمایش داده
              می‌شود.
            </p>

            <button
              type="button"
              onClick={() => navigate("/customer/create-offering")}
              className="mt-6 rounded-xl bg-[#facc15] px-6 py-3 text-sm font-black text-black transition hover:bg-[#eab308]"
            >
              ثبت عرضه جدید
            </button>
          </section>
        )}

        {/* Desktop Table */}
        {!loading && !error && offerings.length > 0 && (
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="border-b border-[#eeeeea] px-6 py-5 sm:px-8">
              <h2 className="font-black">تاریخچه عرضه‌ها</h2>

              <p className="mt-1 text-xs text-neutral-500">
                {offerings.length} عرضه ثبت شده
              </p>
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-right">
                <thead className="bg-[#fafaf8]">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      محصول
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      مقدار
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      تاریخ ثبت
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      زمان ثبت
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      وضعیت
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eeeeea]">
                  {offerings.map((offering, index) => {
                    const status = getStatusInfo(offering.status.toString());

                    return (
                      <tr
                        key={`${offering.productName}-${offering.createDate}-${index}`}
                        className="transition hover:bg-[#fafaf8]"
                      >
                        <td className="px-6 py-5">
                          <div className="font-black">
                            {offering.productName}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-bold">
                            {offering.quantity} {offering.unit}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-neutral-600">
                          {formatDate(offering.createDate)}
                        </td>

                        <td
                          dir="ltr"
                          className="px-6 py-5 text-left text-sm text-neutral-600"
                        >
                          {formatTime(offering.createDate)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                          >
                            {status.text}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="divide-y divide-[#eeeeea] md:hidden">
              {offerings.map((offering, index) => {
                const status = getStatusInfo(offering.status.toString());

                return (
                  <div
                    key={`${offering.productName}-${offering.createDate}-${index}`}
                    className="p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-black">{offering.productName}</h3>

                        <p className="mt-2 text-sm text-neutral-500">
                          مقدار:{" "}
                          <span className="font-bold text-neutral-800">
                            {offering.quantity} {offering.unit}
                          </span>
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                      >
                        {status.text}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-xl bg-[#fafaf8] px-4 py-3 text-xs">
                      <span className="text-neutral-500">تاریخ ثبت</span>

                      <span className="font-bold">
                        {formatDate(offering.createDate)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
