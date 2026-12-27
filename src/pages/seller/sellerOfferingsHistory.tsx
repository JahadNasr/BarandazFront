import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  getCustomerOfferings,
  type CustomerOffering,
} from "../../api/customerDashboardApi";

import {
  getOfferingAttachments,
  uploadOfferingAttachments,
  type OfferingAttachment,
} from "../../api/offeringAttachmentApi";

import {
  Paperclip,
  Upload,
  FileText,
  File,
  Image,
  Trash2,
  RefreshCw,
} from "lucide-react";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function CustomerOfferingsHistory() {
  const navigate = useNavigate();

  const [offerings, setOfferings] = useState<CustomerOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOffering, setSelectedOffering] =
    useState<CustomerOffering | null>(null);

  // وضعیت پیوست‌ها
  const [attachments, setAttachments] = useState<OfferingAttachment[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [attachmentsError, setAttachmentsError] = useState("");

  // فایل‌های انتخاب‌شده برای آپلود
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  // دریافت عرضه‌ها
  useEffect(() => {
    const loadOfferings = async () => {
      try {
        setLoading(true);
        setError("");

        const userId = localStorage.getItem("userId");

        if (!userId) {
          throw new Error("شناسه کاربر یافت نشد.");
        }

        const data = await getCustomerOfferings(userId);
        setOfferings(data);
      } catch (err: unknown) {
        console.error("Customer offerings history loading failed:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            setError("احراز هویت شما منقضی شده است.");
          } else if (err.response?.status === 404) {
            setError("اطلاعات عرضه‌ها یافت نشد.");
          } else {
            setError("دریافت تاریخچه عرضه‌ها با خطا مواجه شد.");
          }
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("ارتباط با سرور برقرار نشد.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadOfferings();
  }, []);

  // دریافت پیوست‌های عرضه انتخاب‌شده
  useEffect(() => {
    if (!selectedOffering) {
      setAttachments([]);
      setSelectedFiles([]);
      setAttachmentsError("");
      setUploadError("");
      setUploadSuccess("");
      return;
    }

    let cancelled = false;

    const loadAttachments = async () => {
      try {
        setAttachmentsLoading(true);
        setAttachmentsError("");
        setUploadError("");
        setUploadSuccess("");

        // فرض شده شناسه عرضه در CustomerOffering برابر id است.
        const result = await getOfferingAttachments(selectedOffering.id);

        if (!cancelled) {
          setAttachments(result);
        }
      } catch (err: unknown) {
        console.error("Offering attachments loading failed:", err);

        if (!cancelled) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            setAttachmentsError("احراز هویت شما منقضی شده است.");
          } else {
            setAttachmentsError("دریافت پیوست‌های عرضه با خطا مواجه شد.");
          }
        }
      } finally {
        if (!cancelled) {
          setAttachmentsLoading(false);
        }
      }
    };

    loadAttachments();

    return () => {
      cancelled = true;
    };
  }, [selectedOffering]);

  // وضعیت‌های Enum بک‌اند
  const getStatusInfo = (status: number | string) => {
    const normalizedStatus = String(status).toLowerCase();

    const statuses: Record<string, { text: string; className: string }> = {
      "0": {
        text: "پیش‌نویس",
        className: "bg-neutral-100 text-neutral-700",
      },
      draft: {
        text: "پیش‌نویس",
        className: "bg-neutral-100 text-neutral-700",
      },

      "1": {
        text: "در انتظار تأیید ناظر",
        className: "bg-yellow-100 text-yellow-700",
      },
      pendingapproval: {
        text: "در انتظار تأیید ناظر",
        className: "bg-yellow-100 text-yellow-700",
      },

      "2": {
        text: "تأیید شده و آماده عرضه",
        className: "bg-blue-100 text-blue-700",
      },
      readyforboard: {
        text: "تأیید شده و آماده عرضه",
        className: "bg-blue-100 text-blue-700",
      },

      "3": {
        text: "در حال معامله",
        className: "bg-green-100 text-green-700",
      },
      available: {
        text: "در حال معامله",
        className: "bg-green-100 text-green-700",
      },

      "4": {
        text: "بخشی رزرو شده",
        className: "bg-indigo-100 text-indigo-700",
      },
      partiallyreserved: {
        text: "بخشی رزرو شده",
        className: "bg-indigo-100 text-indigo-700",
      },

      "5": {
        text: "کاملاً رزرو شده",
        className: "bg-purple-100 text-purple-700",
      },
      fullyreserved: {
        text: "کاملاً رزرو شده",
        className: "bg-purple-100 text-purple-700",
      },

      "6": {
        text: "فروخته شده و تسویه شده",
        className: "bg-green-100 text-green-700",
      },
      sold: {
        text: "فروخته شده و تسویه شده",
        className: "bg-green-100 text-green-700",
      },

      "7": {
        text: "تجمیع شده",
        className: "bg-blue-100 text-blue-700",
      },
      aggregated: {
        text: "تجمیع شده",
        className: "bg-blue-100 text-blue-700",
      },

      "8": {
        text: "مهلت عرضه به پایان رسیده",
        className: "bg-neutral-100 text-neutral-700",
      },
      expired: {
        text: "مهلت عرضه به پایان رسیده",
        className: "bg-neutral-100 text-neutral-700",
      },

      "9": {
        text: "لغو شده",
        className: "bg-red-100 text-red-700",
      },
      canceled: {
        text: "لغو شده",
        className: "bg-red-100 text-red-700",
      },

      "10": {
        text: "نیازمند اصلاح",
        className: "bg-orange-100 text-orange-700",
      },
      modificationrquirement: {
        text: "نیازمند اصلاح",
        className: "bg-orange-100 text-orange-700",
      },

      "11": {
        text: "تأیید شده توسط کارگزار",
        className: "bg-green-100 text-green-700",
      },
      approvedbybroker: {
        text: "تأیید شده توسط کارگزار",
        className: "bg-green-100 text-green-700",
      },

      "12": {
        text: "رد شده توسط کارگزار",
        className: "bg-red-100 text-red-700",
      },
      rejectedbybroker: {
        text: "رد شده توسط کارگزار",
        className: "bg-red-100 text-red-700",
      },

      "13": {
        text: "در انتظار تأیید کارگزار",
        className: "bg-yellow-100 text-yellow-700",
      },
      pendingtobrokerapproval: {
        text: "در انتظار تأیید کارگزار",
        className: "bg-yellow-100 text-yellow-700",
      },
    };

    return (
      statuses[normalizedStatus] ?? {
        text: "نامشخص",
        className: "bg-neutral-100 text-neutral-700",
      }
    );
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("fa-IR");
  };

  const formatTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price: number) => {
    if (price == null || Number.isNaN(Number(price))) {
      return "-";
    }

    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) {
      return `${bytes} بایت`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} مگابایت`;
  };

  const DetailItem = ({
    label,
    value,
  }: {
    label: string;
    value: string | number;
  }) => (
    <div className="rounded-2xl bg-[#FAFAFC] p-4">
      <p className="text-xs font-bold text-neutral-500">{label}</p>
      <p className="mt-2 break-words text-sm font-black text-neutral-800">
        {value || "-"}
      </p>
    </div>
  );

  // انتخاب فایل‌ها
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setUploadError("");
    setUploadSuccess("");

    const invalidFile = files.find((file) => file.size > MAX_FILE_SIZE);

    if (invalidFile) {
      setUploadError(`حجم فایل ${invalidFile.name} بیشتر از ۲۰ مگابایت است.`);

      event.target.value = "";
      return;
    }

    const emptyFile = files.find((file) => file.size === 0);

    if (emptyFile) {
      setUploadError(`فایل ${emptyFile.name} خالی است.`);
      event.target.value = "";
      return;
    }

    setSelectedFiles((previous) => {
      const newFiles = files.filter(
        (file) =>
          !previous.some(
            (existing) =>
              existing.name === file.name &&
              existing.size === file.size &&
              existing.lastModified === file.lastModified,
          ),
      );

      return [...previous, ...newFiles];
    });

    event.target.value = "";
  };

  // حذف فایل انتخاب‌شده
  const removeSelectedFile = (index: number) => {
    setSelectedFiles((previous) => previous.filter((_, i) => i !== index));
  };

  // آپلود فایل‌ها
  const handleUpload = async () => {
    if (!selectedOffering || selectedFiles.length === 0) {
      return;
    }

    try {
      setUploading(true);
      setUploadError("");
      setUploadSuccess("");

      await uploadOfferingAttachments(selectedOffering.id, selectedFiles);

      setSelectedFiles([]);
      setUploadSuccess("پیوست‌ها با موفقیت بارگذاری شدند.");

      // دریافت مجدد لیست پیوست‌ها
      const result = await getOfferingAttachments(selectedOffering.id);
      setAttachments(result);
    } catch (err: unknown) {
      console.error("Offering attachment upload failed:", err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setUploadError("احراز هویت شما منقضی شده است.");
        } else if (err.response?.status === 413) {
          setUploadError("حجم فایل یا درخواست بیشتر از حد مجاز است.");
        } else {
          setUploadError("بارگذاری پیوست‌ها با خطا مواجه شد.");
        }
      } else if (err instanceof Error) {
        setUploadError(err.message);
      } else {
        setUploadError("بارگذاری فایل‌ها ناموفق بود.");
      }
    } finally {
      setUploading(false);
    }
  };

  // آیکون فایل
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();

    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension ?? "")) {
      return <Image className="h-6 w-6 text-green-600" />;
    }

    if (extension === "pdf") {
      return <FileText className="h-6 w-6 text-red-600" />;
    }

    return <File className="h-6 w-6 text-blue-600" />;
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#F6F6F9] text-[#2F2F38]"
      style={{
        fontFamily: "var(--font-fa)",
      }}
    >
      {/* Header */}
      <header className="border-b border-[#E9E9EF] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold text-yellow-700">مدیریت عرضه</p>

            <h1 className="mt-1 text-2xl font-black">تاریخچه عرضه‌ها</h1>

            <p className="mt-2 text-sm text-neutral-500">
              مشاهده تمام عرضه‌هایی که تاکنون ثبت کرده‌اید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/seller/dashboard")}
            className="shrink-0 rounded-xl border border-[#E9E9EF] bg-white px-4 py-3 text-sm font-bold transition hover:bg-[#F6F6F9]"
          >
            بازگشت به داشبورد
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Summary */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-neutral-500">
                  مجموع عرضه‌ها
                </p>

                <p className="mt-3 text-3xl font-black">
                  {loading ? "..." : offerings.length}
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-xl">
                📦
              </div>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="animate-pulse p-6">
              <div className="h-5 w-40 rounded bg-neutral-200" />

              <div className="mt-6 space-y-4">
                <div className="h-16 rounded-2xl bg-neutral-100" />
                <div className="h-16 rounded-2xl bg-neutral-100" />
                <div className="h-16 rounded-2xl bg-neutral-100" />
              </div>
            </div>
          </section>
        )}

        {/* Empty */}
        {!loading && !error && offerings.length === 0 && (
          <section className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F6F6F9] text-3xl">
              📦
            </div>

            <h2 className="mt-6 text-xl font-black">
              هنوز عرضه‌ای ثبت نکرده‌اید
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-neutral-500">
              بعد از ثبت اولین عرضه، تاریخچه عرضه‌های شما در این بخش نمایش داده
              می‌شود.
            </p>

            <button
              type="button"
              onClick={() => navigate("/customer/create-offering")}
              className="mt-6 rounded-xl bg-[#FF9828] px-6 py-3 text-sm font-black text-white transition hover:bg-[#EF7D00]"
            >
              ثبت عرضه جدید
            </button>
          </section>
        )}

        {/* Offerings */}
        {!loading && !error && offerings.length > 0 && (
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="border-b border-[#F1F1F5] px-6 py-5 sm:px-8">
              <h2 className="font-black">تاریخچه عرضه‌ها</h2>

              <p className="mt-1 text-xs text-neutral-500">
                {offerings.length} عرضه ثبت شده
              </p>
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-right">
                <thead className="bg-[#FAFAFC]">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      محصول
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      مقدار
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      قیمت
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      تاریخ ثبت
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      وضعیت
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-neutral-500">
                      جزئیات
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F1F5]">
                  {offerings.map((offering, index) => {
                    const status = getStatusInfo(offering.status);

                    return (
                      <tr
                        key={`${offering.productName}-${offering.createDate}-${index}`}
                        className="transition hover:bg-[#FAFAFC]"
                      >
                        <td className="px-6 py-5">
                          <div className="font-black">
                            {offering.productName}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-bold">
                            {offering.amount || "-"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span className="font-bold">
                            {formatPrice(offering.price)}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-neutral-600">
                          {formatDate(offering.createDate)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                          >
                            {status.text}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            type="button"
                            onClick={() => setSelectedOffering(offering)}
                            className="rounded-xl bg-[#FF9828] px-4 py-2 text-xs font-black text-white transition hover:bg-[#EF7D00]"
                          >
                            جزئیات
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="divide-y divide-[#F1F1F5] md:hidden">
              {offerings.map((offering, index) => {
                const status = getStatusInfo(offering.status);

                return (
                  <div
                    key={`${offering.productName}-${offering.createDate}-${index}`}
                    className="p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-black">{offering.productName}</h3>

                        <p className="mt-2 text-sm text-neutral-500">
                          مقدار:{" "}
                          <span className="font-bold text-neutral-800">
                            {offering.amount || "-"}
                          </span>
                        </p>

                        <p className="mt-2 text-sm text-neutral-500">
                          قیمت:{" "}
                          <span className="font-bold text-neutral-800">
                            {formatPrice(offering.price)}
                          </span>
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                      >
                        {status.text}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-xl bg-[#FAFAFC] px-4 py-3 text-xs">
                      <span className="text-neutral-500">تاریخ ثبت</span>

                      <span className="font-bold">
                        {formatDate(offering.createDate)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedOffering(offering)}
                      className="mt-4 w-full rounded-xl bg-[#FF9828] px-4 py-3 text-sm font-black text-white transition hover:bg-[#EF7D00]"
                    >
                      مشاهده جزئیات
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Details Modal */}
      {selectedOffering && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOffering(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="offering-details-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F1F1F5] px-6 py-5">
              <div>
                <p className="text-xs font-bold text-yellow-700">
                  اطلاعات عرضه
                </p>

                <h2
                  id="offering-details-title"
                  className="mt-1 text-xl font-black"
                >
                  جزئیات عرضه
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOffering(null)}
                aria-label="بستن"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F6F9] text-xl transition hover:bg-neutral-200"
              >
                ×
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-7 p-6">
              {/* Offering Information */}
              <div>
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-black">
                    {selectedOffering.productName}
                  </h3>

                  {(() => {
                    const status = getStatusInfo(selectedOffering.status);

                    return (
                      <span
                        className={`shrink-0 rounded-full px-3 py-2 text-xs font-bold ${status.className}`}
                      >
                        {status.text}
                      </span>
                    );
                  })()}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="نام محصول"
                    value={selectedOffering.productName}
                  />

                  <DetailItem
                    label="مقدار عرضه"
                    value={selectedOffering.amount || "-"}
                  />

                  <DetailItem
                    label="قیمت"
                    value={formatPrice(selectedOffering.price)}
                  />

                  <DetailItem
                    label="نام کارگزار"
                    value={selectedOffering.supplierBrokerName || "تعیین نشده"}
                  />

                  <DetailItem
                    label="تاریخ ثبت"
                    value={formatDate(selectedOffering.createDate)}
                  />

                  <DetailItem
                    label="ساعت ثبت"
                    value={formatTime(selectedOffering.createDate)}
                  />
                </div>
              </div>

              {/* Attachments */}
              <div className="border-t border-[#F1F1F5] pt-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Paperclip className="h-5 w-5 text-yellow-700" />

                    <h3 className="font-black">پیوست‌های عرضه</h3>

                    <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-bold text-yellow-800">
                      {attachments.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={attachmentsLoading}
                    onClick={async () => {
                      try {
                        setAttachmentsLoading(true);
                        setAttachmentsError("");

                        const result = await getOfferingAttachments(
                          selectedOffering.id,
                        );

                        setAttachments(result);
                      } catch {
                        setAttachmentsError(
                          "بروزرسانی لیست پیوست‌ها ناموفق بود.",
                        );
                      } finally {
                        setAttachmentsLoading(false);
                      }
                    }}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={14}
                      className={attachmentsLoading ? "animate-spin" : ""}
                    />
                    بروزرسانی
                  </button>
                </div>

                {attachmentsLoading ? (
                  <div className="rounded-2xl bg-[#FAFAFC] p-6 text-center text-sm text-neutral-500">
                    در حال دریافت پیوست‌ها...
                  </div>
                ) : attachmentsError ? (
                  <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
                    {attachmentsError}
                  </div>
                ) : attachments.length === 0 ? (
                  <div className="rounded-2xl bg-[#FAFAFC] p-7 text-center">
                    <Paperclip className="mx-auto h-8 w-8 text-neutral-300" />

                    <p className="mt-3 text-sm text-neutral-500">
                      هنوز پیوستی برای این عرضه ثبت نشده است.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#F1F1F5] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {getFileIcon(attachment.fileName)}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-neutral-800">
                              {attachment.fileName}
                            </p>

                            <p className="mt-1 text-xs text-neutral-500">
                              {formatFileSize(attachment.fileSize)}
                              {" · "}
                              {formatDate(attachment.uploadedAt)}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-neutral-100 px-3 py-2 text-xs text-neutral-500">
                          پیوست
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Attachments */}
              <div className="border-t border-[#F1F1F5] pt-6">
                <div className="mb-4 flex items-center gap-2">
                  <Upload className="h-5 w-5 text-yellow-700" />

                  <h3 className="font-black">افزودن پیوست جدید</h3>
                </div>

                <label
                  htmlFor="offering-attachment-input"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 bg-[#FAFAFC] p-7 text-center transition hover:border-yellow-500 hover:bg-yellow-50"
                >
                  <Upload className="mb-3 h-9 w-9 text-yellow-700" />

                  <span className="text-sm font-bold text-neutral-800">
                    برای انتخاب فایل کلیک کنید
                  </span>

                  <span className="mt-2 text-xs text-neutral-500">
                    حداکثر حجم هر فایل: ۲۰ مگابایت
                  </span>

                  <input
                    id="offering-attachment-input"
                    type="file"
                    multiple
                    disabled={uploading}
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>

                {/* Selected Files */}
                {selectedFiles.length > 0 && (
                  <div className="mt-5 space-y-3">
                    <p className="text-sm font-bold text-neutral-700">
                      فایل‌های انتخاب‌شده ({selectedFiles.length})
                    </p>

                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${file.size}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {getFileIcon(file.name)}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                              {file.name}
                            </p>

                            <p className="mt-1 text-xs text-neutral-500">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => removeSelectedFile(index)}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                          title="حذف از لیست انتخاب‌شده‌ها"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Messages */}
                {uploadError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {uploadError}
                  </div>
                )}

                {uploadSuccess && (
                  <div
                    role="status"
                    className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                  >
                    {uploadSuccess}
                  </div>
                )}

                {/* Upload Button */}
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading || selectedFiles.length === 0}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF9828] px-5 py-3 text-sm font-black text-white transition hover:bg-[#EF7D00] disabled:cursor-not-allowed disabled:bg-neutral-300"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      در حال بارگذاری...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      بارگذاری پیوست‌ها
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOffering(null)}
                className="w-full rounded-xl border border-[#E9E9EF] bg-white px-5 py-3 text-sm font-bold transition hover:bg-[#F6F6F9]"
              >
                بستن جزئیات
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
