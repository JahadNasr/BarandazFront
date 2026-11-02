import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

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
        className: "bg-yellow-100 text-yellow-800",
      };

    case 2:
      return {
        title: "فعال",
        description:
          "کیف پول شما فعال است و امکان انجام عملیات مالی وجود دارد.",
        className: "bg-green-100 text-green-700",
      };

    case 3:
      return {
        title: "غیرفعال",
        description:
          "کیف پول شما غیرفعال است و امکان انجام عملیات مالی وجود ندارد.",
        className: "bg-gray-100 text-gray-700",
      };

    case 4:
      return {
        title: "مسدود",
        description:
          "کیف پول شما توسط سامانه مسدود شده است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.",
        className: "bg-red-100 text-red-700",
      };

    default:
      return {
        title: "نامشخص",
        description: "وضعیت کیف پول مشخص نیست.",
        className: "bg-gray-100 text-gray-700",
      };
  }
}

function getTransactionType(type: number) {
  switch (type) {
    case 1:
      return {
        title: "واریز",
        icon: "↓",
        className: "text-green-700 bg-green-100",
        amountClass: "text-green-700",
      };

    case 2:
      return {
        title: "برداشت",
        icon: "↑",
        className: "text-red-700 bg-red-100",
        amountClass: "text-red-700",
      };

    case 3:
      return {
        title: "خرید",
        icon: "🛒",
        className: "text-red-700 bg-red-100",
        amountClass: "text-red-700",
      };

    case 4:
      return {
        title: "بازگشت وجه",
        icon: "↩",
        className: "text-green-700 bg-green-100",
        amountClass: "text-green-700",
      };

    case 5:
      return {
        title: "کارمزد پلتفرم",
        icon: "٪",
        className: "text-orange-700 bg-orange-100",
        amountClass: "text-red-700",
      };

    case 6:
      return {
        title: "تسویه",
        icon: "✓",
        className: "text-blue-700 bg-blue-100",
        amountClass: "text-blue-700",
      };

    default:
      return {
        title: "تراکنش",
        icon: "•",
        className: "text-gray-700 bg-gray-100",
        amountClass: "text-gray-700",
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
  const navigate = useNavigate();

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
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* Header */}
      <header className="border-b border-[#e5e5e0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <div>
            <p className="text-xs font-bold text-[#a16207]">پنل مشتری</p>

            <h1 className="mt-1 text-2xl font-black">کیف پول</h1>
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
        {/* Loading */}
        {loading && (
          <div className="flex min-h-[500px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e5e5e0] border-t-[#eab308]" />

              <p className="mt-4 text-sm font-bold text-neutral-500">
                در حال دریافت اطلاعات کیف پول...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-xl font-black text-red-700">
              !
            </div>

            <h2 className="mt-5 font-black text-red-800">
              دریافت اطلاعات کیف پول ناموفق بود
            </h2>

            <p className="mt-2 text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && wallet && (
          <div className="space-y-6">
            {/* Top section */}
            <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              {/* Balance */}
              <div className="rounded-3xl bg-[#171717] p-7 text-white shadow-sm sm:p-9">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-neutral-400">
                      موجودی کیف پول
                    </p>

                    <p className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
                      {formatMoney(wallet.balance)}
                    </p>

                    <p className="mt-3 text-sm text-neutral-400">ریال</p>
                  </div>

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#facc15] text-2xl">
                    💰
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={wallet.status !== 2}
                    onClick={() => navigate("/seller/wallet/deposit")}
                    className="rounded-xl bg-[#facc15] px-4 py-3 text-sm font-black text-black transition hover:bg-[#eab308] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    واریز وجه
                  </button>

                  <button
                    type="button"
                    disabled={wallet.status !== 2}
                    onClick={() => navigate("/seller/wallet/withdraw")}
                    className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-black text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    برداشت وجه
                  </button>
                </div>

                {wallet.status !== 2 && (
                  <p className="mt-4 text-center text-xs text-neutral-400">
                    برای انجام عملیات مالی، کیف پول باید فعال باشد.
                  </p>
                )}
              </div>

              {/* Status */}
              <div className="rounded-3xl border border-[#e5e5e0] bg-white p-7 shadow-sm">
                <p className="text-sm font-bold text-neutral-500">
                  وضعیت کیف پول
                </p>

                <div className="mt-6 flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${walletStatus?.className}`}
                  >
                    {wallet.status === 1 && "⏳"}
                    {wallet.status === 2 && "✓"}
                    {wallet.status === 3 && "−"}
                    {wallet.status === 4 && "!"}
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      {walletStatus?.title}
                    </h2>

                    <p className="mt-1 text-xs text-neutral-500">
                      وضعیت فعلی کیف پول
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-[#f8f8f5] p-4">
                  <p className="text-sm leading-7 text-neutral-600">
                    {walletStatus?.description}
                  </p>
                </div>
              </div>
            </section>

            {/* Transactions */}
            <section className="overflow-hidden rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
              <div className="border-b border-[#eeeeea] px-6 py-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-black">تراکنش‌های اخیر</h2>

                    <p className="mt-1 text-sm text-neutral-500">
                      آخرین فعالیت‌های مالی کیف پول
                    </p>
                  </div>

                  <span className="rounded-xl bg-[#f5f5f2] px-3 py-2 text-xs font-bold text-neutral-600">
                    {wallet.transaction?.length ?? 0} تراکنش
                  </span>
                </div>
              </div>

              {!wallet.transaction || wallet.transaction.length === 0 ? (
                <div className="flex min-h-[280px] items-center justify-center px-6">
                  <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5f5f2] text-2xl">
                      📄
                    </div>

                    <h3 className="mt-4 font-black">
                      هنوز تراکنشی ثبت نشده است
                    </h3>

                    <p className="mt-2 text-sm text-neutral-500">
                      تراکنش‌های کیف پول شما در این قسمت نمایش داده خواهند شد.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px]">
                    <thead>
                      <tr className="border-b border-[#eeeeea] bg-[#fafaf8] text-right">
                        <th className="px-6 py-4 text-sm font-black">
                          نوع تراکنش
                        </th>

                        <th className="px-6 py-4 text-sm font-black">مبلغ</th>

                        <th className="px-6 py-4 text-sm font-black">
                          موجودی پس از تراکنش
                        </th>

                        <th className="px-6 py-4 text-sm font-black">
                          توضیحات
                        </th>

                        <th className="px-6 py-4 text-sm font-black">تاریخ</th>
                      </tr>
                    </thead>

                    <tbody>
                      {wallet.transaction.map(
                        (transaction: WalletTransaction, index) => {
                          const transactionType = getTransactionType(
                            transaction.type,
                          );

                          return (
                            <tr
                              key={`${transaction.transactionDate}-${index}`}
                              className="border-b border-[#f0f0ec] last:border-b-0 transition hover:bg-[#fffdf2]"
                            >
                              {/* Type */}
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-black ${transactionType.className}`}
                                  >
                                    {transactionType.icon}
                                  </div>

                                  <span className="font-bold">
                                    {transactionType.title}
                                  </span>
                                </div>
                              </td>

                              {/* Amount */}
                              <td className="px-6 py-5">
                                <span
                                  dir="ltr"
                                  className={`font-black ${transactionType.amountClass}`}
                                >
                                  {formatMoney(transaction.amout)}
                                </span>

                                <span className="mr-1 text-xs text-neutral-400">
                                  ریال
                                </span>
                              </td>

                              {/* Balance after */}
                              <td className="px-6 py-5">
                                <span
                                  dir="ltr"
                                  className="font-bold text-neutral-700"
                                >
                                  {formatMoney(transaction.balanceAfter)}
                                </span>

                                <span className="mr-1 text-xs text-neutral-400">
                                  ریال
                                </span>
                              </td>

                              {/* Description */}
                              <td className="max-w-[250px] px-6 py-5 text-sm text-neutral-600">
                                {transaction.description || "-"}
                              </td>

                              {/* Date */}
                              <td className="whitespace-nowrap px-6 py-5 text-sm text-neutral-500">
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
    </main>
  );
}
