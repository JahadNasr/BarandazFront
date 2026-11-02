import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";

import {
  getCustomerOfferingById,
  updateOffering,
  type CustomerOfferingDetails,
} from "../../api/customerOfferingsApi";

export default function EditOffering() {
  const navigate = useNavigate();

  const { offeringId } = useParams<{ offeringId: string }>();

  const [searchParams] = useSearchParams();

  const brokerId = searchParams.get("brokerId");

  const [offering, setOffering] = useState<CustomerOfferingDetails | null>(
    null,
  );

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /* =========================================================
     Editable Form
  ========================================================= */

  const [form, setForm] = useState({
    basePrice: "",
    totalWeight: "",
    minOrderQuantity: "",
    deliveryTimeInDays: "",
  });

  /* =========================================================
     Load Offering
  ========================================================= */

  useEffect(() => {
    const loadData = async () => {
      if (!offeringId) {
        setError("شناسه عرضه یافت نشد.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const offeringData = await getCustomerOfferingById(offeringId);

        setOffering(offeringData);

        setForm({
          basePrice: String(offeringData.basePrice),
          totalWeight: String(offeringData.totalWeight),
          minOrderQuantity: String(offeringData.minOrderQuantity),
          deliveryTimeInDays: String(offeringData.deliveryTimeInDays),
        });
      } catch (err: unknown) {
        console.error("Offering loading failed:", err);

        if (axios.isAxiosError(err)) {
          setError(
            err.response?.data?.message ??
              err.response?.data?.Message ??
              "دریافت اطلاعات عرضه با خطا مواجه شد.",
          );
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("دریافت اطلاعات عرضه با خطا مواجه شد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [offeringId]);

  /* =========================================================
     Change
  ========================================================= */

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================================
     Submit
  ========================================================= */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!offeringId) {
      setError("شناسه عرضه یافت نشد.");
      return;
    }

    if (!brokerId) {
      setError("شناسه کارگزار یافت نشد.");
      return;
    }

    if (!offering) {
      setError("اطلاعات عرضه دریافت نشده است.");
      return;
    }

    const userId = localStorage.getItem("userId");

    if (!userId) {
      setError("شناسه کاربر یافت نشد.");
      return;
    }

    setError("");
    setSuccess("");

    /* =======================================================
       Validation
    ======================================================= */

    const basePrice = Number(form.basePrice);

    const totalWigth = Number(form.totalWeight);

    const minOrder = Number(form.minOrderQuantity);

    const deliveyDays = Number(form.deliveryTimeInDays);

    if (!Number.isFinite(basePrice) || basePrice < 0) {
      setError("قیمت پایه معتبر نیست.");
      return;
    }

    if (!Number.isFinite(totalWigth) || totalWigth <= 0) {
      setError("وزن کل باید بیشتر از صفر باشد.");
      return;
    }

    if (!Number.isFinite(minOrder) || minOrder <= 0) {
      setError("حداقل مقدار سفارش باید بیشتر از صفر باشد.");
      return;
    }

    if (!Number.isFinite(deliveyDays) || deliveyDays <= 0) {
      setError("زمان تحویل باید بیشتر از صفر باشد.");
      return;
    }

    /* =======================================================
       Request
    ======================================================= */

    try {
      setSubmitting(true);

      const request = {
        userId,
        offeringId,
        brokerId,

        basePrice,
        totalWigth,
        minOrder,
        deliveyDays,
      };

      await updateOffering(request);

      setSuccess("اطلاعات عرضه با موفقیت اصلاح شد و برای کارگزار ارسال گردید.");

      setTimeout(() => {
        navigate("/seller/offerings/modification");
      }, 1500);
    } catch (err: unknown) {
      console.error("Offering update failed:", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            err.response?.data?.Message ??
            "اصلاح عرضه با خطا مواجه شد.",
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("اصلاح عرضه با خطا مواجه شد.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================================================
     Loading
  ========================================================= */

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f5f5f2]"
        style={{
          fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
        }}
      >
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e5e5e0] border-t-[#eab308]" />

          <p className="mt-4 text-sm font-bold text-[#737373]">
            در حال دریافت اطلاعات عرضه...
          </p>
        </div>
      </main>
    );
  }

  /* =========================================================
     Error Without Data
  ========================================================= */

  if (!offering) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f5f5f2] p-6"
        style={{
          fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
        }}
      >
        <div className="mx-auto max-w-2xl pt-16">
          <div className="rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-xl font-black text-red-700">
              !
            </div>

            <h1 className="mt-5 text-xl font-black">
              دریافت اطلاعات عرضه ناموفق بود
            </h1>

            <p className="mt-3 text-sm leading-7 text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-6 rounded-xl bg-[#171717] px-6 py-3 text-sm font-bold text-white"
            >
              بازگشت
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     Page
  ========================================================= */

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
        <div className="mx-auto max-w-5xl px-5 py-5 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-4 text-sm font-bold text-[#737373] transition hover:text-[#171717]"
          >
            ← بازگشت
          </button>

          <p className="text-xs font-bold text-[#a16207]">پنل مشتری</p>

          <h1 className="mt-1 text-2xl font-black">اصلاح عرضه</h1>

          <p className="mt-2 text-sm text-[#737373]">
            اطلاعات موردنظر را اصلاح کنید و مجدداً برای بررسی ارسال کنید.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8">
        {/* ===================================================
            Notice
        =================================================== */}

        <section className="mb-6 rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#facc15] font-black">
              !
            </div>

            <div>
              <h2 className="font-black text-[#713f12]">توجه</h2>

              <p className="mt-2 text-sm leading-7 text-[#854d0e]">
                فقط قیمت پایه، وزن کل، حداقل مقدار سفارش و زمان تحویل قابل اصلاح
                هستند. سایر اطلاعات عرضه قابل تغییر نیستند.
              </p>
            </div>
          </div>
        </section>

        {/* ===================================================
            Messages
        =================================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold leading-7 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm font-bold leading-7 text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* =================================================
              Editable Information
          ================================================= */}

          <section className="rounded-3xl border border-[#e5e5e0] bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-black">اطلاعات قابل اصلاح</h2>

              <p className="mt-1 text-sm text-[#737373]">
                فقط اطلاعات این بخش قابل تغییر هستند.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Price */}

              <div>
                <label className="mb-2 block text-sm font-bold text-[#404040]">
                  قیمت پایه
                </label>

                <input
                  type="number"
                  name="basePrice"
                  value={form.basePrice}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-xl border border-[#d4d4d4] px-4 py-3 outline-none transition focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10"
                />
              </div>

              {/* Weight */}

              <div>
                <label className="mb-2 block text-sm font-bold text-[#404040]">
                  وزن کل
                </label>

                <input
                  type="number"
                  name="totalWeight"
                  value={form.totalWeight}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-xl border border-[#d4d4d4] px-4 py-3 outline-none transition focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10"
                />
              </div>

              {/* Minimum Order */}

              <div>
                <label className="mb-2 block text-sm font-bold text-[#404040]">
                  حداقل مقدار سفارش
                </label>

                <input
                  type="number"
                  name="minOrderQuantity"
                  value={form.minOrderQuantity}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-xl border border-[#d4d4d4] px-4 py-3 outline-none transition focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10"
                />
              </div>

              {/* Delivery Time */}

              <div className="md:col-span-3">
                <div className="max-w-md">
                  <label className="mb-2 block text-sm font-bold text-[#404040]">
                    زمان تحویل (روز)
                  </label>

                  <input
                    type="number"
                    name="deliveryTimeInDays"
                    value={form.deliveryTimeInDays}
                    onChange={handleChange}
                    min="1"
                    required
                    className="w-full rounded-xl border border-[#d4d4d4] px-4 py-3 outline-none transition focus:border-[#171717] focus:ring-2 focus:ring-[#171717]/10"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* =================================================
              Read Only Information
          ================================================= */}

          <section className="rounded-3xl border border-[#e5e5e0] bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-black">سایر اطلاعات عرضه</h2>

              <p className="mt-1 text-sm text-[#737373]">
                این اطلاعات در این مرحله قابل تغییر نیستند.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <ReadOnlyField
                label="نوع محصول"
                value={offering.productTypeName}
              />

              <ReadOnlyField label="شناسه محصول" value={offering.productId} />

              <ReadOnlyField
                label="شناسه استاندارد کیفیت"
                value={String(offering.qualityStandardId)}
              />

              <ReadOnlyField
                label="درجه کیفیت"
                value={offering.qualityGradeName}
              />

              <ReadOnlyField
                label="استان تحویل"
                value={offering.deliveryProvince}
              />

              <ReadOnlyField label="شهر تحویل" value={offering.deliveryCity} />

              <ReadOnlyField
                label="نوع بسته‌بندی"
                value={String(offering.packageTypeId)}
              />

              <ReadOnlyField
                label="کانال عرضه"
                value={
                  offering.channel === 1
                    ? "عرضه مستقیم"
                    : String(offering.channel)
                }
              />

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-bold text-[#404040]">
                  آدرس محل تحویل
                </label>

                <div className="min-h-[100px] rounded-xl border border-[#e5e5e0] bg-[#fafaf8] px-4 py-3 text-sm leading-7 text-[#737373]">
                  {offering.deliveryAddress || "-"}
                </div>
              </div>
            </div>
          </section>

          {/* =================================================
              Buttons
          ================================================= */}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={submitting}
              className="rounded-xl border border-[#d4d4d4] bg-white px-7 py-3 text-sm font-bold text-[#404040] transition hover:bg-[#f5f5f2] disabled:opacity-50"
            >
              انصراف
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#171717] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "در حال ذخیره اصلاحات..." : "ذخیره اصلاحات"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

/* =========================================================
   Read Only Field
========================================================= */

interface ReadOnlyFieldProps {
  label: string;
  value: string;
}

function ReadOnlyField({ label, value }: ReadOnlyFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-[#404040]">
        {label}
      </label>

      <div className="rounded-xl border border-[#e5e5e0] bg-[#fafaf8] px-4 py-3 text-sm text-[#737373]">
        {value || "-"}
      </div>
    </div>
  );
}
