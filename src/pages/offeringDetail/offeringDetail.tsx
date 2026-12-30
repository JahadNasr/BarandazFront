import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  Gavel,
  Info,
  MapPin,
  ShieldAlert,
  ShoppingBag,
  Store,
  Truck,
  User,
} from "lucide-react";
import { getOfferingById, type OfferingDetail } from "../../api/offeringApi";
import { getBrokers, type Broker } from "../../api/brokerApi";
import { createPurchaseRequest } from "../../api/purchaseApi";

/* ------------------------------------------------------------------
 * قالب‌بندی اعداد فارسی
 * ------------------------------------------------------------------ */

const formatNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

const formatPrice = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

const formatDate = (date?: string | null) => {
  if (!date) return "—";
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

const offeringCode = (id: number | string) => `TH-${id}`;

/* وضعیت‌ها مطابق enum بک‌اند */
const STATUS_TEXT: Record<string, string> = {
  Draft: "پیش‌نویس",
  PendingApproval: "در انتظار تأیید",
  ReadyForBoard: "آماده تابلو",
  Available: "فعال",
  PartiallyReserved: "در حال معامله — بخشی رزرو شده",
  FullyReserved: "کاملاً رزرو شده",
  Sold: "فروخته شده",
  Aggregated: "تجمیع شده",
  Expired: "منقضی شده",
  Canceled: "لغو شده",
  ModificationRquirement: "درخواست اصلاح",
  ApprovedByBroker: "تأیید شده توسط کارگزار",
  RejectedByBroker: "رد شده توسط کارگزار",
  PendingToBrokerApproval: "در انتظار تأیید کارگزار",
};

const getStatusText = (status: string) => STATUS_TEXT[status] ?? status;

const isTradable = (status: string) =>
  status === "Available" || status === "PartiallyReserved";

/* قواعد معامله مصوب تالار */
const PRICE_BAND_PERCENT = 10;
const PENALTY_PERCENT = 3;
const SETTLEMENT_DAYS = 10;

export default function OfferingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [offering, setOffering] = useState<OfferingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* پنل خرید دو مرحله‌ای (مطابق طرح مصوب) */
  const [quantity, setQuantity] = useState<string>("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [quantityError, setQuantityError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* کارگزار خریدار — برای ثبت درخواست خرید (مرحله دوم: تأیید توسط کارگزار) */
  const [brokers, setBrokers] = useState<Broker[]>([]);
  const [brokerId, setBrokerId] = useState<string>("");
  const [brokersLoading, setBrokersLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        if (!id) throw new Error("شناسه عرضه نامعتبر است.");

        const data = await getOfferingById(id);

        if (mounted) setOffering(data);
      } catch (err) {
        console.error("Loading offering failed:", err);

        if (mounted) {
          setError(
            err instanceof Error && err.message
              ? err.message
              : "دریافت جزئیات عرضه ناموفق بود.",
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [id]);

  /* بارگذاری لیست کارگزارها برای انتخاب کارگزار خریدار */
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setBrokersLoading(true);

        const data = await getBrokers();

        if (mounted) setBrokers(data);
      } catch (err) {
        console.error("Loading brokers failed:", err);
      } finally {
        if (mounted) setBrokersLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const qty = Number(quantity) || 0;
  const baseAmount = useMemo(
    () => qty * Number(offering?.basePrice ?? 0),
    [qty, offering],
  );

  const validateQuantity = (value: number) => {
    if (!offering) return "";

    if (value <= 0) return "مقدار معامله باید بزرگ‌تر از صفر باشد.";

    const min = Number(offering.minimumOrderWeight || 0);
    if (min > 0 && value < min) {
      return `حداقل مقدار معامله ${formatNumber(min)} ${offering.weightUnit} است.`;
    }

    const available = Number(offering.availableWeight || 0);
    if (value > available) {
      return `مقدار بیشتر از موجودی قابل معامله (${formatNumber(available)}) است.`;
    }

    return "";
  };

  const handleQuantityChange = (value: string) => {
    setQuantity(value);
    setQuantityError(validateQuantity(Number(value) || 0));
  };

  /*
   * ثبت واقعی درخواست خرید:
   * مرحله ۱ (اینجا): خریدار مقدار + کارگزار خود را انتخاب و درخواست را ثبت می‌کند
   * مرحله ۲ (کارگزار): کارگزار خریدار درخواست را تأیید می‌کند — تأیید او
   * به معنای قفل اعتبارش است و کد رهگیری صادر می‌شود.
   */
  const confirmPurchase = async () => {
    setSubmitError("");

    const userId = localStorage.getItem("userId");

    if (!userId) {
      setSubmitError("برای ثبت درخواست خرید ابتدا وارد حساب خود شوید.");
      return;
    }

    if (!brokerId) {
      setSubmitError("کارگزار خود را انتخاب کنید.");
      return;
    }

    if (!qty || quantityError) {
      setSubmitError("مقدار معامله را درست وارد کنید.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await createPurchaseRequest(id ?? "", {
        userId,
        brokerId,
        quantity: qty,
      });

      setTrackingCode(result?.trackingCode || offeringCode(id ?? ""));
      setShowConfirm(false);
      setDone(true);
    } catch (err) {
      console.error("Purchase request failed:", err);

      const message =
        err instanceof Error && err.message
          ? err.message
          : "ثبت درخواست خرید با خطا مواجه شد. دوباره تلاش کنید.";

      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickChips = useMemo(() => {
    if (!offering) return [];

    const available = Number(offering.availableWeight || 0);
    const min = Number(offering.minimumOrderWeight || 0);

    return [
      { label: "حداقل", value: min },
      { label: "۲۵٪", value: Math.floor(available * 0.25) },
      { label: "۵۰٪", value: Math.floor(available * 0.5) },
      { label: "همه", value: available },
    ].filter((chip) => chip.value > 0);
  }, [offering]);

  /* ------------------------------------------------------------------
   * حالت بارگذاری / خطا
   * ------------------------------------------------------------------ */

  if (loading) {
    return (
      <div dir="rtl" style={{ fontFamily: "var(--font-fa)" }} className="page">
        <div className="panel" style={{ padding: 48, textAlign: "center" }}>
          <div
            className="mx-auto h-9 w-9 animate-spin rounded-full border-2"
            style={{ borderColor: "var(--line)", borderTopColor: "var(--orange)" }}
          />
          <p className="mt-4 text-sm font-bold" style={{ color: "var(--ink2)" }}>
            در حال دریافت شناسنامه عرضه...
          </p>
        </div>
      </div>
    );
  }

  if (error || !offering) {
    return (
      <div dir="rtl" style={{ fontFamily: "var(--font-fa)" }} className="page">
        <div className="panel" style={{ padding: 48, textAlign: "center" }}>
          <span
            className="stat-ico i-red"
            style={{ width: 64, height: 64, borderRadius: 18, margin: "0 auto" }}
          >
            <AlertTriangle className="ic-lg" />
          </span>
          <h2 className="mt-5 text-lg font-black" style={{ color: "var(--navy)" }}>
            دریافت جزئیات عرضه ناموفق بود
          </h2>
          <p className="mt-2 text-sm" style={{ color: "var(--ink2)" }}>
            {error || "این عرضه یافت نشد یا در دسترس نیست."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/market")}
            className="btn btn-primary"
            style={{ marginTop: 18 }}
          >
            بازگشت به تابلوی بازار
          </button>
        </div>
      </div>
    );
  }

  const tradable = isTradable(offering.status);
  const totalWeight = Number(offering.totalWeight || 0);
  const reservedWeight = Number(offering.reservedWeight || 0);
  const soldWeight = Number(offering.soldWeight || 0);
  const availableWeight = Number(offering.availableWeight || 0);
  const reservedPct = totalWeight > 0 ? (reservedWeight / totalWeight) * 100 : 0;
  const soldPct = totalWeight > 0 ? (soldWeight / totalWeight) * 100 : 0;
  const bandMin = Number(offering.basePrice) * (1 - PRICE_BAND_PERCENT / 100);
  const bandMax = Number(offering.basePrice) * (1 + PRICE_BAND_PERCENT / 100);

  return (
    <div dir="rtl" style={{ fontFamily: "var(--font-fa)" }}>
      <div className="announce">
        شناسنامه عرضه{" "}
        <b style={{ direction: "ltr", unicodeBidi: "embed" }}>
          {offeringCode(offering.id)}
        </b>{" "}
        — قیمت معامله در بازه <b>±۱۰٪</b> قیمت پایه و جریمه عدم تعهد <b>۳٪</b>
      </div>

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
            <Link to="/market">
              <span className="hnav-item active">
                <Store />
                <span>تابلوی بازار</span>
              </span>
            </Link>

            <Link to="/login">
              <span className="hnav-item">
                <User />
                <span>ورود</span>
              </span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="page">
        <nav className="crumbs">
          <Link to="/market">تابلوی بازار</Link>
          <span className="sep">/</span>
          <span>{offering.productType || "عرضه"}</span>
          <span className="sep">/</span>
          <span style={{ direction: "ltr" }}>{offeringCode(offering.id)}</span>
        </nav>

        {/* ==========================================
            سربرگ شناسنامه
        ========================================== */}

        <section className="detail-head">
          <div className="dh-main">
            <h1>
              {offering.productType || "عرضه کشاورزی"}
              <span
                className={`status-tag ${
                  tradable
                    ? offering.status === "Available"
                      ? "st-open"
                      : "st-fill"
                    : "st-done"
                }`}
              >
                <i />
                {getStatusText(offering.status)}
              </span>
            </h1>

            <div className="dh-sub">
              <span className="item">
                <BadgeCheck className="ic" />
                کد عرضه: <b style={{ direction: "ltr" }}>{offeringCode(offering.id)}</b>
              </span>

              <span className="item">
                <CalendarDays className="ic" />
                ثبت: <b>{formatDate(offering.createdAt)}</b>
              </span>

              {offering.expiryDate && (
                <span className="item">
                  <Clock className="ic" />
                  اعتبار تا: <b>{formatDate(offering.expiryDate)}</b>
                </span>
              )}

              <span className="item">
                <MapPin className="ic" />
                کانال: <b>{offering.supplyChannel || "—"}</b>
              </span>
            </div>
          </div>

          <div className="dh-cta">
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "var(--ink3)", marginBottom: 4 }}>
                قیمت پایه (هر {offering.weightUnit})
              </div>
              <div className="big-num num">
                {formatPrice(offering.basePrice)} <small>تومان</small>
              </div>
            </div>
          </div>
        </section>

        <div className="dl-layout">
          {/* ==========================================
              ستون اصلی
          ========================================== */}

          <div className="dl-main">
            {/* شناسنامه تولید */}

            <section className="panel">
              <div className="panel-head">
                <Info className="ic" />
                <h2>شناسنامه تولید</h2>
              </div>

              <div className="kv-grid">
                <div className="kvg">
                  <span className="k">کد عرضه</span>
                  <span className="v num" style={{ direction: "ltr" }}>
                    {offeringCode(offering.id)}
                  </span>
                </div>

                <div className="kvg">
                  <span className="k">محصول</span>
                  <span className="v">{offering.productType || "—"}</span>
                </div>

                <div className="kvg">
                  <span className="k">درجه کیفی</span>
                  <span className="v">{offering.qualityGrade || "—"}</span>
                </div>

                <div className="kvg">
                  <span className="k">حجم کل</span>
                  <span className="v num">
                    {formatNumber(totalWeight)} {offering.weightUnit}
                  </span>
                </div>

                <div className="kvg">
                  <span className="k">موجود قابل معامله</span>
                  <span className="v num" style={{ color: "var(--green)" }}>
                    {formatNumber(availableWeight)} {offering.weightUnit}
                  </span>
                </div>

                <div className="kvg">
                  <span className="k">حداقل مقدار معامله</span>
                  <span className="v num">
                    {formatNumber(Number(offering.minimumOrderWeight || 0))}{" "}
                    {offering.weightUnit}
                  </span>
                </div>

                <div className="kvg">
                  <span className="k">زمان تحویل</span>
                  <span className="v">
                    <Truck className="ic" />
                    <b>{formatNumber(offering.deliveryTimeInDays)} روز کاری</b>
                  </span>
                </div>

                {offering.transportType && (
                  <div className="kvg">
                    <span className="k">نحوه حمل</span>
                    <span className="v">{offering.transportType}</span>
                  </div>
                )}

                {offering.description && (
                  <div className="kvg">
                    <span className="k">توضیحات عرضه‌کننده</span>
                    <span className="v" style={{ maxWidth: 460, lineHeight: 2 }}>
                      {offering.description}
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* وضعیت حجم معامله */}

            <section className="panel">
              <div className="panel-head">
                <Coins className="ic" />
                <h2>وضعیت حجم معامله</h2>
              </div>

              <div className="card-b">
                <div className="pbar" style={{ marginTop: 0 }}>
                  <i style={{ width: `${soldPct}%` }} />
                </div>

                <div className="pbar warn" style={{ marginTop: 4 }}>
                  <i style={{ width: `${reservedPct}%` }} />
                </div>

                <div className="stats" style={{ marginTop: 14, marginBottom: 0 }}>
                  <div className="stat">
                    <div>
                      <div className="stat-lbl">فروخته شده</div>
                      <div className="stat-val num" style={{ fontSize: 14 }}>
                        {formatNumber(soldWeight)} <small>{offering.weightUnit}</small>
                      </div>
                    </div>
                  </div>

                  <div className="stat">
                    <div>
                      <div className="stat-lbl">رزرو شده</div>
                      <div className="stat-val num" style={{ fontSize: 14 }}>
                        {formatNumber(reservedWeight)} <small>{offering.weightUnit}</small>
                      </div>
                    </div>
                  </div>

                  <div className="stat">
                    <div>
                      <div className="stat-lbl">قابل معامله</div>
                      <div className="stat-val num" style={{ fontSize: 14, color: "var(--green)" }}>
                        {formatNumber(availableWeight)} <small>{offering.weightUnit}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* قواعد معامله */}

            <section className="panel">
              <div className="panel-head">
                <ShieldAlert className="ic" />
                <h2>قواعد معامله</h2>
              </div>

              <div className="card-b">
                <div className="rule">
                  <span className="rule-ico i-orange">
                    <Coins className="ic" />
                  </span>
                  <div>
                    <b>بازه مجاز قیمت (±۱۰٪)</b>
                    <p>
                      مبلغ نهایی معامله باید در بازه{" "}
                      <b className="num">
                        {formatPrice(bandMin)} تا {formatPrice(bandMax)}
                      </b>{" "}
                      تومان باشد.
                    </p>
                  </div>
                </div>

                <div className="rule">
                  <span className="rule-ico i-red">
                    <ShieldAlert className="ic" />
                  </span>
                  <div>
                    <b>جریمه عدم تعهد ({formatNumber(PENALTY_PERCENT)}٪)</b>
                    <p>
                      در صورت انصراف هر یک از طرفین پس از قطعی شدن معامله،{" "}
                      <b>{formatNumber(PENALTY_PERCENT)}٪ ارزش معامله</b> به‌عنوان جریمه به طرف مقابل تعلق می‌گیرد.
                    </p>
                  </div>
                </div>

                <div className="rule">
                  <span className="rule-ico i-blue">
                    <Clock className="ic" />
                  </span>
                  <div>
                    <b>دوره تسویه (۱۰ روز)</b>
                    <p>
                      تسویه مالی از طریق کیف پول تالار حداکثر تا <b>{formatNumber(SETTLEMENT_DAYS)} روز</b> پس از
                      قطعی شدن معامله انجام می‌شود.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ==========================================
              ستون کنار — پنل خرید دو مرحله‌ای
          ========================================== */}

          <aside className="dl-side">
            <div className="buybox">
              <div className="bb-head">
                <ShoppingBag className="ic" />
                <b>ثبت معامله</b>
                <span className="live">
                  <i />
                  {tradable ? "در حال معامله" : "غیرفعال"}
                </span>
              </div>

              <div className="bb-price">
                <span className="v num">{formatPrice(offering.basePrice)}</span>
                <span className="u">تومان / {offering.weightUnit}</span>
              </div>

              <div className="bb-body">
                {!tradable ? (
                  <div className="m-warn" style={{ marginBottom: 0 }}>
                    <AlertTriangle className="ic" />
                    <span>
                      این عرضه در وضعیت «{getStatusText(offering.status)}» است و در
                      حال حاضر قابل معامله نیست.
                    </span>
                  </div>
                ) : done ? (
                  /* گام دوم — پیام موفقیت + کد رهگیری */
                  <div className="success">
                    <span className="suc-ico">
                      <CheckCircle2 className="ic" />
                    </span>

                    <p className="suc-title">درخواست خرید شما ثبت شد</p>

                    <p className="suc-sub">
                      برای پیگیری معامله کد رهگیری زیر را نگه دارید:
                    </p>

                    <div className="track-code num">
                      <Gavel className="ic" />
                      {trackingCode}
                    </div>

                    <p className="m-steps-note">
                      درخواست شما برای کارگزار انتخابی ارسال شد. پس از
                      <b> تأیید کارگزار (قفل اعتبار) </b>
                      معامله نهایی و کد رهگیری فعال می‌شود. وضعیت را از بخش
                      «خریدهای من» در پنل کاربری دنبال کنید.
                    </p>
                  </div>
                ) : (
                  <>
                    <label className="auth-label" htmlFor="offQty">
                      مقدار معامله ({offering.weightUnit})
                    </label>

                    <div className="qty-input">
                      <div className="field">
                        <input
                          id="offQty"
                          type="number"
                          inputMode="decimal"
                          min={0}
                          value={quantity}
                          onChange={(event) => handleQuantityChange(event.target.value)}
                          placeholder={String(offering.minimumOrderWeight || "")}
                        />
                        <span className="unit">{offering.weightUnit}</span>
                      </div>
                    </div>

                    <div className="qchips">
                      {quickChips.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          className="qchip"
                          onClick={() => handleQuantityChange(String(chip.value))}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {quantityError && (
                      <p className="auth-error" style={{ marginTop: 10 }}>
                        <AlertTriangle className="ic" />
                        {quantityError}
                      </p>
                    )}

                    {/* انتخاب کارگزار خریدار — تأیید او به معنای قفل اعتبار است */}
                    <label
                      className="auth-label"
                      htmlFor="brokerSelect"
                      style={{ marginTop: 14, display: "block" }}
                    >
                      کارگزار شما
                    </label>

                    <div className="auth-field">
                      <select
                        id="brokerSelect"
                        value={brokerId}
                        onChange={(event) => {
                          setBrokerId(event.target.value);
                          if (submitError) setSubmitError("");
                        }}
                        style={{
                          border: "none",
                          outline: "none",
                          background: "transparent",
                          padding: "13px 14px",
                          fontSize: 14,
                          fontWeight: 700,
                          color: "var(--ink)",
                          width: "100%",
                          cursor: "pointer",
                          fontFamily: "inherit",
                        }}
                      >
                        <option value="" disabled>
                          {brokersLoading
                            ? "در حال دریافت کارگزارها..."
                            : "کارگزار خود را انتخاب کنید"}
                        </option>

                        {brokers.map((broker) => (
                          <option key={broker.id} value={broker.id}>
                            {broker.name} {broker.lastName} (
                            {broker.countOfSuccessBrokerage ?? 0} معامله موفق)
                          </option>
                        ))}
                      </select>
                    </div>

                    {submitError && (
                      <p className="auth-error" style={{ marginTop: 10 }}>
                        <AlertTriangle className="ic" />
                        {submitError}
                      </p>
                    )}

                    <div className="calc">
                      <div className="kv">
                        مبلغ پایه معامله
                        <b className="num">
                          {qty > 0 ? `${formatPrice(baseAmount)} تومان` : "—"}
                        </b>
                      </div>

                      <div className="kv">
                        بازه مجاز مبلغ نهایی
                        <b className="num">
                          {qty > 0
                            ? `${formatPrice(baseAmount * 0.9)} ~ ${formatPrice(baseAmount * 1.1)}`
                            : "—"}
                        </b>
                      </div>

                      <div className="kv calc-total">
                        حداکثر مبلغ نهایی
                        <b className="num">
                          {qty > 0 ? `${formatPrice(baseAmount * 1.1)} تومان` : "—"}
                        </b>
                      </div>
                    </div>

                    <div className="buy-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={
                          !qty ||
                          Boolean(quantityError) ||
                          !brokerId ||
                          submitting
                        }
                        onClick={() => setShowConfirm(true)}
                      >
                        ادامه و تأیید معامله
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => navigate("/market")}
                      >
                        <ArrowRight className="ic" />
                        بازگشت به تابلو
                      </button>
                    </div>

                    <p className="bb-foot">
                      با ثبت معامله، قواعد تالار (بازه ±۱۰٪، جریمه ۳٪، تسویه ۱۰ روزه)
                      را می‌پذیرید.
                    </p>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* مودال تأیید دومرحله‌ای */}
      <div className={`modal-back ${showConfirm ? "open" : ""}`}>
        <div className="modal" role="dialog" aria-modal="true">
          <div className="m-head">
            <span className="m-ico">
              <ShieldAlert className="ic" />
            </span>
            <div>
              <b>تأیید نهایی معامله</b>
              <small>
                کد عرضه{" "}
                <span style={{ direction: "ltr" }}>{offeringCode(offering.id)}</span>
              </small>
            </div>
          </div>

          <div className="m-body">
            <div className="m-sum">
              <div className="kv">
                محصول
                <b>{offering.productType || "—"}</b>
              </div>
              <div className="kv">
                مقدار
                <b className="num">
                  {formatNumber(qty)} {offering.weightUnit}
                </b>
              </div>
              <div className="kv">
                مبلغ پایه
                <b className="num">{formatPrice(baseAmount)} تومان</b>
              </div>
              <div className="kv calc-total">
                حداکثر مبلغ نهایی
                <b className="num">{formatPrice(baseAmount * 1.1)} تومان</b>
              </div>
            </div>

            <div className="m-warn">
              <AlertTriangle className="ic" />
              <span>
                پس از تأیید، در صورت انصراف، جریمه ۳٪ عدم تعهد برای شما ثبت
                می‌شود. ادامه می‌دهید؟
              </span>
            </div>
          </div>

          <div className="m-foot">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowConfirm(false)}
            >
              انصراف
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={confirmPurchase}
              disabled={submitting}
            >
              {submitting ? "در حال ثبت درخواست..." : "تأیید و ثبت درخواست خرید"}
            </button>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-in">
          <span>
            <b>برانداز</b> — بازار معاملات محصولات کشاورزی
          </span>
          <span className="grow" />
          <span>تالار حراج محصولات کشاورزی</span>
        </div>
      </footer>
    </div>
  );
}
