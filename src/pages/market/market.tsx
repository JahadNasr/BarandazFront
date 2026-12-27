import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Coins,
  Gavel,
  LogIn,
  Package,
  Sprout,
  Store,
  UserPlus,
} from "lucide-react";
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
    <div dir="rtl" style={{ fontFamily: "var(--font-fa)" }}>
      {/* ==========================================
          HEADER
      ========================================== */}

      <header className="site-header">
        <div className="hd-in">
          <Link className="brand" to="/market">
            <span className="brand-mark">
              <Gavel />
            </span>

            <span className="brand-txt">
              <b>برانداز</b>
              <small>بازار معاملات محصولات کشاورزی</small>
            </span>
          </Link>

          <nav className="hnav">
            <span className="hnav-item active" style={{ cursor: "default" }}>
              <Store />
              <span>تابلوی بازار</span>
            </span>

            <Link to="/login" title="ورود">
              <span className="hnav-item">
                <LogIn />
                <span>ورود</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => navigate("/broker/register")}
              className="hnav-item"
            >
              <UserPlus />
              <span>ثبت‌نام کارگزار</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/customer/register")}
              className="btn btn-primary"
              style={{ marginInlineStart: 8 }}
            >
              ورود به بازار به‌عنوان مشتری
            </button>
          </nav>
        </div>

        <div className="subnav">
          <div className="subnav-in">
            <span className="ticker">
              <span
                className="inline-block h-2 w-2 animate-pulse rounded-full"
                style={{ background: "var(--green)" }}
              />
              بازار در جریان است
            </span>

            <span className="dot-sep"></span>

            <span className="ticker">
              تعداد عرضه‌های فعال:
              <b className="num">{loading ? "—" : formatNumber(activeOffers.length)}</b>
            </span>
          </div>
        </div>
      </header>

      <main className="page">
        {/* ==========================================
            ERROR
        ========================================== */}

        {error && (
          <div
            className="m-warn"
            style={{
              background: "var(--red-soft)",
              color: "var(--red)",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <div>
              <b style={{ display: "block", fontSize: 13 }}>
                خطا در دریافت اطلاعات
              </b>
              <span>{error}</span>
            </div>

            <button type="button" onClick={retryLoad} className="btn btn-primary">
              تلاش مجدد
            </button>
          </div>
        )}

        {/* ==========================================
            MARKET INTRO
        ========================================== */}

        <section className="idx-hero">
          <span className="brand-mark">
            <Gavel />
          </span>

          <div style={{ flex: 1 }}>
            <h1>
              بازار عرضه محصولات <span style={{ color: "var(--orange)" }}>کشاورزی</span>
            </h1>

            <p>
              عرضه‌های ثبت‌شده را بررسی کنید، قیمت‌ها را مقایسه کنید و برای
              ورود به معاملات بازار اقدام کنید.
            </p>
          </div>

          <span className="rnd">تابلوی معاملات کشاورزی</span>
        </section>

        {/* ==========================================
            STATISTICS
        ========================================== */}

        <section className="stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
          <div className="stat">
            <span className="stat-ico i-orange">
              <Sprout className="ic" />
            </span>

            <div>
              <div className="stat-lbl">عرضه‌های فعال</div>
              <div className="stat-val num">
                {loading ? "—" : formatNumber(activeOffers.length)}
              </div>
              <div className="stat-note">عرضه آماده بررسی در بازار</div>
            </div>
          </div>

          <div className="stat">
            <span className="stat-ico i-navy">
              <Package className="ic" />
            </span>

            <div>
              <div className="stat-lbl">مجموع حجم عرضه</div>
              <div className="stat-val num">
                {loading ? "—" : formatNumber(totalQuantity)}{" "}
                <small>{volumeUnit}</small>
              </div>
              <div className="stat-note">مجموع حجم عرضه‌های فعال</div>
            </div>
          </div>

          <div className="stat">
            <span className="stat-ico i-green">
              <Coins className="ic" />
            </span>

            <div>
              <div className="stat-lbl">ارزش عرضه‌های فعال</div>
              <div className="stat-val num">
                {loading ? "—" : formatPrice(totalMarketValue)}{" "}
                <small>ریال</small>
              </div>
              <div className="stat-note">حجم × قیمت پایه</div>
            </div>
          </div>
        </section>

        {/* ==========================================
            BOARD
        ========================================== */}

        <section className="panel">
          <div className="panel-head">
            <Store className="ic" />

            <div>
              <h2>تابلوی عرضه‌ها</h2>
              <p style={{ fontSize: 11.5, color: "var(--ink3)" }}>
                قیمت، حجم و وضعیت محصولات عرضه‌شده در بازار
              </p>
            </div>

            <span className="legend">
              <span className="lg">
                {loading
                  ? "در حال دریافت..."
                  : `${formatNumber(offers.length)} عرضه ثبت‌شده`}
              </span>
            </span>
          </div>

          {/* ==========================================
              LOADING
          ========================================== */}

          {loading ? (
            <div className="p-16 text-center">
              <div
                className="mx-auto h-9 w-9 animate-spin rounded-full border-2"
                style={{ borderColor: "var(--line)", borderTopColor: "var(--orange)" }}
              />

              <p className="mt-4 text-sm font-bold" style={{ color: "var(--ink2)" }}>
                در حال دریافت اطلاعات بازار...
              </p>

              <p className="mt-2 text-xs" style={{ color: "var(--ink3)" }}>
                لطفاً کمی صبر کنید
              </p>
            </div>
          ) : offers.length === 0 ? (
            /* ==========================================
                EMPTY
            ========================================== */

            <div className="p-16 text-center">
              <span
                className="stat-ico i-orange mx-auto"
                style={{ width: 64, height: 64, borderRadius: 18 }}
              >
                <Package className="ic-lg" />
              </span>

              <h3 className="mt-5 font-black" style={{ color: "var(--navy)" }}>
                هنوز عرضه‌ای ثبت نشده است
              </h3>

              <p className="mt-2 text-sm" style={{ color: "var(--ink2)" }}>
                در حال حاضر اطلاعاتی برای نمایش در تابلوی بازار وجود ندارد.
              </p>
            </div>
          ) : (
            <>
              {/* ==========================================
                  DESKTOP TABLE
              ========================================== */}

              <div className="tbl-wrap hidden md:block">
                <table className="tbl" style={{ minWidth: 760 }}>
                  <thead>
                    <tr>
                      <th>محصول</th>
                      <th>حجم عرضه</th>
                      <th>قیمت پایه</th>
                      <th>عرضه‌کننده</th>
                      <th>تاریخ</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>

                  <tbody>
                    {offers.map((offer) => (
                      <tr key={offer.id}>
                        {/* Product */}

                        <td className="prod">
                          <div className="flex items-center gap-3">
                            <span className="stat-ico i-orange" style={{ width: 38, height: 38 }}>
                              <b style={{ fontSize: 14 }}>{offer.productName?.slice(0, 1)}</b>
                            </span>

                            <b>{offer.productName}</b>
                          </div>
                        </td>

                        {/* Weight */}

                        <td className="qty whitespace-nowrap">
                          <b className="num">
                            {formatNumber(Number(offer.totalWeight))} {offer.unit}
                          </b>
                        </td>

                        {/* Base price */}

                        <td className="price whitespace-nowrap">
                          <b className="num">{formatPrice(Number(offer.basePrice))}</b>
                          <div className="sub">ریال</div>
                        </td>

                        {/* Supplier */}

                        <td className="whitespace-nowrap">{offer.supplierName}</td>

                        {/* Creation date */}

                        <td className="whitespace-nowrap" style={{ color: "var(--ink2)", fontSize: 12 }}>
                          {formatDate(offer.creationDate)}
                        </td>

                        {/* Status */}

                        <td>
                          {isActiveStatus(offer.status) ? (
                            <span className="status-tag st-open">
                              <i />
                              فعال
                            </span>
                          ) : (
                            <span className="status-tag st-done">
                              <i />
                              {getStatusText(offer.status)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ==========================================
                  MOBILE
              ========================================== */}

              <div className="md:hidden">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-4"
                    style={{ borderBottom: "1px dashed var(--line-2)" }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="stat-ico i-orange" style={{ width: 42, height: 42 }}>
                          <b>{offer.productName?.slice(0, 1)}</b>
                        </span>

                        <div>
                          <h4 className="text-sm font-extrabold" style={{ color: "var(--navy)" }}>
                            {offer.productName}
                          </h4>

                          <p className="mt-1 text-[11px]" style={{ color: "var(--ink3)" }}>
                            {offer.supplierName}
                          </p>
                        </div>
                      </div>

                      {isActiveStatus(offer.status) ? (
                        <span className="status-tag st-open">
                          <i />
                          فعال
                        </span>
                      ) : (
                        <span className="status-tag st-done">
                          <i />
                          {getStatusText(offer.status)}
                        </span>
                      )}
                    </div>

                    <div className="calc" style={{ marginTop: 12 }}>
                      <div className="kv">
                        حجم عرضه
                        <b className="num">
                          {formatNumber(Number(offer.totalWeight))} {offer.unit}
                        </b>
                      </div>

                      <div className="kv">
                        قیمت پایه
                        <b className="num">{formatPrice(Number(offer.basePrice))} ریال</b>
                      </div>

                      <div className="kv">
                        تاریخ
                        <b>{formatDate(offer.creationDate)}</b>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="footer-in">
          <span>
            <b>برانداز</b> — بازار معاملات محصولات کشاورزی
          </span>
        </div>
      </footer>
    </div>
  );
}
