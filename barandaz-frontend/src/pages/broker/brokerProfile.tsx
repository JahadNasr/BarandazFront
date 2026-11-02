import { useEffect, useState } from "react";
import {
  User,
  BriefcaseBusiness,
  Flame,
  CircleDollarSign,
  LockKeyhole,
  Wallet,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { getBrokerProfile } from "../../api/brokerApi";
import type { BrokerProfile } from "../../api/brokerApi";

function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export default function BrokerProfilePage() {
  const [profile, setProfile] = useState<BrokerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر پیدا نشد.");
        }

        const data = await getBrokerProfile(userId);

        setProfile(data);
      } catch (err: any) {
        console.error("Broker profile error:", err);

        if (err?.response?.data) {
          const backendError = err.response.data;

          setError(
            backendError?.error?.message ||
              backendError?.message ||
              "دریافت اطلاعات پروفایل ناموفق بود.",
          );
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("خطایی در دریافت اطلاعات پروفایل رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f6f6f3] px-5 py-10"
        style={{
          fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
        }}
      >
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-6 h-8 w-48 animate-pulse rounded-lg bg-neutral-200" />

          <div className="rounded-3xl border border-[#e5e5e0] bg-white p-8 shadow-sm">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:text-right">
              <div className="h-24 w-24 animate-pulse rounded-3xl bg-neutral-200" />

              <div className="flex-1">
                <div className="h-7 w-48 animate-pulse rounded-lg bg-neutral-200" />
                <div className="mt-3 h-4 w-32 animate-pulse rounded-lg bg-neutral-100" />
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-2xl bg-neutral-200"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f6f6f3] px-5 py-10"
        style={{
          fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
        }}
      >
        <div className="mx-auto max-w-[1100px]">
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm font-bold text-red-700">
            {error || "اطلاعات پروفایل پیدا نشد."}
          </div>
        </div>
      </main>
    );
  }

  const fullName = `${profile.name} ${profile.lastName}`;

  const availableCredit = profile.totalCredit - profile.lockedCredit;

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f6f6f3] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      <div className="mx-auto max-w-[1100px] px-5 pb-12 pt-8 lg:px-8">
        {/* ================= HEADER ================= */}

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-neutral-400">
            <span>داشبورد</span>

            <ArrowRight className="h-4 w-4" />

            <span className="font-bold text-neutral-700">پروفایل</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black sm:text-3xl">
                پروفایل کارگزار
              </h1>

              <p className="mt-2 text-sm text-neutral-500">
                اطلاعات حساب و وضعیت اعتبار شما
              </p>
            </div>

            <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-[#facc15] sm:flex">
              <User className="h-7 w-7 text-black" />
            </div>
          </div>
        </div>

        {/* ================= PERSONAL INFO ================= */}

        <section className="overflow-hidden rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
          <div className="border-b border-[#eeeeea] px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100">
                <User className="h-5 w-5 text-neutral-700" />
              </div>

              <div>
                <h2 className="font-black">اطلاعات کارگزار</h2>

                <p className="mt-1 text-xs text-neutral-400">
                  اطلاعات ثبت‌شده در حساب کارگزاری
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              {/* Avatar */}

              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-[#171819] text-white shadow-sm">
                <User className="h-11 w-11" />
              </div>

              {/* Name */}

              <div className="flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <h3 className="text-2xl font-black">{fullName}</h3>

                  <span className="flex w-fit items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    کارگزار
                  </span>
                </div>

                <p className="mt-2 text-sm text-neutral-500">
                  حساب کارگزاری تالار حراج
                </p>
              </div>

              {/* Active offerings */}

              <div className="rounded-2xl bg-blue-50 px-6 py-5 text-center">
                <Flame className="mx-auto h-6 w-6 text-blue-600" />

                <p className="mt-2 text-2xl font-black text-blue-700">
                  {formatNumber(profile.countOfActiveOfferings)}
                </p>

                <p className="mt-1 text-xs font-bold text-blue-600">
                  عرضه فعال
                </p>
              </div>
            </div>

            {/* Name fields */}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#eeeeea] bg-[#fafaf8] p-5">
                <p className="text-xs font-bold text-neutral-400">نام</p>

                <p className="mt-2 text-sm font-black">{profile.name}</p>
              </div>

              <div className="rounded-2xl border border-[#eeeeea] bg-[#fafaf8] p-5">
                <p className="text-xs font-bold text-neutral-400">
                  نام خانوادگی
                </p>

                <p className="mt-2 text-sm font-black">{profile.lastName}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CREDIT ================= */}

        <section className="mt-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-100">
              <Wallet className="h-5 w-5 text-yellow-700" />
            </div>

            <div>
              <h2 className="font-black">وضعیت اعتبار</h2>

              <p className="mt-1 text-xs text-neutral-400">
                وضعیت فعلی اعتبار حساب کارگزاری
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Total */}

            <div className="rounded-2xl border border-yellow-100 bg-gradient-to-br from-yellow-50 to-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-neutral-700">
                    کل اعتبار
                  </p>

                  <p className="mt-5 text-3xl font-black tracking-tight">
                    {formatNumber(profile.totalCredit)}
                  </p>

                  <p className="mt-2 text-xs text-neutral-500">تومان</p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100">
                  <CircleDollarSign className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </div>

            {/* Locked */}

            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-neutral-700">
                    اعتبار قفل شده
                  </p>

                  <p className="mt-5 text-3xl font-black tracking-tight text-emerald-700">
                    {formatNumber(profile.lockedCredit)}
                  </p>

                  <p className="mt-2 text-xs text-neutral-500">تومان</p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100">
                  <LockKeyhole className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>

            {/* Available */}

            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-neutral-700">
                    اعتبار قابل استفاده
                  </p>

                  <p className="mt-5 text-3xl font-black tracking-tight text-blue-700">
                    {formatNumber(availableCredit)}
                  </p>

                  <p className="mt-2 text-xs text-neutral-500">تومان</p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100">
                  <Wallet className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= ACCOUNT SUMMARY ================= */}

        <section className="mt-6 rounded-2xl border border-[#e5e5e0] bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
              <BriefcaseBusiness className="h-5 w-5 text-neutral-700" />
            </div>

            <div>
              <h3 className="text-sm font-black">خلاصه وضعیت حساب</h3>

              <p className="mt-2 text-xs leading-6 text-neutral-500">
                شما در حال حاضر{" "}
                <span className="font-black text-neutral-700">
                  {formatNumber(profile.countOfActiveOfferings)}
                </span>{" "}
                عرضه فعال دارید و از مجموع{" "}
                <span className="font-black text-neutral-700">
                  {formatNumber(profile.totalCredit)}
                </span>{" "}
                تومان اعتبار،{" "}
                <span className="font-black text-emerald-700">
                  {formatNumber(profile.lockedCredit)}
                </span>{" "}
                تومان در عرضه‌ها قفل شده است.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
