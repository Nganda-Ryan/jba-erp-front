"use client";

import type { ReactNode } from "react";

/**
 * UX gate for a page or block. Parent computes `allowed` (permission and/or owner).
 * Does not replace API 403 — it only avoids a flash of forbidden UI while loading.
 */
export function Guard({
  loaded,
  allowed,
  loading = null,
  fallback = null,
  children,
}: {
  loaded: boolean;
  allowed: boolean;
  loading?: ReactNode;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  if (!loaded) return loading;
  if (!allowed) return fallback;
  return children;
}
