import { clsx, type ClassValue } from "clsx";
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
