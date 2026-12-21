"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { authAccessSessionAction } from "@/actions/authentication.actions";
import SignInFormSkeleton from "@/components/auth/SignInFormSkeleton";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { safePostLoginPath } from "@/lib/utils";
import { t } from "@/i18n/t";

/** Opens the portal session after Cloudflare Access has already authenticated the visitor. */
export default function AccessLoginBootstrap() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? searchParams.get("redirect");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await authAccessSessionAction();
      if (cancelled) return;
      if (result.error || !result.data) {
        setError(getApiErrorMessage(result, t("errors.loginAccess")));
        return;
      }
      const target = safePostLoginPath(
        callbackUrl ?? result.data.redirectTo ?? "/routine",
      );
      router.push(target);
      router.refresh();
    })();

    return () => {
      cancelled = true;
    };
  }, [callbackUrl, router]);

  if (error) {
    return (
      <div className="flex w-full flex-1 flex-col px-6 lg:w-1/2">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="sr-only">{t("login.accessDescription")}</p>
      <SignInFormSkeleton />
    </>
  );
}
