const PUBLIC_EXACT = new Set(["/", "/login", "/error-404"]);

export function isPublicPath(pathname: string): boolean {
  const p = pathname.replace(/\/+$/, "") || "/";
  return PUBLIC_EXACT.has(p);
}
