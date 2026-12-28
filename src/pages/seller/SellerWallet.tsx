import { useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Clock,
  Download,
  FileText,
  Landmark,
  Percent,
  RefreshCw,
  Wallet as WalletIcon,
} from "lucide-react";

import {
  getCustomerWallet,
  type CustomerWallet,
  type WalletTransaction,
} from "../../api/customerDashboardApi";

function getWalletStatus(status: number) {
  switch (status) {
    case 1:
      return {
        title: "در انتظار تأیید",
        description: "کیف پول شما در انتظار تأیید از طرف بانک است.",
        tagClass: "st-fill",
      };

    case 2:
      return {
        title: "فعال",
        description:
          "کیف پول شما فعال است و امکان انجام عملیات مالی وجود دارد.",
        tagClass: "st-open",
      };

    case 3:
      return {
        title: "غیرفعال",
        description:
          "کیف پول شما غیرفعال است و امکان انجام عملیات مالی وجود ندارد.",
        tagClass: "st-done",
      };

    case 4:
      return {
        title: "مسدود",
        description:
          "کیف پول شما توسط سامانه مسدود شده است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.",
        tagClass: "st-fill",
      };

    default:
      return {
        title: "نامشخص",
        description: "وضعیت کیف پول مشخص نیست.",
        tagClass: "st-done",
      };
  }
}

