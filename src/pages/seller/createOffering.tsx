import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProvincesList, getCities } from "@code-plate/iran-cities";

import { createOffering, getProducts } from "../../api/customerOfferingsApi";

import type {
  Product,
  CreateOfferingRequest,
} from "../../api/customerOfferingsApi";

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
    <div dir="rtl" className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-4 text-sm text-gray-500 hover:text-gray-800"
          >
            ← بازگشت
          </button>

          <h1 className="text-2xl font-bold text-gray-800">ثبت عرضه جدید</h1>

          <p className="mt-2 text-sm text-gray-500">
            اطلاعات محصول و شرایط عرضه خود را وارد کنید.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-gray-800">
              اطلاعات محصول
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                محصول
              </label>

              <select
                name="productId"
                value={form.productId}
                onChange={handleChange}
                disabled={loadingProducts}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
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
          </section>

          {/* Quantity & Price */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-gray-800">
              مقدار و قیمت
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  قیمت پایه
                </label>

                <input
                  type="number"
                  name="basePrice"
                  value={form.basePrice}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="مثلاً 50000"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  وزن کل
                </label>

                <input
                  type="number"
                  name="totalWeight"
                  value={form.totalWeight}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="مثلاً 1000"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  حداقل مقدار سفارش
                </label>

                <input
                  type="number"
                  name="minOrderQuantity"
                  value={form.minOrderQuantity}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="مثلاً 100"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Quality */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-gray-800">
              کیفیت محصول
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  استاندارد کیفیت
                </label>

                <select
                  name="qualityStandardId"
                  value={form.qualityStandardId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">انتخاب استاندارد</option>
                  <option value="1">استاندارد معمولی</option>
                  <option value="2">استاندارد ممتاز</option>
                  <option value="3">استاندارد صادراتی</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  درجه کیفیت
                </label>

                <select
                  name="qualityGradeName"
                  value={form.qualityGradeName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">انتخاب درجه کیفیت</option>
                  <option value="درجه یک">درجه یک</option>
                  <option value="درجه دو">درجه دو</option>
                  <option value="درجه سه">درجه سه</option>
                </select>
              </div>
            </div>
          </section>

          {/* Delivery */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-gray-800">
              اطلاعات تحویل
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  استان
                </label>

                <select
                  name="deliveryProvince"
                  value={form.deliveryProvince}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">استان را انتخاب کنید</option>

                  {provinces.map((province) => (
                    <option key={province.id} value={province.fa}>
                      {province.fa}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  شهر
                </label>

                <select
                  name="deliveryCity"
                  value={form.deliveryCity}
                  onChange={handleChange}
                  required
                  disabled={!form.deliveryProvince}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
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
              </div>{" "}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  آدرس محل تحویل
                </label>

                <textarea
                  name="deliveryAddress"
                  value={form.deliveryAddress}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="آدرس کامل محل تحویل"
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  زمان تحویل (روز)
                </label>

                <input
                  type="number"
                  name="deliveryTimeInDays"
                  value={form.deliveryTimeInDays}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="مثلاً 7"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  نوع بسته‌بندی
                </label>

                <select
                  name="packageTypeId"
                  value={form.packageTypeId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">انتخاب نوع بسته‌بندی</option>
                  <option value="1">کیسه</option>
                  <option value="2">کارتن</option>
                  <option value="3">فله</option>
                </select>
              </div>
            </div>
          </section>

          {/* Supply Channel */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              کانال عرضه
            </h2>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="font-medium text-blue-800">عرضه مستقیم</div>

              <div className="mt-1 text-sm text-blue-600">
                محصول مستقیماً توسط فروشنده عرضه می‌شود.
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              انصراف
            </button>

            <button
              type="submit"
              disabled={submitting || loadingProducts}
              className="rounded-lg bg-blue-600 px-8 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "در حال ثبت..." : "ثبت عرضه"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOffering;
