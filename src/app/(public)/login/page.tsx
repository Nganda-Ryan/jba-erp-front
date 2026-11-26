import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import SignInForm from "@/components/auth/SignInForm";
import SignInFormSkeleton from "@/components/auth/SignInFormSkeleton";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import { getServerSessionPayload } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Connexion | JBA Digital",
  description: "Connexion au portail interne JBA Digital",
};

export default async function LoginPage() {
  const session = await getServerSessionPayload();
  if (session) redirect(getPostLoginRedirectPath());

  return (
    <Suspense fallback={<SignInFormSkeleton />}>
      <SignInForm />
    </Suspense>
  );
}
