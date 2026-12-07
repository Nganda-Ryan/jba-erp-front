import { clsx, type ClassValue } from "clsx";
import { format, isValid, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valide un chemin de redirection post-login (callbackUrl).
 * N’accepte que des chemins internes pour éviter les open redirects.
 */
export function safePostLoginPath(
  raw: string | null,
  fallback = "/dashboard",
): string {
  if (raw == null || raw === "") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("://")) return fallback;
  if (trimmed.includes("..")) return fallback;
  return trimmed.split("#")[0] ?? fallback;
}

export function getInitials(name: string, fallback = "NA"): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase() || fallback;
}

/** Parses an ISO date string (`YYYY-MM-DD`) into a local `Date`. */
export function parseIsoDate(
  value: string | null | undefined,
): Date | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    const date = parseISO(trimmed);
    return isValid(date) ? date : undefined;
  } catch {
    return undefined;
  }
}

/** Formats a `Date` as an ISO date string (`YYYY-MM-DD`) for APIs and URL params. */
export function toIsoDateString(date: Date | null | undefined): string {
  if (!date || !isValid(date)) return "";
  return format(date, "yyyy-MM-dd");
}

/** Formats an ISO date for display (`6 janv. 2026`). */
export function formatShortDate(value: string | null | undefined, fallback = "—"): string {
  const date = parseIsoDate(value);
  if (!date) return fallback;
  return format(date, "d MMM yyyy", { locale: fr });
}

/** Formats a monthly amount in XAF. */
export function formatPriceXaf(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  }).format(amount);
}
