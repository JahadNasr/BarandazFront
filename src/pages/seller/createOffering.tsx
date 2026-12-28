import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { getProvincesList, getCities } from "@code-plate/iran-cities";

import { createOffering, getProducts } from "../../api/customerOfferingsApi";

import type {
  Product,
  CreateOfferingRequest,
} from "../../api/customerOfferingsApi";

import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Coins,
  Package,
  Store,
  Truck,
} from "lucide-react";

/*
 * ثبت عرضه جدید — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * منطق ثبت عرضه (اعتبارسنجی، فراخوانی API، navigate) بدون تغییر حفظ شده است.
 */

// استایل فیلدهای select و textarea — talar.css فقط input را داخل .auth-field استایل می‌دهد
const selectFieldStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  border: "none",
  outline: "none",
  background: "transparent",
  padding: "13px 15px",
  fontSize: 14,
  fontWeight: 700,
  color: "var(--ink)",
  textAlign: "right",
};

const textareaFieldStyle: CSSProperties = {
  ...selectFieldStyle,
  resize: "none",
  minHeight: 84,
};

const CreateOffering = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    productId: "",
    basePrice: "",
    totalWeight: "",
    minOrderQuantity: "",
    qualityStandardId: "",
    qualityGradeName: "",
    deliveryProvince: "",
    deliveryCity: "",
    deliveryAddress: "",
    deliveryTimeInDays: "",
    packageTypeId: "",
  });

  const provinces = getProvincesList();

  const cities = form.deliveryProvince ? getCities(form.deliveryProvince) : [];

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoadingProducts(true);

        const data = await getProducts();

        setProducts(data);
      } catch (err) {
        console.error("Products loading failed:", err);
        setError("دریافت لیست محصولات با خطا مواجه شد.");
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "deliveryProvince" ? { deliveryCity: "" } : {}),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const userId = localStorage.getItem("userId");

    if (!userId) {
      setError("شناسه کاربر پیدا نشد.");
      return;
    }

    if (!form.productId) {
      setError("لطفاً محصول را انتخاب کنید.");
      return;
    }

    const selectedProduct = products.find(
      (product) => product.productId === form.productId,
    );

    if (!selectedProduct) {
      setError("محصول انتخاب‌شده معتبر نیست.");
      return;
    }

    try {
      setSubmitting(true);

      const request: CreateOfferingRequest = {
        userId,

        productId: form.productId,

        // فعلاً نام محصول را به عنوان ProductTypeName ارسال می‌کنیم
        productTypeName: selectedProduct.productName,

        basePrice: Number(form.basePrice),

        totalWeight: Number(form.totalWeight),

        minOrderQuantity: Number(form.minOrderQuantity),

        // Direct = 1
        channel: 1,

        qualityStandardId: Number(form.qualityStandardId),

        qualityGradeName: form.qualityGradeName,

        deliveryProvince: form.deliveryProvince,

        deliveryCity: form.deliveryCity,

        deliveryAddress: form.deliveryAddress,

        deliveryTimeInDays: Number(form.deliveryTimeInDays),

        packageTypeId: Number(form.packageTypeId),
      };

      const result = await createOffering(request);

      console.log("Create offering result:", result);

      setSuccess("عرض با موفقیت ثبت شد.");

      // بعد از ثبت موفق، به داشبورد فروشنده برمی‌گردیم.
      // /customer/dashboard وجود ندارد و باعث redirect شدن به /login می‌شد.
      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 1200);
    } catch (err: any) {
      console.error("Create offering failed:", err);

      console.log("STATUS:", err?.response?.status);
      console.log("DATA:", err?.response?.data);
      console.log("HEADERS:", err?.response?.headers);

      setError(
        err?.response?.data?.Message ||
          err?.response?.data?.message ||
          "ثبت عرضه با خطا مواجه شد.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>ثبت عرضه جدید</h1>

          <p>اطلاعات محصول و شرایط عرضه خود را وارد کنید.</p>

          <div className="mech-chips">
            <span className="mech-chip">
              <Store className="ic" />
              کانال عرضه: <b>مستقیم</b>
            </span>

            <span className="mech-chip">
              <Coins className="ic" />
              واحد پول: <b>تومان</b>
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

      {/* ================= پیام‌ها ================= */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <AlertCircle className="ic" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div role="status" className="auth-ok" style={{ marginBottom: 16 }}>
          <CheckCircle2 className="ic" />
          <span>{success}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 900,
        }}
      >
        {/* ================= اطلاعات محصول ================= */}

        <section className="card">
          <div className="card-h">
            <Package className="ic" />
            اطلاعات محصول
          </div>

          <div
            className="card-b"
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div>
              <label className="auth-label">محصول</label>

              <div className="auth-field">
                <select
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  disabled={loadingProducts}
                  style={selectFieldStyle}
                >
                  <option value="">
                    {loadingProducts
                      ? "در حال دریافت محصولات..."
                      : "محصول را انتخاب کنید"}
                  </option>

                  {products.map((product) => (
                    <option key={product.productId} value={product.productId}>
                      {product.productName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="auth-note">
              <Store className="ic" />
              <span>
                <b>عرضه مستقیم:</b> محصول مستقیماً توسط فروشنده عرضه می‌شود.
              </span>
            </div>
          </div>
        </section>

        {/* ================= مقدار و قیمت ================= */}

        <section className="card">
          <div className="card-h">
            <Coins className="ic" />
            مقدار و قیمت
          </div>

          <div className="card-b">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
              }}
            >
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
                    placeholder="مثلاً 50000"
                  />
                  <span className="suffix">تومان</span>
                </div>
              </div>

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
                    placeholder="مثلاً 1000"
                  />
                </div>
              </div>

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
                    placeholder="مثلاً 100"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= کیفیت محصول ================= */}

        <section className="card">
          <div className="card-h">
            <BadgeCheck className="ic" />
            کیفیت محصول
          </div>

          <div className="card-b">
            <div
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
            >
              <div>
                <label className="auth-label">استاندارد کیفیت</label>

                <div className="auth-field">
                  <select
                    name="qualityStandardId"
                    value={form.qualityStandardId}
                    onChange={handleChange}
                    required
                    style={selectFieldStyle}
                  >
                    <option value="">انتخاب استاندارد</option>
                    <option value="1">استاندارد معمولی</option>
                    <option value="2">استاندارد ممتاز</option>
                    <option value="3">استاندارد صادراتی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="auth-label">درجه کیفیت</label>

                <div className="auth-field">
                  <select
                    name="qualityGradeName"
                    value={form.qualityGradeName}
                    onChange={handleChange}
                    required
                    style={selectFieldStyle}
                  >
                    <option value="">انتخاب درجه کیفیت</option>
                    <option value="درجه یک">درجه یک</option>
                    <option value="درجه دو">درجه دو</option>
                    <option value="درجه سه">درجه سه</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= اطلاعات تحویل ================= */}

        <section className="card">
          <div className="card-h">
            <Truck className="ic" />
            اطلاعات تحویل
          </div>

          <div className="card-b">
            <div
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
            >
              <div>
                <label className="auth-label">استان</label>

                <div className="auth-field">
                  <select
                    name="deliveryProvince"
                    value={form.deliveryProvince}
                    onChange={handleChange}
                    required
                    style={selectFieldStyle}
                  >
                    <option value="">استان را انتخاب کنید</option>

                    {provinces.map((province) => (
                      <option key={province.id} value={province.fa}>
                        {province.fa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="auth-label">شهر</label>

                <div className="auth-field">
                  <select
                    name="deliveryCity"
                    value={form.deliveryCity}
                    onChange={handleChange}
                    required
                    disabled={!form.deliveryProvince}
                    style={{
                      ...selectFieldStyle,
                      ...(form.deliveryProvince
                        ? {}
                        : { background: "var(--bg)", color: "var(--ink3)" }),
                    }}
                  >
                    <option value="">
                      {form.deliveryProvince
                        ? "شهر را انتخاب کنید"
                        : "ابتدا استان را انتخاب کنید"}
                    </option>

                    {cities.map((city) => (
                      <option key={city.id} value={city.fa}>
                        {city.fa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label className="auth-label">آدرس محل تحویل</label>

                <div className="auth-field" style={{ alignItems: "flex-start" }}>
                  <textarea
                    name="deliveryAddress"
                    value={form.deliveryAddress}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="آدرس کامل محل تحویل"
                    style={textareaFieldStyle}
                  />
                </div>
              </div>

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
                    placeholder="مثلاً 7"
                  />
                </div>
              </div>

              <div>
                <label className="auth-label">نوع بسته‌بندی</label>

                <div className="auth-field">
                  <select
                    name="packageTypeId"
                    value={form.packageTypeId}
                    onChange={handleChange}
                    required
                    style={selectFieldStyle}
                  >
                    <option value="">انتخاب نوع بسته‌بندی</option>
                    <option value="1">کیسه</option>
                    <option value="2">کارتن</option>
                    <option value="3">فله</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= ثبت ================= */}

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
              پس از ثبت عرضه، برای مدیریت آن باید کارگزار انتخاب کنید.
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
                disabled={submitting || loadingProducts}
                className="btn btn-primary"
              >
                {submitting ? "در حال ثبت..." : "ثبت عرضه"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
};

export default CreateOffering;
