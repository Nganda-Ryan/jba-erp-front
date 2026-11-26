import { NextResponse, type NextRequest } from "next/server";

import { isPublicPath } from "@/lib/constants/public-routes";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import {
  decodeSessionClaims,
  isSessionTokenValid,
  SESSION_COOKIE_NAME,
} from "@/lib/session/verify-session-token";

export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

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
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|images).*)"],
};
