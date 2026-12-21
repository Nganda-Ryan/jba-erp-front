import { NextResponse, type NextRequest } from "next/server";

import { isAccessAuthMode } from "@/lib/auth/auth-mode";
import { verifyAccessJwtEmail } from "@/lib/auth/verify-access-jwt";
import { isPublicPath } from "@/lib/constants/public-routes";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import {
  decodeSessionClaims,
  isSessionTokenValid,
  SESSION_COOKIE_NAME,
} from "@/lib/session/verify-session-token";

async function assertAccessJwt(req: NextRequest): Promise<NextResponse | null> {
  if (!isAccessAuthMode()) return null;

  const token =
    req.headers.get("cf-access-jwt-assertion")?.trim() ||
    req.cookies.get("CF_Authorization")?.value?.trim() ||
    "";
  try {
    if (!token) {
      throw new Error("Cloudflare Access token missing.");
    }
    await verifyAccessJwtEmail(token);
    return null;
  } catch {
    return new NextResponse("Unauthorized", { status: 401 });
  }
}

export default async function proxy(req: NextRequest) {
  const accessDenied = await assertAccessJwt(req);
  if (accessDenied) return accessDenied;

  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (pathname === "/login" && token) {
      const claims = await decodeSessionClaims(token);
      if (claims) {
        const target = getPostLoginRedirectPath();
        return NextResponse.redirect(new URL(target, req.url));
      }
      const response = NextResponse.next();
      response.cookies.delete(SESSION_COOKIE_NAME);
      return response;
    }
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const claims = await decodeSessionClaims(token);

  if (!claims || !(await isSessionTokenValid(token))) {
    const login = new URL("/login", req.url);
    const returnTo = `${pathname}${search}`;
    if (returnTo !== "/login") {
      login.searchParams.set("callbackUrl", returnTo);
    }
    const response = NextResponse.redirect(login);
    if (token) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*|images).*)"],
};
