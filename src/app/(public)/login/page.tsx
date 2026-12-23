import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import AccessLoginBootstrap from "@/components/auth/AccessLoginBootstrap";
import SignInForm from "@/components/auth/SignInForm";
import SignInFormSkeleton from "@/components/auth/SignInFormSkeleton";
import { endSessionIfAccountInactive } from "@/lib/auth/end-inactive-session";
import { isAccessAuthMode } from "@/lib/auth/auth-mode";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import {
  decodeSessionClaims,
  SESSION_COOKIE_NAME,
} from "@/lib/session/verify-session-token";

export const metadata: Metadata = {
  title: "Connexion | JBA Digital",
  description: "Connexion au portail interne JBA Digital",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<SignInFormSkeleton />}>
      <LoginPageContent />
    </Suspense>
  );
}

async function LoginPageContent() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const session = await decodeSessionClaims(token);
  if (session) {
    const inactive = await endSessionIfAccountInactive();
    if (!inactive) redirect(getPostLoginRedirectPath());
  }

  if (isAccessAuthMode()) {
    return <AccessLoginBootstrap />;
  }

  return <SignInForm />;
}
