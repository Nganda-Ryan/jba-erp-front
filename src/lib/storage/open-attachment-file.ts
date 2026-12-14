/**
 * Opens a short-lived signed attachment URL in a new tab (inline PDF/image) or as a download.
 */
export function openAttachmentFile(url: string): void {
  const tab = window.open(url, "_blank", "noopener,noreferrer");
  if (tab) return;
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
