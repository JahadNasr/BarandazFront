import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Coins,
  Gavel,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Search,
  Sprout,
  Store,
  UserPlus,
  Timer,
} from "lucide-react";
import { getBoardOfferings, type BoardOffering } from "../../api/boardApi";

/* ------------------------------------------------------------------
 * قالب‌بندی اعداد فارسی
 * ------------------------------------------------------------------ */

const formatNumber = (value: number) => {
  return new Intl.NumberFormat("fa-IR").format(value);
};

const formatPrice = (value: number) => {
  return new Intl.NumberFormat("fa-IR").format(value);
};

const toFaDigits = (value: string) => {
  return value.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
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
 * کد نمایشی عرضه: TH-{شناسه}
 * (فرمت مصوب طرح: کد عرضه TH-… و کد پیگیری TH-…-TRK-…)
 */
const offeringCode = (id: string) => `TH-${id}`;

/* ------------------------------------------------------------------
 * وضعیت‌ها مطابق enum OfferingStatus بک‌اند
 * (Available=3 روی تابلو، PartiallyReserved=4 بخشی رزرو شده)
 * ------------------------------------------------------------------ */

const isActiveStatus = (status: number) => {
  return status === 3;
};

/* عرضه قابل معامله = فعال یا بخشی رزرو شده (هر دو روی تابلوی بک‌اند هستند) */
const isTradable = (status: number) => {
  return status === 3 || status === 4;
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

/* ------------------------------------------------------------------
 * شمارش معکوس حراج
 * مطابق طرح مصوب: بیشتر از ۲۴ ساعت → «X روز»؛ کمتر → HH:MM:SS فارسی
 * ------------------------------------------------------------------ */

const formatCountdown = (
  endTime: string | null | undefined,
  nowMs: number,
): { text: string; warn: boolean } | null => {
  if (!endTime) return null;

  const ms = new Date(endTime).getTime() - nowMs;
  if (Number.isNaN(ms)) return null;

  if (ms <= 0) {
    return { text: "پایان یافته", warn: false };
  }

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days >= 1) {
    return { text: `${formatNumber(days)} روز`, warn: false };
  }

  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    text: toFaDigits(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`),
    warn: totalSeconds < 3600,
  };
};

/* ------------------------------------------------------------------
 * فیلتر وضعیت‌ها (مطابق طرح: همه / فعال / بخشی رزرو شده / فروخته شده)
 * ------------------------------------------------------------------ */

type StatusFilter = "all" | "active" | "partial" | "sold";

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "همه" },
  { key: "active", label: "فعال" },
  { key: "partial", label: "بخشی رزرو شده" },
  { key: "sold", label: "فروخته شده" },
];

const matchFilter = (offer: BoardOffering, filter: StatusFilter) => {
  switch (filter) {
    case "all":
      return true;
    case "active":
      return offer.status === 3;
    case "partial":
      return offer.status === 4;
    case "sold":
      return offer.status === 6;
  }
};

export default function Market() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState<BoardOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  /*
   * وضعیت لاگین کاربر:
   * - اگر توکن موجود باشد، مسیر داشبورد متناسب با نقش و دکمه خروج نمایش داده می‌شود
   * - نقش از localStorage خوانده می‌شود (بعد از ثبت‌نام هم بروز می‌شود)
   */
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("accessToken")),
  );

  const userRole = localStorage.getItem("userRole") ?? "";
  const dashboardPath =
    userRole.toLowerCase() === "broker"
      ? "/broker"
      : userRole.toLowerCase() === "customer"
        ? "/seller/dashboard"
        : userRole.toLowerCase() === "notset" || userRole === ""
          ? "/market"
          : "/market";

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("accessToken")));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    setIsLoggedIn(false);
    navigate("/login", { replace: true });
  };

  /* تیک هر ثانیه برای شمارش معکوس زنده */
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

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
   * فیلتر + جستجو
   * ==========================================
   */

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return offers.filter((offer) => {
      if (!matchFilter(offer, statusFilter)) return false;
      if (!query) return true;

      return (
        (offer.productName ?? "").toLowerCase().includes(query) ||
        (offer.supplierName ?? "").toLowerCase().includes(query) ||
        String(offer.id ?? "").includes(query)
      );
    });
  }, [offers, statusFilter, searchQuery]);

  const activeOffers = useMemo(() => {
    return offers.filter((offer) => isActiveStatus(offer.status));
  }, [offers]);

  const totalQuantity = useMemo(() => {
    return activeOffers.reduce(
      (sum, offer) => sum + Number(offer.totalWeight || 0),
      0,
    );
  }, [activeOffers]);

  const totalMarketValue = useMemo(() => {
    return activeOffers.reduce(
      (sum, offer) =>
        sum + Number(offer.totalWeight || 0) * Number(offer.basePrice || 0),
      0,
    );
  }, [activeOffers]);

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

  const renderCountdown = (offer: BoardOffering) => {
    const cd = formatCountdown(offer.auctionEndTime, nowMs);

    if (!cd) {
      return <span style={{ color: "var(--ink3)", fontSize: 11 }}>—</span>;
    }

    return (
      <span className={`cd ${cd.warn ? "warn" : ""}`}>
        <Timer className="ic" />
        {cd.text}
      </span>
    );
  };

  /* بازه مجاز معامله: ±۱۰٪ قیمت پایه (قاعده مصوب تالار) */
  const priceBand = (basePrice: number) => ({
    min: basePrice * 0.9,
    max: basePrice * 1.1,
  });

  return (
    <div dir="rtl" style={{ fontFamily: "var(--font-fa)" }}>
      {/* ==========================================
          ANNOUNCE — نوار اعلان بالای سایت (مطابق طرح)
      ========================================== */}

      <div className="announce">
        عرضه‌های فعال تا پایان <b>زمان حراج</b> قابل معامله‌اند و قیمت معامله در
        بازه <b>±۱۰٪ قیمت پایه</b> قرار دارد.
      </div>

      {/* ==========================================
          HEADER — با جستجو (مطابق طرح)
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

          <div className="search">
            <input
              type="text"
              placeholder="جستجوی محصول، عرضه‌کننده یا کد عرضه..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="جستجو در تابلوی بازار"
            />

            <button type="button" aria-label="جستجو">
              <Search className="ic" />
            </button>
          </div>

          <nav className="hnav">
            <span className="hnav-item active" style={{ cursor: "default" }}>
              <Store />
              <span>تابلوی بازار</span>
            </span>

            {/* وضعیت لاگین — اگر توکن موجود است داشبورد و خروج، وگرنه ورود */}
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(dashboardPath)}
                  className="hnav-item"
                  title="رفتن به داشبورد شما"
                >
                  <LayoutDashboard />
                  <span>داشبورد من</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hnav-item"
                  title="خروج از حساب"
                >
                  <LogOut />
                  <span>خروج</span>
                </button>
              </>
            ) : (
              <Link to="/login" title="ورود">
                <span className="hnav-item">
                  <LogIn />
                  <span>ورود</span>
                </span>
              </Link>
            )}

            {!isLoggedIn && (
              <button
                type="button"
                onClick={() => navigate("/broker/register")}
                className="hnav-item"
              >
                <UserPlus />
                <span>ثبت‌نام کارگزار</span>
              </button>
            )}

            {!isLoggedIn && (
              <button
                type="button"
                onClick={() => navigate("/customer/register")}
                className="btn btn-primary"
                style={{ marginInlineStart: 8 }}
              >
                ورود به بازار به‌عنوان مشتری
              </button>
            )}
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

            <span className="dot-sep"></span>

            <span className="ticker">
              واحد پول:
              <b>تومان</b>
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
              عرضه‌های ثبت‌شده را بررسی کنید، قیمت‌ها را مقایسه کنید و با ورود به
              صفحه هر عرضه، معامله را در دو گام ساده نهایی کنید.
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
                <small>تومان</small>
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
                قیمت، حجم، بازه معامله و زمان حراج محصولات عرضه‌شده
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
              FILTERS — چیپ‌های وضعیت (مطابق طرح)
          ========================================== */}

          <div
            className="filters"
            style={{ borderBottom: "1px solid var(--line-2)" }}
          >
            <span className="fgroup">
              <span className="lbl">وضعیت:</span>
            </span>

            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`fsel ${statusFilter === filter.key ? "active" : ""}`}
                onClick={() => setStatusFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}

            <span className="f-count">
              <b className="num">{formatNumber(filteredOffers.length)}</b> مورد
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
          ) : filteredOffers.length === 0 ? (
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
                {offers.length === 0
                  ? "هنوز عرضه‌ای ثبت نشده است"
                  : "موردی مطابق فیلتر/جستجو پیدا نشد"}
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
                <table className="tbl" style={{ minWidth: 1080 }}>
                  <thead>
                    <tr>
                      <th>کد عرضه</th>
                      <th>محصول</th>
                      <th>حجم عرضه</th>
                      <th>قیمت پایه</th>
                      <th>بازه مجاز معامله</th>
                      <th>زمان حراج</th>
                      <th>عرضه‌کننده</th>
                      <th>تاریخ</th>
                      <th>وضعیت</th>
                      <th>عملکرد</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOffers.map((offer) => {
                      const band = priceBand(Number(offer.basePrice));

                      return (
                        <tr key={offer.id}>
                          {/* کد عرضه TH-… */}

                          <td className="oid">
                            {offeringCode(offer.id)}
                            <small>کد عرضه</small>
                          </td>

                          {/* محصول */}

                          <td className="prod">
                            <div className="flex items-center gap-3">
                              <span className="stat-ico i-orange" style={{ width: 38, height: 38 }}>
                                <b style={{ fontSize: 14 }}>{offer.productName?.slice(0, 1)}</b>
                              </span>

                              <b>{offer.productName}</b>
                            </div>
                          </td>

                          {/* حجم */}

                          <td className="qty whitespace-nowrap">
                            <b className="num">
                              {formatNumber(Number(offer.totalWeight))} {offer.unit}
                            </b>
                            <div className="sub num">
                              موجودی: {formatNumber(Number(offer.availableWeight ?? offer.totalWeight))}
                            </div>
                          </td>

                          {/* قیمت پایه — تومان */}

                          <td className="price whitespace-nowrap">
                            <b className="num">{formatPrice(Number(offer.basePrice))}</b>
                            <div className="sub">تومان</div>
                          </td>

                          {/* بازه مجاز ±۱۰٪ */}

                          <td className="whitespace-nowrap">
                            <div style={{ fontSize: 12, color: "var(--ink)" }}>
                              <span className="num">{formatPrice(band.min)}</span>
                              <span style={{ color: "var(--ink3)" }}> ~ </span>
                              <span className="num">{formatPrice(band.max)}</span>
                            </div>
                            <div style={{ fontSize: 10, color: "var(--ink3)" }}>تومان (±۱۰٪)</div>
                          </td>

                          {/* شمارش معکوس حراج */}

                          <td className="whitespace-nowrap">{renderCountdown(offer)}</td>

                          {/* عرضه‌کننده */}

                          <td className="whitespace-nowrap">{offer.supplierName}</td>

                          {/* تاریخ */}

                          <td className="whitespace-nowrap" style={{ color: "var(--ink2)", fontSize: 12 }}>
                            {formatDate(offer.creationDate)}
                          </td>

                          {/* وضعیت — بخشی رزرو شده باید چیپ کهربایی بگیرد نه خاکستری */}

                          <td>
                            {isTradable(offer.status) ? (
                              <span className={`status-tag ${offer.status === 3 ? "st-open" : "st-fill"}`}>
                                <i />
                                {offer.status === 3 ? "فعال" : "در حال معامله — بخشی رزرو شده"}
                              </span>
                            ) : (
                              <span className="status-tag st-done">
                                <i />
                                {getStatusText(offer.status)}
                              </span>
                            )}
                          </td>

                          {/* عملکرد — لینک به صفحه جزئیات */}

                          <td className="act">
                            <Link
                              to={`/offering/${offer.id}`}
                              className="btn btn-primary"
                            >
                              مشاهده و معامله
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ==========================================
                  MOBILE
              ========================================== */}

              <div className="md:hidden">
                {filteredOffers.map((offer) => {
                  const band = priceBand(Number(offer.basePrice));

                  return (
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

                            <p className="mt-1 num" style={{ fontSize: 11, color: "var(--ink3)", direction: "ltr", textAlign: "right" }}>
                              {offeringCode(offer.id)}
                            </p>
                          </div>
                        </div>

                        {isTradable(offer.status) ? (
                          <span className={`status-tag ${offer.status === 3 ? "st-open" : "st-fill"}`}>
                            <i />
                            {offer.status === 3 ? "فعال" : "بخشی رزرو شده"}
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
                          <b className="num">{formatPrice(Number(offer.basePrice))} تومان</b>
                        </div>

                        <div className="kv">
                          بازه مجاز
                          <b className="num">
                            {formatPrice(band.min)} ~ {formatPrice(band.max)}
                          </b>
                        </div>

                        <div className="kv">
                          زمان حراج
                          <b>{renderCountdown(offer)}</b>
                        </div>

                        <div className="kv">
                          تاریخ
                          <b>{formatDate(offer.creationDate)}</b>
                        </div>
                      </div>

                      <Link
                        to={`/offering/${offer.id}`}
                        className="btn btn-primary"
                        style={{ marginTop: 12, width: "100%", justifyContent: "center" }}
                      >
                        مشاهده و معامله
                      </Link>
                    </div>
                  );
                })}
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

          <span className="grow" />

          <span>قواعد معامله: بازه ±۱۰٪ قیمت پایه | واحد پول: تومان</span>
        </div>
      </footer>
    </div>
  );
}
