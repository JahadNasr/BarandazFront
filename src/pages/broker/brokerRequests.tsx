import { useEffect, useState } from "react";
import axios from "axios";
import {
  Check,
  X,
  ClipboardList,
  Edit3,
  Loader2,
  Package,
  User,
  Scale,
  Coins,
  Trash2,
  RefreshCw,
} from "lucide-react";

import {
  getBrokerOfferingRequests,
  approveOfferingRequest,
  sendOfferingToModification,
  type OfferingRequest,
} from "../../api/brokerRequestsApi";

type ActionType = "approve" | "reject" | "modification" | "delete" | null;

export default function BrokerRequests() {
  const [requests, setRequests] = useState<OfferingRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedRequest, setSelectedRequest] =
    useState<OfferingRequest | null>(null);

  const [actionType, setActionType] = useState<ActionType>(null);

  const [modificationMessage, setModificationMessage] = useState("");

  const [actionLoading, setActionLoading] = useState(false);

  const [actionError, setActionError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadRequests();
  }, []);

  /* =========================================================
     LOAD REQUESTS
  ========================================================= */

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      const userId = localStorage.getItem("userId");

      if (!userId) {
        setError("شناسه کاربر پیدا نشد. لطفاً دوباره وارد حساب شوید.");
        return;
      }

      const data = await getBrokerOfferingRequests(userId);

      setRequests(data);
    } catch (err: unknown) {
      console.error("Broker requests loading failed:", err);

      setError(
        getErrorMessage(err, "دریافت درخواست‌های عرضه با خطا مواجه شد."),
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     OPEN ACTION
  ========================================================= */

  function openAction(
    request: OfferingRequest,
    type: Exclude<ActionType, null>,
  ) {
    setSelectedRequest(request);
    setActionType(type);
    setActionError("");
    setSuccessMessage("");

    if (type === "modification") {
      setModificationMessage("");
    }
  }

  /* =========================================================
     CLOSE ACTION
  ========================================================= */

  function closeAction() {
    if (actionLoading) return;

    setSelectedRequest(null);
    setActionType(null);
    setModificationMessage("");
    setActionError("");
  }

  /* =========================================================
     APPROVE
  ========================================================= */

  async function handleApprove() {
    if (!selectedRequest) return;

    const userId = localStorage.getItem("userId");

    if (!userId) {
      setActionError("شناسه کاربر پیدا نشد. لطفاً دوباره وارد حساب شوید.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await approveOfferingRequest(userId, selectedRequest.offeringId);

      setSuccessMessage("درخواست عرضه با موفقیت تأیید شد.");

      setRequests((current) =>
        current.filter(
          (item) => item.offeringId !== selectedRequest.offeringId,
        ),
      );

      setSelectedRequest(null);
      setActionType(null);
    } catch (err: unknown) {
      console.error("Approve offering request failed:", err);

      setActionError(getErrorMessage(err, "تأیید درخواست با خطا مواجه شد."));
    } finally {
      setActionLoading(false);
    }
  }

  /* =========================================================
     REJECT
  ========================================================= */

  async function handleReject() {
    if (!selectedRequest) return;

    /*
     * در Controller فعلی بک‌اند endpoint مربوط به Reject وجود ندارد.
     *
     * بنابراین فعلاً هیچ درخواست HTTP جعلی ارسال نمی‌کنیم.
     *
     * وقتی endpoint واقعی را در بک‌اند اضافه کردی،
     * این قسمت را وصل می‌کنیم.
     */

    setActionError(
      "عملیات رد درخواست هنوز در API کارگزار در بک‌اند پیاده‌سازی نشده است.",
    );
  }

  /* =========================================================
     MODIFICATION
  ========================================================= */

  async function handleModificationRequest() {
    if (!selectedRequest) return;

    const message = modificationMessage.trim();

    if (!message) {
      setActionError("لطفاً توضیحات اصلاح مورد نیاز را وارد کنید.");
      return;
    }

    const brokerUserId = localStorage.getItem("userId");

    if (!brokerUserId) {
      setActionError("شناسه کاربر پیدا نشد. لطفاً دوباره وارد حساب شوید.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await sendOfferingToModification(
        selectedRequest.supplierId,
        brokerUserId,
        selectedRequest.offeringId,
        message,
      );

      setSuccessMessage("درخواست اصلاح با موفقیت برای تأمین‌کننده ارسال شد.");

      setRequests((current) =>
        current.filter(
          (item) => item.offeringId !== selectedRequest.offeringId,
        ),
      );

      setSelectedRequest(null);
      setActionType(null);
      setModificationMessage("");
    } catch (err: unknown) {
      console.error("Send offering to modification failed:", err);

      setActionError(
        getErrorMessage(err, "ارسال درخواست اصلاح با خطا مواجه شد."),
      );
    } finally {
      setActionLoading(false);
    }
  }

  /* =========================================================
     DELETE
  ========================================================= */

  async function handleDelete() {
    if (!selectedRequest) return;

    /*
     * در Controller فعلی بک‌اند endpoint مربوط به حذف عرضه
     * وجود ندارد.
     */

    setActionError(
      "عملیات حذف عرضه هنوز در API کارگزار در بک‌اند پیاده‌سازی نشده است.",
    );
  }

  /* =========================================================
     FORMATTERS
  ========================================================= */

  /*
   * ID ها و مقادیر string را به number تبدیل نمی‌کنیم.
   */

  const formatId = (value: string) => {
    return value;
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("fa-IR").format(value);
  };

  const formatWeight = (value: string, unit: string) => {
    return `${value}${unit ? ` ${unit}` : ""}`;
  };

  return (
    <div className="page">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="page-head">
        <div>
          <h1>درخواست‌های عرضه</h1>

          <p>درخواست‌های ارسال‌شده برای بررسی کارگزار</p>

          <div className="mech-chips">
            <span className="mech-chip">
              <ClipboardList className="ic" />
              درخواست‌های در انتظار بررسی:{" "}
              <b className="num">
                {loading ? "…" : requests.length.toLocaleString("fa-IR")}
              </b>
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================
          SUCCESS
      ===================================================== */}

      {successMessage && (
        <div className="auth-ok" style={{ marginBottom: 16 }}>
          <Check className="ic" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div
          className="auth-error"
          style={{ marginBottom: 16, alignItems: "center" }}
        >
          <span style={{ flex: 1 }}>{error}</span>

          <button
            type="button"
            onClick={loadRequests}
            className="btn btn-primary"
            style={{ padding: "7px 13px" }}
          >
            <RefreshCw className="ic" />
            تلاش مجدد
          </button>
        </div>
      )}

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && !error && (
        <section className="panel">
          <div style={{ padding: "46px 0", textAlign: "center" }}>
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
        </section>
      )}

      {/* =====================================================
          EMPTY
      ===================================================== */}

      {!loading && !error && requests.length === 0 && (
        <section className="panel">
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
              <ClipboardList style={{ width: 28, height: 28 }} />
            </div>

            <h3
              style={{
                marginTop: 16,
                fontSize: 14.5,
                fontWeight: 900,
                color: "var(--navy)",
              }}
            >
              درخواست جدیدی وجود ندارد
            </h3>

            <p style={{ marginTop: 6, fontSize: 12.3, color: "var(--ink2)" }}>
              در حال حاضر هیچ عرضه‌ای برای بررسی شما ارسال نشده است.
            </p>
          </div>
        </section>
      )}

      {/* =====================================================
          REQUESTS
      ===================================================== */}

      {!loading && !error && requests.length > 0 && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {requests.map((request) => (
            <RequestCard
              key={request.offeringId}
              request={request}
              formatPrice={formatPrice}
              formatWeight={formatWeight}
              formatId={formatId}
              onApprove={() => openAction(request, "approve")}
              onReject={() => openAction(request, "reject")}
              onModification={() => openAction(request, "modification")}
              onDelete={() => openAction(request, "delete")}
            />
          ))}
        </div>
      )}

      {/* =====================================================
          ACTION MODAL
      ===================================================== */}

      {selectedRequest && actionType && (
        <ActionModal
          request={selectedRequest}
          actionType={actionType}
          modificationMessage={modificationMessage}
          setModificationMessage={setModificationMessage}
          actionError={actionError}
          loading={actionLoading}
          onClose={closeAction}
          onApprove={handleApprove}
          onReject={handleReject}
          onModification={handleModificationRequest}
          onDelete={handleDelete}
          formatPrice={formatPrice}
        />
      )}
    </div>
  );
}

