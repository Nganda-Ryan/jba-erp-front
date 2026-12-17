/**
 * Updates the URL query string without a Next.js navigation (no RSC round-trip).
 * Next integrates native history.replaceState with useSearchParams/usePathname.
 */
export function replaceSearchParams(
  pathname: string,
  patch: Record<string, string | null>,
): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) {
    if (!value || (key === "page" && value === "1")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }
  const query = params.toString();
  window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
}
