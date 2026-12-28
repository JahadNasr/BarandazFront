import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  File,
  FileText,
  Image,
  Paperclip,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";

import {
  getOfferingAttachments,
  uploadOfferingAttachments,
  type OfferingAttachment,
} from "../../api/offeringAttachmentApi";

/*
 * مدارک/پیوست‌های عرضه — بازطراحی با کلاس‌های دیزاین‌سیستم «تالار حراج» (talar.css)
 * منطق بارگذاری، حذف و آپلود فایل‌ها بدون تغییر حفظ شده است.
 */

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

  // تبدیل حجم فایل به فرمت خوانا (اعداد فارسی)
  function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes.toLocaleString("fa-IR")} بایت`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toLocaleString("fa-IR", {
        maximumFractionDigits: 1,
      })} کیلوبایت`;
    }

    return `${(bytes / (1024 * 1024)).toLocaleString("fa-IR", {
      maximumFractionDigits: 2,
    })} مگابایت`;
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
      return <Image className="ic" style={{ color: "var(--green)" }} />;
    }

    if (extension === "pdf") {
      return <FileText className="ic" style={{ color: "var(--red)" }} />;
    }

    return <File className="ic" style={{ color: "var(--blue)" }} />;
  }

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>جزئیات پیوست‌های عرضه</h1>

          <p>مشاهده و مدیریت فایل‌های پیوست این عرضه</p>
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
        {/* ================= پیوست‌های ثبت‌شده ================= */}

        <section className="panel">
          <div className="panel-head">
            <Paperclip className="ic" />

            <h2>پیوست‌های ثبت‌شده</h2>

            <span className="status-tag st-fill">
              <i></i>
              {attachments.length.toLocaleString("fa-IR")} فایل
            </span>

            <button
              type="button"
              onClick={() => void loadAttachments()}
              disabled={loading}
              className="btn btn-ghost"
              style={{ marginInlineStart: "auto", padding: "7px 13px", fontSize: 11.5 }}
            >
              <RefreshCw
                className="ic-sm"
                style={{
                  animation: loading ? "spin 0.9s linear infinite" : undefined,
                }}
              />
              بروزرسانی
            </button>
          </div>

          {/* بارگذاری */}

          {loading && (
            <div style={{ padding: "46px 0", textAlign: "center" }}>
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
                در حال دریافت پیوست‌ها...
              </p>
            </div>
          )}

          {/* خطا */}

          {!loading && loadError && (
            <div
              style={{
                padding: "34px 18px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div
                className="auth-error"
                style={{ maxWidth: 480, textAlign: "start" }}
              >
                <AlertCircle className="ic" />
                <span>{loadError}</span>
              </div>

              <button
                type="button"
                onClick={() => void loadAttachments()}
                className="btn btn-ghost"
                style={{ marginTop: 8 }}
              >
                <RefreshCw className="ic-sm" />
                تلاش مجدد
              </button>
            </div>
          )}

          {/* خالی */}

          {!loading && !loadError && attachments.length === 0 && (
            <div style={{ padding: "46px 0", textAlign: "center" }}>
              <div
                style={{
                  width: 62,
                  height: 62,
                  margin: "0 auto",
                  borderRadius: 18,
                  background: "var(--navy-soft)",
                  color: "var(--navy)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Paperclip style={{ width: 26, height: 26 }} />
              </div>

              <h3
                style={{
                  marginTop: 16,
                  fontSize: 14,
                  fontWeight: 900,
                  color: "var(--navy)",
                }}
              >
                هنوز هیچ پیوستی برای این عرضه ثبت نشده است.
              </h3>

              <p style={{ marginTop: 6, fontSize: 12, color: "var(--ink2)" }}>
                برای افزودن فایل از بخش پایین استفاده کنید.
              </p>
            </div>
          )}

          {/* جدول پیوست‌ها */}

          {!loading && !loadError && attachments.length > 0 && (
            <div className="tbl-wrap">
              <table className="tbl" style={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    <th>نام فایل</th>
                    <th>حجم</th>
                    <th>تاریخ بارگذاری</th>
                  </tr>
                </thead>

                <tbody>
                  {attachments.map((attachment) => (
                    <tr key={attachment.id}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            minWidth: 220,
                          }}
                        >
                          {getFileIcon(attachment.fileName)}

                          <b style={{ fontSize: 12.8, color: "var(--ink)" }}>
                            {attachment.fileName}
                          </b>
                        </div>
                      </td>

                      <td
                        className="num"
                        style={{ fontSize: 12, color: "var(--ink2)", whiteSpace: "nowrap" }}
                      >
                        {formatFileSize(attachment.fileSize)}
                      </td>

                      <td
                        className="num"
                        style={{
                          fontSize: 12,
                          color: "var(--ink2)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDate(attachment.uploadedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ================= افزودن پیوست ================= */}

        <section className="card">
          <div className="card-h">
            <Upload className="ic" />
            افزودن پیوست جدید
          </div>

          <div
            className="card-b"
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            {/* انتخاب فایل */}

            <label
              htmlFor="attachment-input"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                border: "2px dashed var(--orange-line)",
                background: "var(--orange-soft)",
                borderRadius: "var(--r-md)",
                padding: "26px 18px",
                textAlign: "center",
                cursor: uploading ? "not-allowed" : "pointer",
                opacity: uploading ? 0.6 : 1,
              }}
            >
              <Upload
                className="ic-lg"
                style={{ color: "var(--orange-deep)" }}
              />

              <span
                style={{ fontSize: 13, fontWeight: 800, color: "var(--navy)" }}
              >
                برای انتخاب فایل کلیک کنید
              </span>

              <span style={{ fontSize: 12, color: "var(--ink2)" }}>
                امکان انتخاب چند فایل وجود دارد.
              </span>

              <span style={{ fontSize: 10.8, color: "var(--ink3)" }}>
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
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: "var(--ink)",
                    }}
                  >
                    فایل‌های آماده بارگذاری (
                    <span className="num">
                      {selectedFiles.length.toLocaleString("fa-IR")}
                    </span>
                    )
                  </h3>

                  <button
                    type="button"
                    onClick={clearSelectedFiles}
                    disabled={uploading}
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "var(--red)",
                      cursor: uploading ? "not-allowed" : "pointer",
                      opacity: uploading ? 0.5 : 1,
                    }}
                  >
                    حذف همه
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {selectedFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "10px 12px",
                        background: "var(--bg)",
                        border: "1px solid var(--line-2)",
                        borderRadius: "var(--r-md)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          minWidth: 0,
                        }}
                      >
                        {getFileIcon(file.name)}

                        <div style={{ minWidth: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 12.5,
                              fontWeight: 700,
                              color: "var(--ink)",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {file.name}
                          </p>

                          <p
                            className="num"
                            style={{
                              margin: 0,
                              marginTop: 2,
                              fontSize: 10.8,
                              color: "var(--ink3)",
                            }}
                          >
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSelectedFile(index)}
                        disabled={uploading}
                        title="حذف از لیست"
                        style={{
                          color: "var(--red)",
                          opacity: uploading ? 0.5 : 1,
                          cursor: uploading ? "not-allowed" : "pointer",
                          flex: "none",
                          display: "flex",
                        }}
                      >
                        <Trash2 className="ic" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* خطای آپلود */}

            {uploadError && (
              <div role="alert" className="auth-error">
                <AlertCircle className="ic" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* پیام موفقیت */}

            {success && (
              <div role="status" className="auth-ok">
                <CheckCircle2 className="ic" />
                <span>{success}</span>
              </div>
            )}

            {/* دکمه آپلود */}

            <button
              type="button"
              onClick={() => void handleUpload()}
              disabled={uploading || selectedFiles.length === 0 || !id}
              className="btn btn-primary"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: 12,
                fontSize: 13.5,
                borderRadius: 13,
              }}
            >
              {uploading ? (
                <>
                  <RefreshCw
                    className="ic"
                    style={{ animation: "spin 0.9s linear infinite" }}
                  />
                  در حال بارگذاری...
                </>
              ) : (
                <>
                  <Upload className="ic" />
                  بارگذاری پیوست‌ها
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
