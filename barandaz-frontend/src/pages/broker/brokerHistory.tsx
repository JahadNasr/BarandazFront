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
    <div className="mx-auto max-w-[1450px] px-5 pb-10 pt-8 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black sm:text-3xl">تاریخچه عرضه ها</h1>

        <p className="mt-2 text-sm text-neutral-500">
          تمام عرضه های ثبت شده توسط کارگزار
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#e5e5e0] bg-white shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-[#facc15]" />

            <p className="mt-5 text-sm font-bold text-neutral-500">
              در حال دریافت اطلاعات...
            </p>
          </div>
        ) : offerings.length === 0 ? (
          <div className="p-16 text-center">
            <ClipboardList className="mx-auto h-12 w-12 text-neutral-300" />

            <p className="mt-5 text-sm font-bold text-neutral-500">
              هیچ عرضه ای ثبت نشده است.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="bg-[#fafaf8] text-xs font-bold text-neutral-500">
                  <th className="px-5 py-4 text-right">#</th>

                  <th className="px-5 py-4 text-right">شناسه</th>

                  <th className="px-5 py-4 text-right">محصول</th>

                  <th className="px-5 py-4 text-right">قیمت</th>

                  <th className="px-5 py-4 text-right">مقدار</th>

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
                    <td className="px-5 py-4 text-sm text-neutral-400">
                      {formatNumber(index + 1)}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold">
                      {offering.id}
                    </td>

                    <td className="px-5 py-4 text-sm">{offering.product}</td>

                    <td className="px-5 py-4 text-sm">
                      {formatNumber(offering.unitPrice)} تومان
                    </td>

                    <td className="px-5 py-4 text-sm">{offering.quantity}</td>

                    <td className="px-5 py-4 text-sm font-bold">
                      {getStatus(offering.status.toString())}
                    </td>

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
