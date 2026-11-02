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
    <div className="mx-auto max-w-[1450px] px-5 pb-10 pt-8 lg:px-10">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#facc15] text-[#171717]">
              <ClipboardList className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-2xl font-black sm:text-3xl">
                درخواست‌های عرضه
              </h1>

              <p className="mt-1 text-sm text-neutral-500">
                درخواست‌های ارسال‌شده برای بررسی کارگزار
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e5e5e0] bg-white px-5 py-3 shadow-sm">
          <p className="text-xs font-bold text-neutral-400">
            درخواست‌های در انتظار بررسی
          </p>

          <p className="mt-1 text-xl font-black">{requests.length}</p>
        </div>
      </div>

      {/* =====================================================
          SUCCESS
      ===================================================== */}

      {successMessage && (
        <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-bold text-green-700">
          {successMessage}
        </div>
      )}

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
          <p className="text-sm font-bold text-red-700">{error}</p>

          <button
            type="button"
            onClick={loadRequests}
            className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (
        <div className="mt-8 flex min-h-[350px] items-center justify-center rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
          <div className="text-center">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#eab308]" />

            <p className="mt-4 text-sm font-bold text-neutral-500">
              در حال دریافت درخواست‌ها...
            </p>
          </div>
        </div>
      )}

      {/* =====================================================
          EMPTY
      ===================================================== */}

      {!loading && !error && requests.length === 0 && (
        <div className="mt-8 rounded-3xl border border-[#e5e5e0] bg-white px-6 py-20 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f5f2]">
            <ClipboardList className="h-8 w-8 text-neutral-300" />
          </div>

          <h2 className="mt-5 text-lg font-black">درخواست جدیدی وجود ندارد</h2>

          <p className="mt-2 text-sm text-neutral-500">
            در حال حاضر هیچ عرضه‌ای برای بررسی شما ارسال نشده است.
          </p>
        </div>
      )}

      {/* =====================================================
          REQUESTS
      ===================================================== */}

      {!loading && !error && requests.length > 0 && (
        <div className="mt-8 grid gap-5">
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
  onReject,
  onModification,
  onDelete,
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
    <section className="overflow-hidden rounded-3xl border border-[#e5e5e0] bg-white shadow-sm">
      {/* HEADER */}

      <div className="flex flex-col gap-4 border-b border-[#eeeeea] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#171717] text-[#facc15]">
            <Package className="h-6 w-6" />
          </div>

          <div>
            <h2 className="text-lg font-black">
              {request.productName || "محصول نامشخص"}
            </h2>

            <p dir="ltr" className="mt-1 text-left text-xs text-neutral-400">
              شناسه عرضه: #{formatId(request.offeringId)}
            </p>
          </div>
        </div>

        <span className="w-fit rounded-full bg-yellow-100 px-4 py-2 text-xs font-black text-yellow-800">
          در انتظار بررسی
        </span>
      </div>

      {/* INFORMATION */}

      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <InfoBox
          icon={<Package className="h-4 w-4" />}
          label="محصول"
          value={request.productName || "-"}
        />

        <InfoBox
          icon={<Scale className="h-4 w-4" />}
          label="مقدار"
          value={formatWeight(request.totalWeight, request.unitOfMeasure)}
        />

        <InfoBox
          icon={<Coins className="h-4 w-4" />}
          label="قیمت پایه"
          value={`${formatPrice(request.basePrice)} ریال`}
        />

        <InfoBox
          icon={<User className="h-4 w-4" />}
          label="شناسه تأمین‌کننده"
          value={`#${formatId(request.supplierId)}`}
        />
      </div>

      {/* IDS */}

      <div className="grid gap-4 px-6 pb-5 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#fafaf8] px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-neutral-400">
              شناسه محصول
            </span>

            <span
              dir="ltr"
              className="max-w-[70%] break-all text-left text-sm font-black text-neutral-700"
            >
              #{formatId(request.productId)}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#fafaf8] px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-neutral-400">
              شناسه عرضه
            </span>

            <span
              dir="ltr"
              className="max-w-[70%] break-all text-left text-sm font-black text-neutral-700"
            >
              #{formatId(request.offeringId)}
            </span>
          </div>
        </div>
      </div>

      {/* ACTIONS */}

      {/* Actions */}
      <div className="border-t border-[#eeeeea] bg-[#fafaf8] p-5">
        <div className="flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
          {/* تأیید درخواست */}
          <button
            type="button"
            onClick={onApprove}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#facc15] px-6 py-3 text-sm font-black text-black transition hover:bg-[#eab308]"
          >
            <Check className="h-4 w-4" />
            تأیید درخواست
          </button>

          {/* درخواست اصلاح */}
          <button
            type="button"
            onClick={onModification}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm font-black text-orange-700 transition hover:bg-orange-100"
          >
            <Edit3 className="h-4 w-4" />
            درخواست اصلاح
          </button>
        </div>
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
    <div className="rounded-2xl bg-[#fafaf8] p-4">
      <div className="flex items-center gap-2 text-neutral-400">
        {icon}

        <span className="text-xs font-bold">{label}</span>
      </div>

      <p className="mt-3 break-all text-sm font-black text-neutral-800">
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* HEADER */}

        <div className="border-b border-[#eeeeea] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">
                {isApprove && "تأیید درخواست عرضه"}

                {isReject && "رد درخواست عرضه"}

                {isModification && "اصلاح عرضه"}

                {isDelete && "حذف عرضه"}
              </h2>

              <p className="mt-2 text-sm text-neutral-500">
                {request.productName} — عرضه #
                <span dir="ltr">{request.offeringId}</span>
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f5f2] text-neutral-500 transition hover:bg-neutral-200 disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* CONTENT */}

        <div className="p-6">
          {/* SUMMARY */}

          <div className="rounded-2xl bg-[#fafaf8] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-bold text-neutral-500">
                قیمت پایه
              </span>

              <span className="text-sm font-black">
                {formatPrice(request.basePrice)} ریال
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-sm font-bold text-neutral-500">مقدار</span>

              <span dir="ltr" className="text-left text-sm font-black">
                {request.totalWeight} {request.unitOfMeasure}
              </span>
            </div>
          </div>

          {/* APPROVE */}

          {isApprove && (
            <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
              <p className="text-sm leading-7 text-green-800">
                با تأیید این درخواست، عرضه برای ادامه فرآیند تأیید خواهد شد.
              </p>
            </div>
          )}

          {/* REJECT */}

          {isReject && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm leading-7 text-red-800">
                آیا مطمئن هستید که می‌خواهید این درخواست عرضه را رد کنید؟
              </p>
            </div>
          )}

          {/* MODIFICATION */}

          {isModification && (
            <div className="mt-5">
              <label className="block text-sm font-black text-neutral-700">
                توضیحات اصلاح مورد نیاز
              </label>

              <p className="mt-1 text-xs text-neutral-400">
                دقیقاً توضیح دهید چه بخشی از عرضه باید اصلاح شود.
              </p>

              <textarea
                value={modificationMessage}
                onChange={(event) => setModificationMessage(event.target.value)}
                disabled={loading}
                rows={6}
                maxLength={1000}
                placeholder="توضیحات اصلاح..."
                className="mt-4 w-full resize-none rounded-2xl border border-[#e5e5e0] bg-[#fafaf8] px-4 py-3 text-sm leading-7 outline-none transition placeholder:text-neutral-400 focus:border-[#facc15] focus:ring-2 focus:ring-[#facc15]/20 disabled:opacity-60"
              />

              <div className="mt-2 flex justify-between">
                <span className="text-xs text-neutral-400">
                  توضیحات اصلاح عرضه
                </span>

                <span className="text-xs text-neutral-400">
                  {modificationMessage.length}/1000
                </span>
              </div>
            </div>
          )}

          {/* DELETE */}

          {isDelete && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm leading-7 text-red-800">
                آیا مطمئن هستید که می‌خواهید این عرضه را حذف کنید؟
              </p>

              <p className="mt-2 text-xs text-red-600">
                عملیات حذف عرضه بعد از پیاده‌سازی endpoint مربوطه در بک‌اند فعال
                خواهد شد.
              </p>
            </div>
          )}

          {/* ERROR */}

          {actionError && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-700">
              {actionError}
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex flex-col-reverse gap-3 border-t border-[#eeeeea] bg-[#fafaf8] p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-[#e5e5e0] bg-white px-5 py-3 text-sm font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            انصراف
          </button>

          {/* APPROVE */}

          {isApprove && (
            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-black text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              تأیید درخواست
            </button>
          )}

          {/* REJECT */}

          {isReject && (
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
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
