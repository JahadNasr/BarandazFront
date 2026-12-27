import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  File,
  FileText,
  Image,
  Upload,
  RefreshCw,
  Paperclip,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getOfferingAttachments,
  uploadOfferingAttachments,
  type OfferingAttachment,
} from "../../api/offeringAttachmentApi";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function OfferingAttachmentsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // اطلاعات پیوست‌ها
  const [attachments, setAttachments] = useState<OfferingAttachment[]>([]);

  // فایل‌های انتخاب‌شده برای آپلود
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // وضعیت‌ها
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // پیام‌ها
  const [loadError, setLoadError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [success, setSuccess] = useState("");

  // دریافت پیوست‌های عرضه
  const loadAttachments = useCallback(async () => {
    if (!id) {
      setLoadError("شناسه عرضه معتبر نیست.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setLoadError("");

      const result = await getOfferingAttachments(id);

      setAttachments(result);
    } catch (err) {
      console.error("Get offering attachments error:", err);

      setLoadError("دریافت لیست پیوست‌ها با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadAttachments();
  }, [loadAttachments]);

  // انتخاب فایل‌ها
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    setUploadError("");
    setSuccess("");

    if (files.length === 0) return;

    // بررسی حجم فایل‌ها
    const invalidFile = files.find((file) => file.size > MAX_FILE_SIZE);

    if (invalidFile) {
      setUploadError(`حجم فایل ${invalidFile.name} بیشتر از ۲۰ مگابایت است.`);

      event.target.value = "";
      return;
    }

    // بررسی فایل خالی
    const emptyFile = files.find((file) => file.size === 0);

    if (emptyFile) {
      setUploadError(`فایل ${emptyFile.name} خالی است.`);

      event.target.value = "";
      return;
    }

    // اضافه کردن فایل‌ها به لیست
    setSelectedFiles((previous) => [...previous, ...files]);

    // امکان انتخاب مجدد همان فایل
    event.target.value = "";
  }

  // حذف فایل انتخاب‌شده
  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) => previous.filter((_, i) => i !== index));
  }

  // حذف تمام فایل‌های انتخاب‌شده
  function clearSelectedFiles() {
    setSelectedFiles([]);
    setUploadError("");
    setSuccess("");
  }

  // آپلود فایل‌ها
  async function handleUpload() {
    if (!id || selectedFiles.length === 0 || uploading) {
      return;
    }

    try {
      setUploading(true);
      setUploadError("");
      setSuccess("");

      await uploadOfferingAttachments(id, selectedFiles);

      setSelectedFiles([]);

      setSuccess("فایل‌ها با موفقیت بارگذاری شدند.");

      // دریافت مجدد لیست پیوست‌ها
      await loadAttachments();
    } catch (err) {
      console.error("Upload offering attachments error:", err);

      setUploadError(
        err instanceof Error
          ? err.message
          : "بارگذاری فایل‌ها با خطا مواجه شد.",
      );
    } finally {
      setUploading(false);
    }
  }

  // تبدیل حجم فایل به فرمت خوانا
  function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} بایت`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} مگابایت`;
  }

  // نمایش تاریخ
  function formatDate(date: string): string {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "نامشخص";
    }

    return parsedDate.toLocaleString("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // آیکون متناسب با نوع فایل
  function getFileIcon(fileName: string) {
    const extension = fileName.split(".").pop()?.toLowerCase();

    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension ?? "")) {
      return <Image className="w-6 h-6 text-green-600 shrink-0" />;
    }

    if (extension === "pdf") {
      return <FileText className="w-6 h-6 text-red-600 shrink-0" />;
    }

    return <File className="w-6 h-6 text-blue-600 shrink-0" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* عنوان صفحه */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              جزئیات پیوست‌های عرضه
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              مشاهده و مدیریت فایل‌های پیوست این عرضه
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 transition"
          >
            <ArrowRight size={18} />
            بازگشت
          </button>
        </div>

        {/* بخش پیوست‌های ثبت‌شده */}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Paperclip className="text-blue-600" />

              <h2 className="font-bold text-gray-800">پیوست‌های ثبت‌شده</h2>

              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                {attachments.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void loadAttachments()}
              disabled={loading}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              بروزرسانی
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-500">
              <RefreshCw
                size={28}
                className="animate-spin mx-auto mb-3 text-blue-500"
              />
              در حال دریافت پیوست‌ها...
            </div>
          ) : loadError ? (
            <div className="py-10 text-center">
              <AlertCircle size={36} className="mx-auto mb-3 text-red-500" />

              <p className="text-red-500">{loadError}</p>

              <button
                type="button"
                onClick={() => void loadAttachments()}
                className="mt-3 text-blue-600 underline"
              >
                تلاش مجدد
              </button>
            </div>
          ) : attachments.length === 0 ? (
            <div className="py-12 text-center">
              <Paperclip size={42} className="mx-auto text-gray-300 mb-3" />

              <p className="text-gray-500">
                هنوز هیچ پیوستی برای این عرضه ثبت نشده است.
              </p>

              <p className="text-xs text-gray-400 mt-2">
                برای افزودن فایل از بخش پایین استفاده کنید.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {getFileIcon(attachment.fileName)}

                    <div className="min-w-0">
                      <p className="font-medium text-gray-800 truncate">
                        {attachment.fileName}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {formatFileSize(attachment.fileSize)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right sm:text-left text-xs text-gray-500 whitespace-nowrap">
                    {formatDate(attachment.uploadedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* بخش افزودن پیوست */}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-5">
            <Upload className="text-blue-600" />

            <h2 className="font-bold text-gray-800">افزودن پیوست جدید</h2>
          </div>

          {/* انتخاب فایل */}

          <label
            htmlFor="attachment-input"
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 transition
              ${
                uploading
                  ? "border-gray-200 bg-gray-50 cursor-not-allowed"
                  : "border-gray-300 cursor-pointer hover:border-blue-500 hover:bg-blue-50"
              }`}
          >
            <Upload size={36} className="text-blue-500 mb-3" />

            <span className="font-medium text-gray-700">
              برای انتخاب فایل کلیک کنید
            </span>

            <span className="text-sm text-gray-500 mt-2 text-center">
              امکان انتخاب چند فایل وجود دارد.
            </span>

            <span className="text-xs text-gray-400 mt-1">
              حداکثر حجم هر فایل ۲۰ مگابایت است.
            </span>

            <input
              id="attachment-input"
              type="file"
              multiple
              disabled={uploading}
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {/* فایل‌های انتخاب‌شده */}

          {selectedFiles.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-700">
                  فایل‌های آماده بارگذاری ({selectedFiles.length})
                </h3>

                <button
                  type="button"
                  onClick={clearSelectedFiles}
                  disabled={uploading}
                  className="text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  حذف همه
                </button>
              </div>

              <div className="space-y-3">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {getFileIcon(file.name)}

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {file.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      disabled={uploading}
                      className="text-red-500 hover:text-red-700 disabled:opacity-50"
                      title="حذف از لیست"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* خطای آپلود */}

          {uploadError && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-600 text-sm">
              <AlertCircle size={18} className="shrink-0" />
              {uploadError}
            </div>
          )}

          {/* پیام موفقیت */}

          {success && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm">
              <CheckCircle2 size={18} className="shrink-0" />
              {success}
            </div>
          )}

          {/* دکمه آپلود */}

          <button
            type="button"
            onClick={() => void handleUpload()}
            disabled={uploading || selectedFiles.length === 0 || !id}
            className="mt-5 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                در حال بارگذاری...
              </>
            ) : (
              <>
                <Upload size={18} />
                بارگذاری پیوست‌ها
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
