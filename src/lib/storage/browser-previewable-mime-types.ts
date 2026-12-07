/**
 * MIME types commonly rendered inline by Chromium / Firefox / Safari
 * (sans extension ou lecteur externe).
 */
export const BROWSER_PREVIEWABLE_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
] as const;

export type BrowserPreviewableMimeType = (typeof BROWSER_PREVIEWABLE_MIME_TYPES)[number];

const previewableMimeSet = new Set<string>(BROWSER_PREVIEWABLE_MIME_TYPES);

export function isBrowserPreviewableMimeType(mimeType: string): boolean {
  const base = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  return previewableMimeSet.has(base);
}