/* =========================================================
   REQUEST CARD
========================================================= */

function RequestCard({
  request,
  formatPrice,
  formatWeight,
  formatId,
  onApprove,
  onModification,
}: {
  request: OfferingRequest;
  formatPrice: (value: number) => string;
  formatWeight: (value: string, unit: string) => string;
  formatId: (value: string) => string;
  onApprove: () => void;
  onReject: () => void;
  onModification: () => void;
  onDelete: () => void;
}) {
  return (
    <section className="panel">
      {/* HEADER */}

      <div className="panel-head">
        <Package className="ic" />

        <h2>{request.productName || "محصول نامشخص"}</h2>

        <span style={{ fontSize: 11, color: "var(--ink3)" }}>
          شناسه عرضه: <span dir="ltr">#{formatId(request.offeringId)}</span>
        </span>

        <span
          className="status-tag st-fill"
          style={{ marginInlineStart: "auto" }}
        >
          <i></i>
          در انتظار بررسی
        </span>
      </div>

      {/* INFORMATION */}

      <div
        style={{
          padding: 16,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 12,
        }}
      >
        <InfoBox
          icon={<Package className="ic-sm" />}
          label="محصول"
          value={request.productName || "-"}
        />

        <InfoBox
          icon={<Scale className="ic-sm" />}
          label="مقدار"
          value={formatWeight(request.totalWeight, request.unitOfMeasure)}
        />

        <InfoBox
          icon={<Coins className="ic-sm" />}
          label="قیمت پایه"
          value={`${formatPrice(request.basePrice)} تومان`}
        />

        <InfoBox
          icon={<User className="ic-sm" />}
          label="شناسه تأمین‌کننده"
          value={`#${formatId(request.supplierId)}`}
        />
      </div>

      {/* IDS */}

      <div
        style={{
          padding: "0 16px 16px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 12,
        }}
      >
        <div
          style={{
            background: "var(--bg)",
            borderRadius: "var(--r-md)",
            padding: "11px 15px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <span
            style={{ fontSize: 11.5, fontWeight: 700, color: "var(--ink3)" }}
          >
            شناسه محصول
          </span>

          <b
            dir="ltr"
            className="num"
            style={{
              color: "var(--navy)",
              fontWeight: 800,
              fontSize: 12.5,
              wordBreak: "break-all",
              textAlign: "left",
            }}
          >
            #{formatId(request.productId)}
          </b>
        </div>

        <div
          style={{
            background: "var(--bg)",
            borderRadius: "var(--r-md)",
            padding: "11px 15px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <span
            style={{ fontSize: 11.5, fontWeight: 700, color: "var(--ink3)" }}
          >
            شناسه عرضه
          </span>

          <b
            dir="ltr"
            className="num"
            style={{
              color: "var(--navy)",
              fontWeight: 800,
              fontSize: 12.5,
              wordBreak: "break-all",
              textAlign: "left",
            }}
          >
            #{formatId(request.offeringId)}
          </b>
        </div>
      </div>

      {/* ACTIONS */}

      <div
        style={{
          borderTop: "1px solid var(--line-2)",
          background: "var(--bg)",
          padding: 16,
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        {/* تأیید درخواست */}

        <button
          type="button"
          onClick={onApprove}
          className="btn btn-primary"
        >
          <Check className="ic" />
          تأیید درخواست
        </button>

        {/* درخواست اصلاح */}

        <button
          type="button"
          onClick={onModification}
          className="btn btn-ghost"
        >
          <Edit3 className="ic" />
          درخواست اصلاح
        </button>
      </div>
    </section>
  );
}

/* =========================================================
   INFO BOX
========================================================= */

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        background: "var(--bg)",
        borderRadius: "var(--r-md)",
        padding: "13px 15px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          color: "var(--ink3)",
          fontSize: 11.5,
          fontWeight: 700,
        }}
      >
        {icon}

        <span>{label}</span>
      </div>

      <p
        style={{
          marginTop: 7,
          fontSize: 13,
          fontWeight: 800,
          color: "var(--ink)",
          wordBreak: "break-all",
        }}
      >
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   ACTION MODAL
========================================================= */

function ActionModal({
  request,
  actionType,
  modificationMessage,
  setModificationMessage,
  actionError,
  loading,
  onClose,
  onApprove,
  onReject,
  onModification,
  onDelete,
  formatPrice,
}: {
  request: OfferingRequest;
  actionType: Exclude<ActionType, null>;
  modificationMessage: string;
  setModificationMessage: (value: string) => void;
  actionError: string;
  loading: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onModification: () => void;
  onDelete: () => void;
  formatPrice: (value: number) => string;
}) {
  const isApprove = actionType === "approve";

  const isReject = actionType === "reject";

  const isModification = actionType === "modification";

  const isDelete = actionType === "delete";

  return (
    <div
      className="modal-back open"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="modal">
        {/* HEADER */}

        <div className="m-head">
          <span className="m-ico">
            {isApprove && <Check className="ic" />}

            {isReject && <X className="ic" />}

            {isModification && <Edit3 className="ic" />}

            {isDelete && <Trash2 className="ic" />}
          </span>

          <span>
            <b>
              {isApprove && "تأیید درخواست عرضه"}

              {isReject && "رد درخواست عرضه"}

              {isModification && "اصلاح عرضه"}

              {isDelete && "حذف عرضه"}
            </b>

            <small>
              {request.productName} — عرضه #
              <span dir="ltr">{request.offeringId}</span>
            </small>
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="m-close"
          >
            <X className="ic" />
          </button>
        </div>

        {/* CONTENT */}

        <div className="m-body">
          {/* SUMMARY */}

          <div className="m-sum">
            <div className="kv">
              <span>قیمت پایه</span>

              <b>{formatPrice(request.basePrice)} تومان</b>
            </div>

            <div className="kv">
              <span>مقدار</span>

              <b>
                {request.totalWeight} {request.unitOfMeasure}
              </b>
            </div>
          </div>

          {/* APPROVE */}

          {isApprove && (
            <div className="auth-ok" style={{ marginBottom: 14 }}>
              <Check className="ic" />

              <span>
                با تأیید این درخواست، عرضه برای ادامه فرآیند تأیید خواهد شد.
              </span>
            </div>
          )}

          {/* REJECT */}

          {isReject && (
            <div className="auth-error" style={{ marginBottom: 14 }}>
              <X className="ic" />

              <span>
                آیا مطمئن هستید که می‌خواهید این درخواست عرضه را رد کنید؟
              </span>
            </div>
          )}

          {/* MODIFICATION */}

          {isModification && (
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: "var(--ink)",
                }}
              >
                توضیحات اصلاح مورد نیاز
              </label>

              <p style={{ marginTop: 4, fontSize: 11.3, color: "var(--ink3)" }}>
                دقیقاً توضیح دهید چه بخشی از عرضه باید اصلاح شود.
              </p>

              <textarea
                value={modificationMessage}
                onChange={(event) => setModificationMessage(event.target.value)}
                disabled={loading}
                rows={6}
                maxLength={1000}
                placeholder="توضیحات اصلاح..."
                style={{
                  marginTop: 12,
                  width: "100%",
                  resize: "none",
                  border: "1.5px solid var(--line)",
                  borderRadius: "var(--r-md)",
                  background: "var(--bg)",
                  padding: "11px 14px",
                  fontSize: 13,
                  lineHeight: 1.9,
                  fontFamily: "inherit",
                  color: "var(--ink)",
                  outline: "none",
                  opacity: loading ? 0.6 : 1,
                }}
              />

              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 11,
                  color: "var(--ink3)",
                }}
              >
                <span>توضیحات اصلاح عرضه</span>

                <span className="num" dir="ltr">
                  {modificationMessage.length}/1000
                </span>
              </div>
            </div>
          )}

          {/* DELETE */}

          {isDelete && (
            <div className="auth-error" style={{ marginBottom: 14 }}>
              <Trash2 className="ic" />

              <span>
                آیا مطمئن هستید که می‌خواهید این عرضه را حذف کنید؟
                <br />
                عملیات حذف عرضه بعد از پیاده‌سازی endpoint مربوطه در بک‌اند فعال
                خواهد شد.
              </span>
            </div>
          )}

          {/* ERROR */}

          {actionError && (
            <div className="auth-error">
              <span>{actionError}</span>
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="m-foot">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="btn btn-ghost"
          >
            انصراف
          </button>

          {/* APPROVE */}

          {isApprove && (
            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="btn btn-primary"
            >
              {loading && (
                <Loader2
                  className="ic"
                  style={{ animation: "spin 0.9s linear infinite" }}
                />
              )}
              تأیید درخواست
            </button>
          )}

          {/* REJECT */}

          {isReject && (
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="btn btn-ghost"
            >
              رد درخواست
            </button>
          )}

          {/* MODIFICATION */}

          {isModification && (
            <button
              type="button"
              disabled={loading || !modificationMessage.trim()}
              onClick={onModification}
              className="btn btn-primary"
            >
              ارسال درخواست اصلاح
            </button>
          )}

          {/* DELETE */}

          {isDelete && (
            <button
              type="button"
              disabled={loading}
              onClick={onDelete}
              className="btn btn-ghost"
            >
              <Trash2 className="ic" />
              حذف عرضه
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ERROR
========================================================= */

function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    return (
      err.response?.data?.message ??
      err.response?.data?.error?.message ??
      fallback
    );
  }

  if (err instanceof Error) {
    return err.message;
  }

  return fallback;
}