function getTransactionType(type: number) {
  switch (type) {
    case 1:
      return {
        title: "واریز",
        icon: ArrowDownLeft,
        icoClass: "i-green",
        sign: 1,
      };

    case 2:
      return {
        title: "برداشت",
        icon: ArrowUpRight,
        icoClass: "i-red",
        sign: -1,
      };

    case 3:
      return {
        title: "خرید",
        icon: Banknote,
        icoClass: "i-red",
        sign: -1,
      };

    case 4:
      return {
        title: "بازگشت وجه",
        icon: RefreshCw,
        icoClass: "i-green",
        sign: 1,
      };

    case 5:
      return {
        title: "کارمزد پلتفرم",
        icon: Percent,
        icoClass: "i-orange",
        sign: -1,
      };

    case 6:
      return {
        title: "تسویه",
        icon: Landmark,
        icoClass: "i-blue",
        sign: 1,
      };

    default:
      return {
        title: "تراکنش",
        icon: FileText,
        icoClass: "i-navy",
        sign: 0,
      };
  }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

function formatDate(value: string) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function CustomerWalletPage() {
  const [wallet, setWallet] = useState<CustomerWallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadWallet = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCustomerWallet();

        setWallet(data);
      } catch (err: unknown) {
        console.error("Customer wallet loading failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 400) {
            setError(
              err.response?.data?.message ??
                "دریافت اطلاعات کیف پول ناموفق بود.",
            );
          } else if (err.response?.status === 404) {
            setError("کیف پولی برای این کاربر پیدا نشد.");
          } else if (err.response?.status === 500) {
            setError("خطایی در سرور هنگام دریافت کیف پول رخ داده است.");
          } else {
            setError("ارتباط با سرور برقرار نشد.");
          }
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خطایی هنگام دریافت اطلاعات کیف پول رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadWallet();
  }, []);

  const walletStatus = wallet ? getWalletStatus(wallet.status) : null;

  return (
    <div className="page">
      {/* سرصفحه */}

      <div className="page-head">
        <div>
          <h1>کیف پول</h1>

          <p>موجودی و آخرین فعالیت‌های مالی حساب شما در تالار حراج.</p>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div
          style={{
            minHeight: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 38,
                height: 38,
                margin: "0 auto",
                borderRadius: "50%",
                border: "3.5px solid var(--line)",
                borderTopColor: "var(--orange)",
                animation: "spin 0.9s linear infinite",
              }}
            />

            <p
              style={{
                marginTop: 14,
                fontSize: 12.5,
                fontWeight: 700,
                color: "var(--ink2)",
              }}
            >
              در حال دریافت اطلاعات کیف پول...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          className="panel"
          style={{ padding: "42px 0", textAlign: "center" }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto",
              borderRadius: 16,
              background: "var(--red-soft)",
              color: "var(--red)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            !
          </div>

          <h2
            style={{
              marginTop: 16,
              fontSize: 15,
              fontWeight: 900,
              color: "var(--red)",
            }}
          >
            دریافت اطلاعات کیف پول ناموفق بود
          </h2>

          <p style={{ marginTop: 6, fontSize: 12.5, color: "var(--ink2)" }}>
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ marginTop: 18 }}
          >
            <RefreshCw className="ic" />
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && wallet && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {/* بالای صفحه: موجودی + وضعیت */}
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr",
              gap: 16,
              alignItems: "stretch",
            }}
          >
            {/* موجودی — کارت سرمه‌ای مطابق طرح مصوب */}
            <div
              style={{
                background: "var(--navy)",
                borderRadius: "var(--r-lg)",
                padding: "24px 26px",
                color: "#fff",
                boxShadow: "0 10px 26px rgba(46,49,89,.28)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#C9CBE2" }}>
                    موجودی کیف پول
                  </p>

                  <p
                    style={{
                      marginTop: 14,
                      fontSize: 34,
                      fontWeight: 900,
                      letterSpacing: "-0.5px",
                    }}
                    className="num"
                  >
                    {formatMoney(wallet.balance)}
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#C9CBE2",
                        marginInlineStart: 8,
                      }}
                    >
                      تومان
                    </span>
                  </p>
                </div>

                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background:
                      "linear-gradient(145deg,var(--orange),var(--orange-deep))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 6px 16px rgba(255,152,40,.4)",
                  }}
                >
                  <WalletIcon style={{ width: 26, height: 26 }} />
                </div>
              </div>

              {/* عملیات */}
              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 22,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  disabled
                  className="btn btn-primary"
                  style={{ justifyContent: "center", padding: "11px 0" }}
                  title="به‌زودی از طریق درگاه پالیز فعال می‌شود"
                >
                  <Download className="ic" />
                  واریز وجه
                </button>

                <button
                  type="button"
                  disabled
                  className="btn"
                  style={{
                    justifyContent: "center",
                    padding: "11px 0",
                    background: "rgba(255,255,255,.12)",
                    border: "1px solid rgba(255,255,255,.22)",
                    color: "#fff",
                  }}
                  title="به‌زودی از طریق درگاه پالیز فعال می‌شود"
                >
                  <ArrowUpRight className="ic" />
                  برداشت وجه
                </button>
              </div>

              <p
                style={{
                  marginTop: 12,
                  textAlign: "center",
                  fontSize: 10.8,
                  color: "#C9CBE2",
                }}
              >
                واریز و برداشت به‌زودی از طریق درگاه پرداخت پالیز فعال می‌شود.
              </p>
            </div>

            {/* وضعیت */}
            <div className="card">
              <div className="card-h">
                <BadgeCheck className="ic" />
                وضعیت کیف پول
              </div>

              <div className="card-b">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                  }}
                >
                  <span
                    className={`stat-ico ${
                      wallet.status === 2
                        ? "i-green"
                        : wallet.status === 4
                          ? "i-red"
                          : wallet.status === 1
                            ? "i-amber"
                            : "i-navy"
                    }`}
                    style={{ width: 50, height: 50 }}
                  >
                    {wallet.status === 1 && <Clock className="ic" />}
                    {wallet.status === 2 && <BadgeCheck className="ic" />}
                    {wallet.status === 3 && <WalletIcon className="ic" />}
                    {wallet.status === 4 && <WalletIcon className="ic" />}
                  </span>

                  <span>
                    <span
                      className={`status-tag ${walletStatus?.tagClass}`}
                      style={{ fontSize: 12.5 }}
                    >
                      <i></i>
                      {walletStatus?.title}
                    </span>

                    <span
                      style={{
                        display: "block",
                        marginTop: 6,
                        fontSize: 10.8,
                        color: "var(--ink3)",
                      }}
                    >
                      وضعیت فعلی کیف پول
                    </span>
                  </span>
                </div>

                <div className="card-note">
                  <WalletIcon className="ic" />
                  <span>{walletStatus?.description}</span>
                </div>
              </div>
            </div>
          </section>

          {/* تراکنش‌ها */}
          <section className="panel">
            <div className="panel-head">
              <FileText className="ic" />
              <h2>تراکنش‌های اخیر</h2>
              <span style={{ fontSize: 11, color: "var(--ink3)" }}>
                آخرین فعالیت‌های مالی کیف پول
              </span>

              <span
                className="lg"
                style={{ marginInlineStart: "auto" }}
              >
                {(wallet.transaction?.length ?? 0).toLocaleString("fa-IR")}{" "}
                تراکنش
              </span>
            </div>

            {!wallet.transaction || wallet.transaction.length === 0 ? (
              <div
                style={{
                  minHeight: 240,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 20px",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      margin: "0 auto",
                      borderRadius: 16,
                      background: "var(--bg)",
                      color: "var(--ink3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FileText style={{ width: 24, height: 24 }} />
                  </div>

                  <h3
                    style={{
                      marginTop: 14,
                      fontSize: 13.5,
                      fontWeight: 900,
                      color: "var(--navy)",
                    }}
                  >
                    هنوز تراکنشی ثبت نشده است
                  </h3>

                  <p
                    style={{
                      marginTop: 5,
                      fontSize: 12,
                      color: "var(--ink2)",
                    }}
                  >
                    تراکنش‌های کیف پول شما در این قسمت نمایش داده خواهند شد.
                  </p>
                </div>
              </div>
            ) : (
              <div className="tbl-wrap">
                <table className="tbl" style={{ minWidth: 780 }}>
                  <thead>
                    <tr>
                      <th>نوع تراکنش</th>
                      <th>مبلغ</th>
                      <th>موجودی پس از تراکنش</th>
                      <th>توضیحات</th>
                      <th>تاریخ</th>
                    </tr>
                  </thead>

                  <tbody>
                    {wallet.transaction.map(
                      (transaction: WalletTransaction, index) => {
                        const transactionType = getTransactionType(
                          transaction.type,
                        );

                        const TypeIcon = transactionType.icon;

                        return (
                          <tr
                            key={`${transaction.transactionDate}-${index}`}
                          >
                            {/* نوع */}
                            <td>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                }}
                              >
                                <span
                                  className={`stat-ico ${transactionType.icoClass}`}
                                  style={{ width: 36, height: 36 }}
                                >
                                  <TypeIcon className="ic-sm" />
                                </span>

                                <span style={{ fontWeight: 700, fontSize: 12.3 }}>
                                  {transactionType.title}
                                </span>
                              </div>
                            </td>

                            {/* مبلغ */}
                            <td className="price">
                              <b
                                style={{
                                  color:
                                    transactionType.sign > 0
                                      ? "var(--green)"
                                      : transactionType.sign < 0
                                        ? "var(--red)"
                                        : "var(--navy)",
                                }}
                              >
                                {transactionType.sign > 0 ? "+" : ""}
                                {formatMoney(transaction.amout)}
                              </b>
                              <div className="sub">تومان</div>
                            </td>

                            {/* موجودی بعد */}
                            <td className="price">
                              <b>{formatMoney(transaction.balanceAfter)}</b>
                              <div className="sub">تومان</div>
                            </td>

                            {/* توضیحات */}
                            <td
                              style={{
                                fontSize: 12,
                                color: "var(--ink2)",
                                maxWidth: 240,
                              }}
                            >
                              {transaction.description || "-"}
                            </td>

                            {/* تاریخ */}
                            <td
                              style={{
                                fontSize: 11.5,
                                color: "var(--ink3)",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {formatDate(transaction.transactionDate)}
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
