import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCustomerProfile,
  type CustomerProfile,
} from "../../api/customerProfileApi";

export default function CustomerProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await getCustomerProfile();

        setProfile(data);
      } catch (err: unknown) {
        console.error("Customer profile loading failed:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("دریافت اطلاعات پروفایل با خطا مواجه شد.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const getRoleText = (role: string) => {
    switch (role?.toLowerCase()) {
      case "buyer":
        return "خریدار";

      case "seller":
        return "فروشنده";

      case "both":
        return "خریدار و فروشنده";

      default:
        return role || "نامشخص";
    }
  };

  const getStatusText = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "تأیید شده";

      case "pending":
        return "در انتظار تأیید";

      case "inactive":
        return "غیرفعال";

      default:
        return status || "نامشخص";
    }
  };

  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "inactive":
        return "bg-red-100 text-red-700";

      default:
        return "bg-neutral-100 text-neutral-600";
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("fa-IR");
  };

  const maskNationalCode = (nationalCode: string) => {
    if (!nationalCode) {
      return "-";
    }

    if (nationalCode.length !== 10) {
      return nationalCode;
    }

    return `${nationalCode.substring(0, 3)}****${nationalCode.substring(7)}`;
  };

  const maskSheba = (sheba: string) => {
    if (!sheba) {
      return "-";
    }

    if (sheba.length < 10) {
      return sheba;
    }

    return `${sheba.substring(0, 7)}********${sheba.substring(
      sheba.length - 4,
    )}`;
  };

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f5f5f2] p-5 sm:p-8"
        style={{
          fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
        }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="h-8 w-48 rounded-lg bg-neutral-200" />
            <div className="mt-3 h-4 w-72 rounded-lg bg-neutral-200" />

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="h-64 rounded-3xl bg-white" />
              <div className="h-64 rounded-3xl bg-white lg:col-span-2" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f5f5f2] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      <div className="mx-auto max-w-6xl p-5 sm:p-8 lg:p-10">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#a16207]">حساب کاربری</p>

            <h1 className="mt-2 text-3xl font-black">پروفایل من</h1>

            <p className="mt-2 text-sm text-neutral-500">
              اطلاعات حساب و وضعیت کاربری خود را مشاهده کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller/dashboard")}
            className="rounded-xl bg-white px-5 py-3 text-sm font-bold shadow-sm transition hover:bg-neutral-100"
          >
            ← بازگشت به داشبورد
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
          >
            {error}
          </div>
        )}

        {profile && (
          <>
            {/* Profile summary */}
            <section className="mb-6 overflow-hidden rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
              <div className="h-2 bg-[#facc15]" />

              <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[#171717] text-2xl font-black text-[#facc15]">
                    {profile.name?.charAt(0) ?? "ک"}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-black">
                        {profile.name} {profile.lastName}
                      </h2>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusClass(
                          profile.status,
                        )}`}
                      >
                        {getStatusText(profile.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-neutral-500">
                      {getRoleText(profile.role)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Main grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Personal information */}
              <section className="rounded-3xl border border-[#e5e5e0] bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-6">
                  <h3 className="text-lg font-black">اطلاعات شخصی</h3>

                  <p className="mt-1 text-xs text-neutral-500">
                    اطلاعات ثبت‌شده در حساب کاربری
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InfoItem label="نام" value={profile.name} />

                  <InfoItem label="نام خانوادگی" value={profile.lastName} />

                  <InfoItem
                    label="کد ملی"
                    value={maskNationalCode(profile.nationalCode)}
                    ltr
                  />

                  <InfoItem
                    label="ایمیل"
                    value={profile.email ?? "ثبت نشده"}
                    ltr
                  />

                  <InfoItem label="نقش" value={getRoleText(profile.role)} />

                  <InfoItem
                    label="تاریخ ثبت‌نام"
                    value={formatDate(profile.createdAt)}
                  />
                </div>
              </section>

              {/* Account status */}
              <section className="rounded-3xl border border-[#e5e5e0] bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-lg font-black">وضعیت حساب</h3>

                  <p className="mt-1 text-xs text-neutral-500">
                    وضعیت فعال‌سازی امکانات حساب
                  </p>
                </div>

                <div className="space-y-4">
                  <StatusRow
                    title="وضعیت حساب"
                    value={getStatusText(profile.status)}
                    active={profile.status?.toLowerCase() === "approved"}
                  />
                </div>
              </section>
              {/* Approval dates */}
              <section className="rounded-3xl border border-[#e5e5e0] bg-white p-6 shadow-sm lg:col-span-3">
                <h3 className="mb-6 text-lg font-black">تاریخچه وضعیت حساب</h3>

                <div className="grid gap-5 sm:grid-cols-3">
                  <InfoItem
                    label="تاریخ ثبت‌نام"
                    value={formatDate(profile.createdAt)}
                  />
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function InfoItem({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-[#fafaf8] p-4">
      <p className="text-xs font-bold text-neutral-400">{label}</p>

      <p
        dir={ltr ? "ltr" : "rtl"}
        className={`mt-2 break-words text-sm font-bold text-neutral-800 ${
          ltr ? "text-right" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function StatusRow({
  title,
  value,
  active,
}: {
  title: string;
  value: string;
  active: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#fafaf8] p-4">
      <span className="text-sm font-bold text-neutral-700">{title}</span>

      <span
        className={`rounded-full px-3 py-1 text-xs font-bold ${
          active
            ? "bg-green-100 text-green-700"
            : "bg-neutral-100 text-neutral-500"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
