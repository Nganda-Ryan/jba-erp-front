import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import SignInForm from "@/components/auth/SignInForm";
import SignInFormSkeleton from "@/components/auth/SignInFormSkeleton";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import {
  decodeSessionClaims,
  SESSION_COOKIE_NAME,
} from "@/lib/session/verify-session-token";

export const instant = false;

export const metadata: Metadata = {
  title: "Connexion | JBA Digital",
  description: "Connexion au portail interne JBA Digital",
};

export default async function LoginPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const session = await decodeSessionClaims(token);
  if (session) redirect(getPostLoginRedirectPath());

  return (
    <Suspense fallback={<SignInFormSkeleton />}>
      <SignInForm />
    </Suspense>
  );
}
