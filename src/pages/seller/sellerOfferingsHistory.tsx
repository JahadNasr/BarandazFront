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
  ClipboardList,
  File,
  FileText,
  Image,
  PackageOpen,
  Paperclip,
  RefreshCw,
  Trash2,
  Upload,
  X,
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

  // وضعیت‌های Enum بک‌اند — متن وضعیت‌ها حفظ شده و فقط تگ دیزاین‌سیستم اعمال می‌شود
  const getStatusInfo = (status: number | string) => {
    const normalizedStatus = String(status).toLowerCase();

    const statuses: Record<string, { text: string; tagClass: string }> = {
      "0": {
        text: "پیش‌نویس",
        tagClass: "st-done",
      },
      draft: {
        text: "پیش‌نویس",
        tagClass: "st-done",
      },

      "1": {
        text: "در انتظار تأیید ناظر",
        tagClass: "st-fill",
      },
      pendingapproval: {
        text: "در انتظار تأیید ناظر",
        tagClass: "st-fill",
      },

      "2": {
        text: "تأیید شده و آماده عرضه",
        tagClass: "st-fill",
      },
      readyforboard: {
        text: "تأیید شده و آماده عرضه",
        tagClass: "st-fill",
      },

      "3": {
        text: "در حال معامله",
        tagClass: "st-open",
      },
      available: {
        text: "در حال معامله",
        tagClass: "st-open",
      },

      "4": {
        text: "بخشی رزرو شده",
        tagClass: "st-fill",
      },
      partiallyreserved: {
        text: "بخشی رزرو شده",
        tagClass: "st-fill",
      },

      "5": {
        text: "کاملاً رزرو شده",
        tagClass: "st-fill",
      },
      fullyreserved: {
        text: "کاملاً رزرو شده",
        tagClass: "st-fill",
      },

      "6": {
        text: "فروخته شده و تسویه شده",
        tagClass: "st-done",
      },
      sold: {
        text: "فروخته شده و تسویه شده",
        tagClass: "st-done",
      },

      "7": {
        text: "تجمیع شده",
        tagClass: "st-done",
      },
      aggregated: {
        text: "تجمیع شده",
        tagClass: "st-done",
      },

      "8": {
        text: "مهلت عرضه به پایان رسیده",
        tagClass: "st-done",
      },
      expired: {
        text: "مهلت عرضه به پایان رسیده",
        tagClass: "st-done",
      },

      "9": {
        text: "لغو شده",
        tagClass: "st-done",
      },
      canceled: {
        text: "لغو شده",
        tagClass: "st-done",
      },

      "10": {
        text: "نیازمند اصلاح",
        tagClass: "st-fill",
      },
      modificationrquirement: {
        text: "نیازمند اصلاح",
        tagClass: "st-fill",
      },

      "11": {
        text: "تأیید شده توسط کارگزار",
        tagClass: "st-open",
      },
      approvedbybroker: {
        text: "تأیید شده توسط کارگزار",
        tagClass: "st-open",
      },

      "12": {
        text: "رد شده توسط کارگزار",
        tagClass: "st-done",
      },
      rejectedbybroker: {
        text: "رد شده توسط کارگزار",
        tagClass: "st-done",
      },

      "13": {
        text: "در انتظار تأیید کارگزار",
        tagClass: "st-fill",
      },
      pendingtobrokerapproval: {
        text: "در انتظار تأیید کارگزار",
        tagClass: "st-fill",
      },
    };

    return (
      statuses[normalizedStatus] ?? {
        text: "نامشخص",
        tagClass: "st-done",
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
    <div
      style={{
        background: "var(--bg)",
        borderRadius: "var(--r-sm)",
        padding: "12px 14px",
      }}
    >
      <p style={{ fontSize: 11, fontWeight: 700, color: "var(--ink3)" }}>
        {label}
      </p>

      <p
        style={{
          marginTop: 4,
          fontSize: 12.8,
          fontWeight: 800,
          color: "var(--ink)",
          overflowWrap: "anywhere",
        }}
      >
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
      return <Image className="ic" style={{ color: "var(--green)" }} />;
    }

    if (extension === "pdf") {
      return <FileText className="ic" style={{ color: "var(--red)" }} />;
    }

    return <File className="ic" style={{ color: "var(--blue)" }} />;
  };

  return (
    <div className="page">
      {/* ================= سرصفحه ================= */}

      <div className="page-head">
        <div>
          <h1>تاریخچه عرضه‌ها</h1>

          <p>مشاهده تمام عرضه‌هایی که تاکنون ثبت کرده‌اید.</p>
        </div>
      </div>

      {/* خطا */}

      {error && (
        <div
          role="alert"
          className="auth-error"
          style={{ marginBottom: 16, background: "var(--red-soft)" }}
        >
          <span>{error}</span>
        </div>
      )}

      {/* ================= آمار ================= */}

      <section className="stats">
        <div className="stat">
          <span className="stat-ico i-navy">
            <ClipboardList className="ic" />
          </span>

          <span>
            <span className="stat-lbl">مجموع عرضه‌ها</span>

            <div className="stat-val">
              {loading ? "…" : offerings.length.toLocaleString("fa-IR")}
              <small> مورد از ابتدا</small>
            </div>
          </span>
        </div>
      </section>

      {/* Loading */}

      {loading && (
        <div
          style={{
            minHeight: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 38,
                height: 38,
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
              در حال دریافت اطلاعات...
            </p>
          </div>
        </div>
      )}

      {/* Empty */}

      {!loading && !error && offerings.length === 0 && (
        <section className="panel">
          <div
            style={{
              padding: "56px 24px",
              textAlign: "center",
            }}
          >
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
              <PackageOpen style={{ width: 28, height: 28 }} />
            </div>

            <h2
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              هنوز عرضه‌ای ثبت نکرده‌اید
            </h2>

            <p
              style={{
                marginTop: 6,
                fontSize: 12,
                color: "var(--ink2)",
                maxWidth: 420,
                marginInline: "auto",
                lineHeight: 1.9,
              }}
            >
              بعد از ثبت اولین عرضه، تاریخچه عرضه‌های شما در این بخش نمایش داده
              می‌شود.
            </p>

            <button
              type="button"
              onClick={() => navigate("/seller/offerings/create")}
              className="btn btn-primary"
              style={{ marginTop: 18 }}
            >
              <Upload className="ic" />
              ثبت عرضه جدید
            </button>
          </div>
        </section>
      )}

      {/* ================= جدول تاریخچه ================= */}

      {!loading && !error && offerings.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <ClipboardList className="ic" />
            <h2>تاریخچه عرضه‌ها</h2>

            <span style={{ fontSize: 11, color: "var(--ink3)" }}>
              همه عرضه‌های ثبت‌شده شما
            </span>

            <span className="lg" style={{ marginInlineStart: "auto" }}>
              <i></i>
              {offerings.length.toLocaleString("fa-IR")} عرضه ثبت شده
            </span>
          </div>

          <div className="tbl-wrap">
            <table className="tbl" style={{ minWidth: 880 }}>
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>مقدار</th>
                  <th>قیمت</th>
                  <th>تاریخ ثبت</th>
                  <th>وضعیت</th>
                  <th>جزئیات</th>
                </tr>
              </thead>

              <tbody>
                {offerings.map((offering, index) => {
                  const status = getStatusInfo(offering.status);

                  return (
                    <tr
                      key={`${offering.productName}-${offering.createDate}-${index}`}
                    >
                      {/* محصول */}

                      <td className="prod">
                        <b>{offering.productName}</b>
                      </td>

                      {/* مقدار */}

                      <td className="qty">
                        <b>{offering.amount || "-"}</b>
                      </td>

                      {/* قیمت */}

                      <td className="price">
                        <b>{formatPrice(offering.price)}</b>
                        <div className="sub">تومان</div>
                      </td>

                      {/* تاریخ و ساعت ثبت */}

                      <td style={{ whiteSpace: "nowrap" }}>
                        <b style={{ fontSize: 12.3, color: "var(--ink)" }}>
                          {formatDate(offering.createDate)}
                        </b>

                        <div
                          style={{
                            fontSize: 10.5,
                            color: "var(--ink3)",
                            marginTop: 2,
                          }}
                        >
                          ساعت {formatTime(offering.createDate)}
                        </div>
                      </td>

                      {/* وضعیت */}

                      <td>
                        <span className={`status-tag ${status.tagClass}`}>
                          <i></i>
                          {status.text}
                        </span>
                      </td>

                      {/* جزئیات */}

                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedOffering(offering)}
                          className="btn btn-primary"
                          style={{ padding: "7px 13px", fontSize: 11.5 }}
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
        </section>
      )}

      {/* ================= مودال جزئیات و پیوست‌ها ================= */}

      {selectedOffering && (
        <div
          className="fixed inset-0 z-50"
          style={{
            background: "rgba(46,49,89,.45)",
            padding: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setSelectedOffering(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="offering-details-title"
            onClick={(event) => event.stopPropagation()}
            className="panel"
            style={{
              width: "100%",
              maxWidth: 720,
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* سرصفحه مودال */}

            <div className="panel-head">
              <FileText className="ic" />
              <h2 id="offering-details-title">جزئیات عرضه</h2>

              <span style={{ fontSize: 11, color: "var(--ink3)" }}>
                اطلاعات عرضه
              </span>

              <button
                type="button"
                onClick={() => setSelectedOffering(null)}
                aria-label="بستن"
                className="btn btn-ghost"
                style={{
                  marginInlineStart: "auto",
                  padding: "6px 9px",
                }}
              >
                <X className="ic-sm" />
              </button>
            </div>

            <div
              className="card-b"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {/* اطلاعات کلی عرضه */}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <h3
                  style={{
                    fontSize: 15.5,
                    fontWeight: 900,
                    color: "var(--navy)",
                  }}
                >
                  {selectedOffering.productName}
                </h3>

                {(() => {
                  const status = getStatusInfo(selectedOffering.status);

                  return (
                    <span className={`status-tag ${status.tagClass}`}>
                      <i></i>
                      {status.text}
                    </span>
                  );
                })()}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 10,
                }}
              >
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

              {/* پیوست‌های عرضه */}

              <div
                style={{
                  borderTop: "1px solid var(--line-2)",
                  paddingTop: 16,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    marginBottom: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Paperclip className="ic" />

                    <h3 style={{ fontSize: 13, fontWeight: 900 }}>
                      پیوست‌های عرضه
                    </h3>

                    <span className="badge b-src">
                      {attachments.length.toLocaleString("fa-IR")}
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
                    className="btn btn-ghost"
                    style={{ padding: "6px 11px", fontSize: 11.5 }}
                  >
                    <RefreshCw
                      className="ic-sm"
                      style={
                        attachmentsLoading
                          ? { animation: "spin 0.9s linear infinite" }
                          : undefined
                      }
                    />
                    بروزرسانی
                  </button>
                </div>

                {attachmentsLoading ? (
                  <div
                    style={{
                      background: "var(--bg)",
                      borderRadius: "var(--r-md)",
                      padding: 22,
                      textAlign: "center",
                      fontSize: 12.3,
                      color: "var(--ink2)",
                    }}
                  >
                    در حال دریافت پیوست‌ها...
                  </div>
                ) : attachmentsError ? (
                  <div role="alert" className="auth-error">
                    <span>{attachmentsError}</span>
                  </div>
                ) : attachments.length === 0 ? (
                  <div
                    style={{
                      background: "var(--bg)",
                      borderRadius: "var(--r-md)",
                      padding: 26,
                      textAlign: "center",
                    }}
                  >
                    <Paperclip
                      className="ic"
                      style={{ color: "var(--ink3)", margin: "0 auto" }}
                    />

                    <p
                      style={{
                        marginTop: 10,
                        fontSize: 12,
                        color: "var(--ink2)",
                      }}
                    >
                      هنوز پیوستی برای این عرضه ثبت نشده است.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          border: "1px solid var(--line)",
                          borderRadius: "var(--r-md)",
                          padding: "11px 14px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 11,
                            minWidth: 0,
                          }}
                        >
                          {getFileIcon(attachment.fileName)}

                          <div style={{ minWidth: 0 }}>
                            <p
                              style={{
                                fontSize: 12.5,
                                fontWeight: 800,
                                color: "var(--ink)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {attachment.fileName}
                            </p>

                            <p
                              style={{
                                marginTop: 2,
                                fontSize: 10.8,
                                color: "var(--ink3)",
                              }}
                            >
                              {formatFileSize(attachment.fileSize)}
                              {" · "}
                              {formatDate(attachment.uploadedAt)}
                            </p>
                          </div>
                        </div>

                        <span className="badge b-third">پیوست</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* بارگذاری پیوست جدید */}

              <div
                style={{
                  borderTop: "1px solid var(--line-2)",
                  paddingTop: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Upload className="ic" />

                  <h3 style={{ fontSize: 13, fontWeight: 900 }}>
                    افزودن پیوست جدید
                  </h3>
                </div>

                <label
                  htmlFor="offering-attachment-input"
                  style={{
                    marginTop: 12,
                    display: "flex",
                    cursor: "pointer",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    borderRadius: "var(--r-md)",
                    border: "1.5px dashed var(--orange-line)",
                    background: "var(--orange-soft)",
                    padding: 26,
                  }}
                >
                  <Upload
                    className="ic-lg"
                    style={{ color: "var(--orange-deep)", marginBottom: 10 }}
                  />

                  <span
                    style={{
                      fontSize: 12.8,
                      fontWeight: 800,
                      color: "var(--navy)",
                    }}
                  >
                    برای انتخاب فایل کلیک کنید
                  </span>

                  <span
                    style={{
                      marginTop: 4,
                      fontSize: 11,
                      color: "var(--ink2)",
                    }}
                  >
                    حداکثر حجم هر فایل: ۲۰ مگابایت
                  </span>

                  <input
                    id="offering-attachment-input"
                    type="file"
                    multiple
                    disabled={uploading}
                    className="hidden"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </label>

                {/* فایل‌های انتخاب‌شده */}

                {selectedFiles.length > 0 && (
                  <div
                    style={{
                      marginTop: 14,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <p
                      style={{
                        fontSize: 12.3,
                        fontWeight: 800,
                        color: "var(--ink)",
                      }}
                    >
                      فایل‌های انتخاب‌شده (
                      {selectedFiles.length.toLocaleString("fa-IR")})
                    </p>

                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${file.size}-${index}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          border: "1px solid var(--line)",
                          borderRadius: "var(--r-sm)",
                          padding: "9px 12px",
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
                                fontSize: 12.3,
                                fontWeight: 800,
                                color: "var(--ink)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {file.name}
                            </p>

                            <p
                              style={{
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
                          disabled={uploading}
                          onClick={() => removeSelectedFile(index)}
                          style={{ color: "var(--red)", padding: 6 }}
                          title="حذف از لیست انتخاب‌شده‌ها"
                        >
                          <Trash2 className="ic-sm" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* پیام‌های آپلود */}

                {uploadError && (
                  <div
                    role="alert"
                    className="auth-error"
                    style={{ marginTop: 12 }}
                  >
                    <span>{uploadError}</span>
                  </div>
                )}

                {uploadSuccess && (
                  <div
                    role="status"
                    className="auth-ok"
                    style={{ marginTop: 12 }}
                  >
                    <span>{uploadSuccess}</span>
                  </div>
                )}

                {/* دکمه بارگذاری */}

                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading || selectedFiles.length === 0}
                  className="btn btn-primary"
                  style={{
                    marginTop: 14,
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  {uploading ? (
                    <>
                      <RefreshCw
                        className="ic-sm"
                        style={{ animation: "spin 0.9s linear infinite" }}
                      />
                      در حال بارگذاری...
                    </>
                  ) : (
                    <>
                      <Upload className="ic-sm" />
                      بارگذاری پیوست‌ها
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOffering(null)}
                className="btn btn-ghost"
                style={{ width: "100%", justifyContent: "center" }}
              >
                بستن جزئیات
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
