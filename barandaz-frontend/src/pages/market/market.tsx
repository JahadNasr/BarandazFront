import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBoardOfferings, type BoardOffering } from "../../api/boardApi";

const formatNumber = (value: number) => {
  return new Intl.NumberFormat("fa-IR").format(value);
};

const formatPrice = (value: number) => {
  return new Intl.NumberFormat("fa-IR").format(value);
};

const formatDate = (date: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(date));
  } catch {
    return date;
  }
};

/*
 * وضعیت OfferingStatus
 *
 * فعلاً فرض شده:
 * 1 = Active
 *
 * اگر enum بک‌اندت مقدار دیگری برای Active دارد،
 * فقط همین تابع را تغییر بده.
 */
const isActiveStatus = (status: number) => {
  return status === 3;
};

const getStatusText = (status: number) => {
  switch (status) {
    case 0:
      return "پیش‌نویس";

    case 1:
      return "در انتظار تأیید";

    case 2:
      return "آماده تابلو";

    case 3:
      return "فعال";

    case 4:
      return "بخشی رزرو شده";

    case 5:
      return "کاملاً رزرو شده";

    case 6:
      return "فروخته شده";

    case 7:
      return "تجمیع شده";

    case 8:
      return "منقضی شده";

    case 9:
      return "لغو شده";

    case 10:
      return "درخواست اصلاح";

    case 11:
      return "تأیید شده توسط کارگزار";

    case 12:
      return "رد شده توسط کارگزار";

    case 13:
      return "در انتظار تأیید کارگزار";

    default:
      return "نامشخص";
  }
};
export default function Market() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState<BoardOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * ==========================================
   * دریافت اطلاعات تابلو
   * ==========================================
   */

  useEffect(() => {
    let mounted = true;

    const loadBoard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBoardOfferings();

        if (mounted) {
          setOffers(data);
        }
      } catch (err) {
        console.error("Loading market board failed:", err);

        if (mounted) {
          setError("دریافت اطلاعات تابلوی معاملات با خطا مواجه شد.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadBoard();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * ==========================================
   * عرضه‌های فعال
   * ==========================================
   */

  const activeOffers = useMemo(() => {
    return offers.filter((offer) => isActiveStatus(offer.status));
  }, [offers]);

  /*
   * ==========================================
   * مجموع حجم عرضه‌های فعال
   * ==========================================
   */

  const totalQuantity = useMemo(() => {
    return activeOffers.reduce(
      (sum, offer) => sum + Number(offer.totalWeight || 0),
      0,
    );
  }, [activeOffers]);

  /*
   * ==========================================
   * ارزش تقریبی عرضه‌های فعال
   * ==========================================
   *
   * totalWeight × basePrice
   *
   * فقط برای نمایش آماری در فرانت است.
   */

  const totalMarketValue = useMemo(() => {
    return activeOffers.reduce(
      (sum, offer) =>
        sum + Number(offer.totalWeight || 0) * Number(offer.basePrice || 0),
      0,
    );
  }, [activeOffers]);

  /*
   * واحد حجم
   *
   * چون ممکن است عرضه‌ها واحدهای متفاوتی داشته باشند،
   * در کارت آماری فقط وقتی همه یک واحد داشته باشند
   * واحد را نمایش می‌دهیم.
   */

  const volumeUnit = useMemo(() => {
    if (activeOffers.length === 0) {
      return "";
    }

    const units = new Set(
      activeOffers.map((offer) => offer.unit).filter(Boolean),
    );

    if (units.size === 1) {
      return activeOffers[0].unit;
    }

    return "";
  }, [activeOffers]);

  /*
   * ==========================================
   * Retry
   * ==========================================
   */

  const retryLoad = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getBoardOfferings();

      setOffers(data);
    } catch (err) {
      console.error("Loading market board failed:", err);

      setError("دریافت اطلاعات تابلوی معاملات با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* ==========================================
          HEADER
      ========================================== */}

      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#171717] text-white shadow-lg">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo / Title */}

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#facc15] text-xl font-black text-black">
              ب
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">برانداز</h1>

              <p className="mt-0.5 text-[11px] text-white/50">
                بازار معاملات محصولات کشاورزی
              </p>
            </div>
          </div>

          {/* Header actions */}

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 sm:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#facc15]" />

              <span className="text-xs text-white/80">بازار در جریان است</span>
            </div>

            {/* Notification */}

            <button
              type="button"
              title="اعلان‌ها"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/80 transition hover:bg-white/10"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9a6 6 0 10-12 0v.75a8.967 8.967 0 01-2.31 6.022 23.848 23.848 0 005.454 1.31m5.713 0a24.255 24.255 0 01-5.713 0m5.713 0a3 3 0 11-5.713 0"
                />
              </svg>
            </button>

            {/* User */}

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5 pl-3 transition hover:bg-white/10"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#facc15] font-bold text-black">
                ک
              </div>

              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold">کاربر</p>

                <p className="mt-0.5 text-[10px] text-white/50">حساب کاربری</p>
              </div>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        {/* ==========================================
            ERROR
        ========================================== */}

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-extrabold text-red-700">
                خطا در دریافت اطلاعات
              </p>

              <p className="mt-1 text-xs text-red-600">{error}</p>
            </div>

            <button
              type="button"
              onClick={retryLoad}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* ==========================================
            MARKET INTRO
        ========================================== */}

        <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#202020] p-6 text-white sm:p-8">
          {/* Decorative circles */}

          <div className="pointer-events-none absolute -left-10 -top-16 h-64 w-64 rounded-full border-[35px] border-[#facc15]/10" />

          <div className="pointer-events-none absolute -left-2 -top-8 h-44 w-44 rounded-full border border-[#facc15]/15" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            {/* Text */}

            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#facc15]/25 bg-[#facc15]/10 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#facc15]" />

                <span className="text-xs font-medium text-[#facc15]">
                  تابلوی معاملات کشاورزی
                </span>
              </div>

              <h2 className="text-2xl font-black leading-relaxed sm:text-3xl">
                بازار عرضه محصولات
                <span className="text-[#facc15]"> کشاورزی</span>
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-7 text-white/60">
                عرضه‌های ثبت‌شده را بررسی کنید، قیمت‌ها را مقایسه کنید و برای
                ورود به معاملات بازار اقدام کنید.
              </p>
            </div>

            {/* Buttons */}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/customer/register")}
                className="rounded-xl bg-[#facc15] px-5 py-3 text-sm font-extrabold text-black transition hover:bg-[#eab308] active:scale-[0.98]"
              >
                ورود به بازار به‌عنوان مشتری
              </button>

              <button
                type="button"
                onClick={() => navigate("/broker/register")}
                className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                ثبت‌نام کارگزار
              </button>
            </div>
          </div>
        </section>

        {/* ==========================================
            STATISTICS
        ========================================== */}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Active offers */}

          <div className="rounded-2xl border border-[#e5e5e0] bg-white p-5 shadow-sm transition hover:border-[#facc15]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-[#737373]">
                  عرضه‌های فعال
                </p>

                <p className="mt-3 text-3xl font-black tracking-tight">
                  {loading ? "—" : formatNumber(activeOffers.length)}
                </p>

                <p className="mt-2 text-xs text-[#737373]">
                  عرضه آماده بررسی در بازار
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fef3c7] text-[#a16207]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 21V11M12 15C5 15 4 8 4 5C11 5 14 9 12 15ZM12 12C12 6 17 3 21 3C21 10 17 13 12 12Z"
                  />
                </svg>
              </div>
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-[#f5f5f0]">
              <div className="h-full w-3/4 rounded-full bg-[#facc15]" />
            </div>
          </div>

          {/* Total volume */}

          <div className="rounded-2xl border border-[#e5e5e0] bg-white p-5 shadow-sm transition hover:border-[#facc15]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-[#737373]">
                  مجموع حجم عرضه
                </p>

                <div className="mt-3 flex items-baseline gap-2">
                  <p className="text-3xl font-black tracking-tight">
                    {loading ? "—" : formatNumber(totalQuantity)}
                  </p>

                  <span className="text-sm font-semibold text-[#737373]">
                    {volumeUnit}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#737373]">
                  مجموع حجم عرضه‌های فعال
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fef3c7] text-[#a16207]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-[#f5f5f0]">
              <div className="h-full w-2/3 rounded-full bg-[#facc15]" />
            </div>
          </div>

          {/* Market value */}

          <div className="relative overflow-hidden rounded-2xl bg-[#facc15] p-5 shadow-sm transition hover:bg-[#f5c211] sm:col-span-2 lg:col-span-1">
            <div className="pointer-events-none absolute -left-5 -top-7 h-28 w-28 rounded-full border-[16px] border-black/5" />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-black/70">
                  ارزش عرضه‌های فعال
                </p>

                <p className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                  {loading ? "—" : formatPrice(totalMarketValue)}
                </p>

                <p className="mt-2 text-xs font-medium text-black/60">
                  ریال · حجم × قیمت پایه
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-[#facc15]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 2v20m5-16H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"
                  />
                </svg>
              </div>
            </div>

            <div className="relative mt-5 h-1 overflow-hidden rounded-full bg-black/10">
              <div className="h-full w-4/5 rounded-full bg-black" />
            </div>
          </div>
        </section>

        {/* ==========================================
            BOARD
        ========================================== */}

        <section className="overflow-hidden rounded-2xl border border-[#e5e5e0] bg-white shadow-sm">
          {/* Board header */}

          <div className="flex flex-col justify-between gap-4 border-b border-[#eeeeea] px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-5 w-1 rounded-full bg-[#facc15]" />

                <h3 className="text-base font-extrabold">تابلوی عرضه‌ها</h3>
              </div>

              <p className="mt-2 text-xs text-[#737373]">
                قیمت، حجم و وضعیت محصولات عرضه‌شده در بازار
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-lg bg-[#f5f5f2] px-3 py-2 sm:self-auto">
              <span className="h-2 w-2 rounded-full bg-[#a3a3a3]" />

              <span className="text-xs text-[#525252]">
                {loading
                  ? "در حال دریافت..."
                  : `${formatNumber(offers.length)} عرضه ثبت‌شده`}
              </span>
            </div>
          </div>

          {/* ==========================================
              LOADING
          ========================================== */}

          {loading ? (
            <div className="p-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#e5e5e0] border-t-[#facc15]" />

              <p className="mt-4 text-sm font-bold text-[#737373]">
                در حال دریافت اطلاعات بازار...
              </p>

              <p className="mt-2 text-xs text-[#a3a3a3]">لطفاً کمی صبر کنید</p>
            </div>
          ) : offers.length === 0 ? (
            /* ==========================================
                EMPTY
            ========================================== */

            <div className="p-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f5f2]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-8 w-8 text-[#a3a3a3]"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>

              <h3 className="mt-5 font-black">هنوز عرضه‌ای ثبت نشده است</h3>

              <p className="mt-2 text-sm text-[#737373]">
                در حال حاضر اطلاعاتی برای نمایش در تابلوی بازار وجود ندارد.
              </p>
            </div>
          ) : (
            <>
              {/* ==========================================
                  DESKTOP TABLE
              ========================================== */}

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-right">
                  <thead className="bg-[#f5f5f2] text-xs text-[#737373]">
                    <tr>
                      <th className="px-5 py-4 font-semibold">محصول</th>

                      <th className="px-5 py-4 font-semibold">حجم عرضه</th>

                      <th className="px-5 py-4 font-semibold">قیمت پایه</th>

                      <th className="px-5 py-4 font-semibold">عرضه‌کننده</th>

                      <th className="px-5 py-4 font-semibold">تاریخ</th>

                      <th className="px-5 py-4 font-semibold">وضعیت</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#eeeeea]">
                    {offers.map((offer) => (
                      <tr
                        key={offer.id}
                        className="transition hover:bg-[#fffcf0]"
                      >
                        {/* Product */}

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fef3c7] text-sm font-black text-[#92400e]">
                              {offer.productName?.slice(0, 1)}
                            </div>

                            <span className="text-sm font-bold">
                              {offer.productName}
                            </span>
                          </div>
                        </td>

                        {/* Weight */}

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-[#525252]">
                          {formatNumber(Number(offer.totalWeight))} {offer.unit}
                        </td>

                        {/* Base price */}

                        <td className="whitespace-nowrap px-5 py-5">
                          <p className="text-sm font-extrabold tabular-nums">
                            {formatPrice(Number(offer.basePrice))}
                          </p>

                          <p className="mt-1 text-[10px] text-[#a3a3a3]">
                            ریال
                          </p>
                        </td>

                        {/* Supplier */}

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-[#525252]">
                          {offer.supplierName}
                        </td>

                        {/* Creation date */}

                        <td className="whitespace-nowrap px-5 py-5 text-xs text-[#737373]">
                          {formatDate(offer.creationDate)}
                        </td>

                        {/* Status */}

                        <td className="px-5 py-5">
                          {isActiveStatus(offer.status) ? (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#d9f99d] bg-[#f7fee7] px-3 py-1.5 text-xs font-bold text-[#3f6212]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#65a30d]" />
                              فعال
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[#f5f5f5] px-3 py-1.5 text-xs font-medium text-[#737373]">
                              {getStatusText(offer.status)}
                            </span>
                          )}
                        </td>

                        {/* Details */}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ==========================================
                  MOBILE
              ========================================== */}

              <div className="divide-y divide-[#eeeeea] md:hidden">
                {offers.map((offer) => (
                  <div key={offer.id} className="p-4">
                    {/* Top */}

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] font-black text-[#92400e]">
                          {offer.productName?.slice(0, 1)}
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold">
                            {offer.productName}
                          </h4>

                          <p className="mt-1 text-[11px] text-[#737373]">
                            {offer.supplierName}
                          </p>
                        </div>
                      </div>

                      {isActiveStatus(offer.status) ? (
                        <span className="shrink-0 rounded-full bg-[#f7fee7] px-2.5 py-1 text-[10px] font-bold text-[#3f6212]">
                          فعال
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-[#f5f5f5] px-2.5 py-1 text-[10px] text-[#737373]">
                          {getStatusText(offer.status)}
                        </span>
                      )}
                    </div>

                    {/* Data */}

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#f8f8f5] p-3">
                      <div>
                        <p className="text-[10px] text-[#737373]">حجم عرضه</p>

                        <p className="mt-1 text-sm font-bold">
                          {formatNumber(Number(offer.totalWeight))} {offer.unit}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#737373]">قیمت پایه</p>

                        <p className="mt-1 text-sm font-extrabold">
                          {formatPrice(Number(offer.basePrice))}
                        </p>

                        <p className="mt-1 text-[10px] text-[#737373]">ریال</p>
                      </div>
                    </div>

                    {/* Bottom */}

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#737373]">
                        {formatDate(offer.creationDate)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <footer className="py-6 text-center text-[11px] text-[#a3a3a3]">
          برانداز · بازار معاملات محصولات کشاورزی
        </footer>
      </main>
    </div>
  );
}
