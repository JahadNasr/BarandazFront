import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";

import {
  getCustomerOfferingById,
  updateOffering,
  type CustomerOfferingDetails,
} from "../../api/customerOfferingsApi";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Pencil,
  TriangleAlert,
  UserRound,
} from "lucide-react";

/*
 * اصلاح عرضه — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * منطق بارگذاری، اعتبارسنجی، ارسال اصلاحیه و navigate بدون تغییر حفظ شده است.
 */

// استایل جعبه‌های فقط-خواندنی (هم‌خانواده .auth-field ولی غیرقابل ویرایش)
const readOnlyBoxStyle: CSSProperties = {
  border: "1.5px solid var(--line)",
  borderRadius: 12,
  background: "var(--bg)",
  padding: "13px 15px",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--ink2)",
};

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
      <div className="page">
        <div
          className="card"
          style={{ padding: "46px 0", textAlign: "center" }}
        >
          <div
            className="spin"
            style={{
              width: 34,
              height: 34,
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
            در حال دریافت اطلاعات عرضه...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     Error Without Data
  ========================================================= */

  if (!offering) {
    return (
      <div className="page">
        <section
          className="card"
          style={{
            maxWidth: 560,
            margin: "48px auto",
            padding: "40px 28px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 62,
              height: 62,
              margin: "0 auto",
              borderRadius: 18,
              background: "var(--red-soft)",
              color: "var(--red)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 900,
            }}
          >
            !
          </div>

          <h1
            style={{
              marginTop: 16,
              fontSize: 15,
              fontWeight: 900,
              color: "var(--navy)",
            }}
          >
            دریافت اطلاعات عرضه ناموفق بود
          </h1>

          <p
            style={{
              marginTop: 8,
              fontSize: 12.5,
              color: "var(--ink2)",
              lineHeight: 2,
            }}
          >
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-ghost"
            style={{ marginTop: 18 }}
          >
            بازگشت
          </button>
        </section>
      </div>
    );
  }

  /* =========================================================
     Page
  ========================================================= */

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>اصلاح عرضه</h1>

          <p>
            اطلاعات موردنظر را اصلاح کنید و مجدداً برای بررسی ارسال کنید.
          </p>

          <div className="mech-chips">
            <span className="mech-chip">
              <UserRound className="ic" />
              پنل مشتری
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn btn-ghost"
          style={{ marginInlineStart: "auto" }}
        >
          <ArrowRight className="ic" />
          بازگشت
        </button>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 900,
        }}
      >
        {/* ================= پیام‌ها ================= */}

        {error && (
          <div
            role="alert"
            className="auth-error"
            style={{ background: "var(--red-soft)" }}
          >
            <AlertCircle className="ic" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div role="status" className="auth-ok">
            <CheckCircle2 className="ic" />
            <span>{success}</span>
          </div>
        )}

        {/* ================= توجه ================= */}

        <div className="auth-note">
          <TriangleAlert className="ic" />
          <span>
            <b>توجه:</b> فقط قیمت پایه، وزن کل، حداقل مقدار سفارش و زمان تحویل
            قابل اصلاح هستند. سایر اطلاعات عرضه قابل تغییر نیستند.
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {/* ================================================
              اطلاعات قابل اصلاح
          ================================================ */}

          <section className="card">
            <div className="card-h">
              <Pencil className="ic" />
              اطلاعات قابل اصلاح
            </div>

            <div
              className="card-b"
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink3)" }}>
                فقط اطلاعات این بخش قابل تغییر هستند.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 12,
                }}
              >
                {/* Price */}

                <div>
                  <label className="auth-label">قیمت پایه</label>

                  <div className="auth-field">
                    <input
                      type="number"
                      name="basePrice"
                      value={form.basePrice}
                      onChange={handleChange}
                      min="0"
                      required
                    />
                    <span className="suffix">تومان</span>
                  </div>
                </div>

                {/* Weight */}

                <div>
                  <label className="auth-label">وزن کل</label>

                  <div className="auth-field">
                    <input
                      type="number"
                      name="totalWeight"
                      value={form.totalWeight}
                      onChange={handleChange}
                      min="0"
                      required
                    />
                  </div>
                </div>

                {/* Minimum Order */}

                <div>
                  <label className="auth-label">حداقل مقدار سفارش</label>

                  <div className="auth-field">
                    <input
                      type="number"
                      name="minOrderQuantity"
                      value={form.minOrderQuantity}
                      onChange={handleChange}
                      min="0"
                      required
                    />
                  </div>
                </div>

                {/* Delivery Time */}

                <div>
                  <label className="auth-label">زمان تحویل (روز)</label>

                  <div className="auth-field">
                    <input
                      type="number"
                      name="deliveryTimeInDays"
                      value={form.deliveryTimeInDays}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================
              Read Only Information
          ================================================ */}

          <section className="card">
            <div className="card-h">
              <Eye className="ic" />
              سایر اطلاعات عرضه
            </div>

            <div
              className="card-b"
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <p style={{ margin: 0, fontSize: 11.5, color: "var(--ink3)" }}>
                این اطلاعات در این مرحله قابل تغییر نیستند.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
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

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="auth-label">آدرس محل تحویل</label>

                  <div
                    style={{
                      ...readOnlyBoxStyle,
                      minHeight: 84,
                      lineHeight: 1.9,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {offering.deliveryAddress || "-"}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================
              Buttons
          ================================================ */}

          <section className="card" style={{ position: "sticky", bottom: 16 }}>
            <div
              className="card-b"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: 11.5, color: "var(--ink3)" }}>
                پس از ذخیره، اصلاحات برای بررسی کارگزار ارسال می‌شود.
              </span>

              <div
                style={{
                  marginInlineStart: "auto",
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  disabled={submitting}
                  className="btn btn-ghost"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? "در حال ذخیره اصلاحات..." : "ذخیره اصلاحات"}
                </button>
              </div>
            </div>
          </section>
        </form>
      </div>
    </div>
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
      <label className="auth-label">{label}</label>

      <div style={readOnlyBoxStyle}>{value || "-"}</div>
    </div>
  );
}
