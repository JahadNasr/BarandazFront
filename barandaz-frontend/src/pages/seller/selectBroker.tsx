import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  getBrokers,
  sendOfferingRequestToBroker,
  type Broker,
} from "../../api/brokerApi";

import {
  UserRound,
  Pencil,
  CheckCircle2,
  Award,
  CircleCheck,
} from "lucide-react";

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

      navigate("/seller");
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
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* Header */}

      <header className="border-b border-[#e5e5e0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold text-yellow-700">مدیریت عرضه</p>

            <h1 className="mt-1 text-2xl font-black">انتخاب کارگزار</h1>

            <p className="mt-1 text-sm text-neutral-500">
              کارگزاری را انتخاب کنید که می‌خواهید عرضه شما را مدیریت کند.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller")}
            className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-bold transition hover:bg-neutral-50"
          >
            بازگشت
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl p-5 pb-32 sm:p-8 sm:pb-36">
        {/* Error */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        {/* Top controls */}

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#e5e5e0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black">
              {brokers.length.toLocaleString("fa-IR")} کارگزار
            </p>

            <p className="mt-1 text-xs text-neutral-500">
              بر اساس عملکرد و سابقه می‌توانید انتخاب کنید.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-500">
              مرتب‌سازی:
            </span>

            <select
              value={sortType}
              onChange={(e) =>
                setSortType(e.target.value as "successRate" | "total")
              }
              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-yellow-500"
            >
              <option value="successRate">بهترین عملکرد</option>

              <option value="total">بیشترین سابقه</option>
            </select>
          </div>
        </div>

        {/* Loading */}

        {loading ? (
          <div className="rounded-3xl border border-[#e5e5e0] bg-white p-16 text-center">
            <div className="text-sm font-bold text-neutral-500">
              در حال دریافت لیست کارگزارها...
            </div>
          </div>
        ) : sortedBrokers.length === 0 ? (
          /* Empty */

          <div className="rounded-3xl border border-[#e5e5e0] bg-white p-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f5f2]">
              <UserRound className="h-8 w-8 text-neutral-400" />
            </div>

            <h2 className="mt-5 font-black">کارگزاری پیدا نشد</h2>

            <p className="mt-2 text-sm text-neutral-500">
              در حال حاضر کارگزاری برای انتخاب وجود ندارد.
            </p>
          </div>
        ) : (
          /* Brokers */

          <div className="grid gap-5 md:grid-cols-2">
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
                  className={`relative cursor-pointer overflow-hidden rounded-3xl border bg-white p-6 shadow-sm transition-all duration-200 ${
                    isSelected
                      ? "border-[#facc15] bg-[#fffef5] shadow-md ring-4 ring-[#facc15]/10"
                      : "border-[#e5e5e0] hover:-translate-y-0.5 hover:border-[#d4d4ce] hover:shadow-md"
                  } ${sendingRequest ? "cursor-not-allowed opacity-80" : ""}`}
                >
                  {/* Selected indicator */}

                  {isSelected && (
                    <>
                      <div className="absolute inset-x-0 top-0 h-1 bg-[#facc15]" />

                      <div className="absolute left-5 top-5 flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1.5 text-xs font-black text-[#854d0e]">
                        <CircleCheck className="h-3.5 w-3.5" />
                        انتخاب شده
                      </div>
                    </>
                  )}

                  {/* Best broker */}

                  {index === 0 && !isSelected && (
                    <div className="absolute left-5 top-5 flex items-center gap-1.5 rounded-full bg-yellow-50 px-3 py-1.5 text-xs font-black text-yellow-800">
                      <Award className="h-3.5 w-3.5" />
                      بهترین عملکرد
                    </div>
                  )}

                  {/* Broker information */}

                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50">
                      <UserRound className="h-7 w-7 text-neutral-400" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-lg font-black">
                        {broker.name} {broker.lastName}
                      </h2>

                      <p className="mt-1 text-xs text-neutral-500">
                        کارگزار بازار
                      </p>
                    </div>
                  </div>

                  {/* Success rate */}

                  <div className="mt-6">
                    {hasSuccessfulBrokerage ? (
                      <>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-500">
                            نرخ موفقیت
                          </span>

                          <span className="text-lg font-black">
                            {rate.toFixed(1)}٪
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-yellow-400 transition-all"
                            style={{
                              width: `${Math.min(rate, 100)}%`,
                            }}
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-[#fafaf8] px-4 py-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                          <Award className="h-4 w-4 text-neutral-400" />
                        </div>

                        <div>
                          <p className="text-xs font-bold text-neutral-500">
                            سابقه موفقی ثبت نشده
                          </p>

                          <p className="mt-1 text-[11px] text-neutral-400">
                            هنوز معامله موفقی برای این کارگزار ثبت نشده است.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Statistics */}

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#fafaf8] p-4">
                      <p className="text-xs font-bold text-neutral-400">
                        کل عرضه‌ها
                      </p>

                      <p className="mt-2 text-xl font-black">
                        {broker.countOfAllBrokerage.toLocaleString("fa-IR")}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#fafaf8] p-4">
                      <p className="text-xs font-bold text-neutral-400">
                        عرضه‌های موفق
                      </p>

                      <p className="mt-2 text-xl font-black">
                        {broker.countOfSuccessBrokerage.toLocaleString("fa-IR")}
                      </p>
                    </div>
                  </div>

                  {/* Selection hint */}

                  <div
                    className={`mt-6 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition ${
                      isSelected ? "text-[#854d0e]" : "text-neutral-400"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        این کارگزار انتخاب شده است
                      </>
                    ) : (
                      "برای انتخاب، روی این کارت کلیک کنید"
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom confirmation bar */}

      {selectedBroker && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 p-4 shadow-2xl backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-neutral-500">
                کارگزار انتخاب‌شده
              </p>

              <p className="mt-1 font-black">
                {selectedBroker.name} {selectedBroker.lastName}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={sendingRequest}
                onClick={() => setSelectedBroker(null)}
                className="flex items-center gap-2 rounded-xl border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                <Pencil className="h-4 w-4" />
                تغییر انتخاب
              </button>

              <button
                type="button"
                disabled={sendingRequest}
                onClick={handleSendRequest}
                className="flex items-center gap-2 rounded-xl bg-[#facc15] px-6 py-3 text-sm font-black text-black transition hover:bg-[#eab308] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />

                {sendingRequest ? "در حال ارسال..." : "تأیید و ارسال درخواست"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
