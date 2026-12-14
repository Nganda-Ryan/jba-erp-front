"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { isTelegramOnboardingSkipped } from "@/components/features/people/OnboardingChecklist";
import { Button } from "@/components/ui/button";
import { useMe } from "@/hooks/useMe";
import { t } from "@/i18n/t";

const DISMISS_KEY = "me.integration.bannerDismissed";

export default function IntegrationBanner() {
  const meQuery = useMe();
  const me = meQuery.data?.error ? null : meQuery.data?.data;
  const [dismissed, setDismissed] = useState(true);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    function sync() {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
      setSkipped(isTelegramOnboardingSkipped());
    }
    sync();
    window.addEventListener("me-integration-changed", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("me-integration-changed", sync);
      window.removeEventListener("focus", sync);
    };
  }, [me?.telegramLinkedAt, me?.org.onboardingCompletedAt]);

  if (!me || !me.isActive || dismissed || skipped) return null;

  const telegramDone = Boolean(me.telegramLinkedAt);
  // Si l’API n’expose pas encore onboardingCompletedAt, le couplage Telegram suffit.
  const onboardingDone =
    me.org.onboardingCompletedAt === undefined
      ? telegramDone
      : Boolean(me.org.onboardingCompletedAt);
  if (telegramDone && onboardingDone) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-3 border-b border-border bg-secondary px-4 py-2 text-sm text-foreground sm:items-center"
    >
      <p className="min-w-0 flex-1">
        {t("me.banner.text")}{" "}
        <Link
          href="/me?tab=telegram"
          className="font-medium underline underline-offset-2"
        >
          {t("me.banner.link")}
        </Link>
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 shrink-0"
        aria-label={t("me.banner.dismiss")}
        onClick={() => {
          sessionStorage.setItem(DISMISS_KEY, "1");
          setDismissed(true);
        }}
      >
        <X className="size-4" aria-hidden />
      </Button>
    </div>
  );
}
