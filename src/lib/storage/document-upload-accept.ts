import type { Accept } from "react-dropzone";

export const DEFAULT_DOCUMENT_UPLOAD_ACCEPT: Accept = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
  "text/plain": [".txt"],
  "text/csv": [".csv"],
};

export const PDF_ONLY_UPLOAD_ACCEPT: Accept = {
  "application/pdf": [".pdf"],
};

/** Aligné sur `attachments.service` (core-api). */
export const DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES = 10 * 1024 * 1024;