import api from "./axios";

export interface OfferingAttachment {
  id: string;
  offeringId: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

interface ApiErrorResponse {
  isSuccess?: boolean;
  isFailure?: boolean;
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string>;
  };
  value?: unknown;
}

function validateOfferingId(offeringId: string | number): string {
  const id = String(offeringId).trim();

  // بک‌اند برای OfferingId از long استفاده می‌کند.
  if (!/^\d+$/.test(id)) {
    throw new Error(`شناسه عرضه معتبر نیست: ${id}. شناسه باید عددی باشد.`);
  }

  return id;
}

function unwrapResult<T>(data: unknown): T {
  const result = data as ApiErrorResponse;

  if (result?.isSuccess === false || result?.isFailure === true) {
    throw new Error(result.error?.message ?? "عملیات با خطا مواجه شد.");
  }

  if (
    result &&
    typeof result === "object" &&
    "value" in result &&
    result.value !== undefined
  ) {
    return result.value as T;
  }

  return data as T;
}

export async function getOfferingAttachments(
  offeringId: string | number,
): Promise<OfferingAttachment[]> {
  const id = validateOfferingId(offeringId);

  const response = await api.get(
    `/Offerings/attachments/${encodeURIComponent(id)}`,
  );

  return unwrapResult<OfferingAttachment[]>(response.data);
}

export async function uploadOfferingAttachments(
  offeringId: string | number,
  files: File[],
): Promise<void> {
  const id = validateOfferingId(offeringId);

  if (files.length === 0) {
    throw new Error("حداقل یک فایل انتخاب کنید.");
  }

  const maxFileSize = 20 * 1024 * 1024;

  const invalidFile = files.find(
    (file) => file.size === 0 || file.size > maxFileSize,
  );

  if (invalidFile) {
    throw new Error(`حجم فایل ${invalidFile.name} نامعتبر است.`);
  }

  const formData = new FormData();

  formData.append("OfferingId", id);

  files.forEach((file) => {
    formData.append("Files", file);
  });

  const response = await api.post("/Offerings/offering/attachment", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  unwrapResult(response.data);
}
