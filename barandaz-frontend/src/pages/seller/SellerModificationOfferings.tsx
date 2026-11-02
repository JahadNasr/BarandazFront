import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  disconnectBroker,
  getCustomerModificationOfferings,
  type CustomerModificationOffering,
} from "../../api/customerOfferingsApi";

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
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* =====================================================
          Header
      ===================================================== */}

      <header className="border-b border-[#e5e5e0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <div>
            <p className="text-xs font-bold text-[#a16207]">پنل مشتری</p>

            <h1 className="mt-1 text-2xl font-black">عرضه‌های نیازمند اصلاح</h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller/dashboard")}
            className="rounded-xl border border-[#e5e5e0] bg-white px-5 py-3 text-sm font-bold transition hover:bg-[#f5f5f2]"
          >
            بازگشت به داشبورد
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* =====================================================
            Info
        ===================================================== */}

        <section className="mb-6 rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#facc15] font-black">
              !
            </div>

            <div>
              <h2 className="font-black text-[#713f12]">
                عرضه‌های نیازمند اصلاح
              </h2>

              <p className="mt-2 text-sm leading-7 text-[#854d0e]">
                عرضه‌های زیر توسط کارشناسان بررسی شده‌اند و برای ادامه فرایند
                نیاز به اصلاح دارند.
              </p>

              <p className="mt-1 text-sm leading-7 text-[#854d0e]">
                در صورت تمایل می‌توانید اطلاعات عرضه را اصلاح کنید یا همکاری با
                کارگزار فعلی را متوقف کنید.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            Main Card
        ===================================================== */}

        <section className="overflow-hidden rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
          {/* Header */}

          <div className="border-b border-[#eeeeea] px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">فهرست عرضه‌ها</h2>

                <p className="mt-1 text-sm text-[#737373]">
                  عرضه‌هایی که نیاز به اصلاح دارند
                </p>
              </div>

              {!isLoading && !error && (
                <div className="rounded-xl bg-[#fef3c7] px-4 py-2 text-sm font-bold text-[#854d0e]">
                  {offerings.length} عرضه
                </div>
              )}
            </div>
          </div>

          {/* ===================================================
              Loading
          =================================================== */}

          {isLoading && (
            <div className="flex min-h-[350px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e5e5e0] border-t-[#eab308]" />

                <p className="mt-4 text-sm font-bold text-[#737373]">
                  در حال دریافت عرضه‌ها...
                </p>
              </div>
            </div>
          )}

          {/* ===================================================
              Error
          =================================================== */}

          {!isLoading && error && (
            <div className="p-6">
              <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-xl">
                  !
                </div>

                <p className="mt-4 font-bold text-red-700">{error}</p>

                <button
                  type="button"
                  onClick={loadOfferings}
                  className="mt-5 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                >
                  تلاش مجدد
                </button>
              </div>
            </div>
          )}

          {/* ===================================================
              Empty
          =================================================== */}

          {!isLoading && !error && offerings.length === 0 && (
            <div className="flex min-h-[350px] items-center justify-center px-6">
              <div className="max-w-md text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0fdf4] text-2xl text-[#15803d]">
                  ✓
                </div>

                <h3 className="mt-5 text-lg font-black">
                  هیچ عرضه‌ای نیازمند اصلاح نیست
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#737373]">
                  در حال حاضر هیچ‌کدام از عرضه‌های شما نیاز به اصلاح ندارند.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/seller/dashboard")}
                  className="mt-6 rounded-xl bg-[#facc15] px-6 py-3 font-black text-black transition hover:bg-[#eab308]"
                >
                  بازگشت به داشبورد
                </button>
              </div>
            </div>
          )}

          {/* ===================================================
              Table
          =================================================== */}

          {!isLoading && !error && offerings.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px]">
                <thead>
                  <tr className="border-b border-[#eeeeea] bg-[#fafaf8] text-right">
                    <th className="px-6 py-4 text-sm font-black">محصول</th>

                    <th className="px-6 py-4 text-sm font-black">مقدار</th>

                    <th className="px-6 py-4 text-sm font-black">تاریخ ثبت</th>

                    <th className="px-6 py-4 text-sm font-black">وضعیت</th>

                    <th className="px-6 py-4 text-sm font-black">
                      پیام کارشناس
                    </th>

                    <th className="px-6 py-4 text-sm font-black">عملیات</th>
                  </tr>
                </thead>

                <tbody>
                  {offerings.map((offering, index) => (
                    <tr
                      key={`${offering.offeringId}-${index}`}
                      className="border-b border-[#f0f0ec] last:border-b-0 transition hover:bg-[#fffdf2]"
                    >
                      {/* Product */}

                      <td className="px-6 py-5">
                        <span className="font-black">
                          {offering.productName || "-"}
                        </span>
                      </td>

                      {/* Amount */}

                      <td className="px-6 py-5">
                        <span className="font-bold text-[#404040]">
                          {offering.amount || "-"}
                        </span>
                      </td>

                      {/* Date */}

                      <td className="px-6 py-5 text-sm text-[#737373]">
                        {formatDate(offering.createDate)}
                      </td>

                      {/* Status */}

                      <td className="px-6 py-5">
                        <span className="inline-flex rounded-full bg-[#fef3c7] px-3 py-1.5 text-xs font-black text-[#854d0e]">
                          {getStatusText(offering.status)}
                        </span>
                      </td>

                      {/* Message */}

                      <td className="px-6 py-5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMessage(
                              offering.message || "توضیحی ثبت نشده است.",
                            )
                          }
                          className="rounded-xl border border-[#e5e5e0] bg-[#fafaf8] px-4 py-2.5 text-xs font-bold text-[#404040] transition hover:bg-[#f5f5f2]"
                        >
                          مشاهده پیام
                        </button>
                      </td>

                      {/* Actions */}

                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-2">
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
                            className="whitespace-nowrap rounded-xl bg-[#171717] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#333]"
                          >
                            اصلاح عرضه
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDisconnectError("");

                              setDisconnectTarget(offering);
                            }}
                            className="whitespace-nowrap rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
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
      </div>

      {/* =======================================================
          Message Modal
      ======================================================= */}

      {selectedMessage !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">پیام کارشناس</h2>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f5f2] text-lg font-bold text-[#737373] transition hover:bg-[#e5e5e0]"
              >
                ×
              </button>
            </div>

            <div className="mt-5 max-h-[60vh] overflow-y-auto rounded-2xl border border-red-100 bg-red-50 p-5">
              <p className="whitespace-pre-wrap text-sm leading-8 text-red-800">
                {selectedMessage}
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-xl bg-[#171717] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#333]"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          Disconnect Confirmation Modal
      ======================================================= */}

      {disconnectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5"
          onClick={() => {
            if (!disconnecting) {
              setDisconnectTarget(null);
            }
          }}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-xl font-black text-red-700">
              !
            </div>

            <h2 className="mt-5 text-xl font-black">قطع همکاری با کارگزار</h2>

            <p className="mt-3 text-sm leading-7 text-[#525252]">
              آیا مطمئن هستید که می‌خواهید همکاری خود را با این کارگزار متوقف
              کنید؟
            </p>

            <div className="mt-4 rounded-2xl bg-[#fafaf8] p-4">
              <p className="text-sm text-[#737373]">عرضه:</p>

              <p className="mt-1 font-black">{disconnectTarget.productName}</p>
            </div>

            {disconnectError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold leading-6 text-red-700">
                {disconnectError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={disconnecting}
                onClick={() => setDisconnectTarget(null)}
                className="rounded-xl border border-[#e5e5e0] px-5 py-3 text-sm font-bold text-[#404040] transition hover:bg-[#f5f5f2] disabled:opacity-50"
              >
                انصراف
              </button>

              <button
                type="button"
                disabled={disconnecting}
                onClick={handleDisconnectBroker}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {disconnecting ? "در حال قطع همکاری..." : "بله، قطع همکاری"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
