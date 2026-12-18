"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { isTelegramOnboardingSkipped } from "@/components/features/people/OnboardingChecklist";
import { Button } from "@/components/ui/button";
import { useMe, useTelegramLinkStatus } from "@/hooks/useMe";
import { t } from "@/i18n/t";

const DISMISS_KEY = "me.integration.bannerDismissed";

export default function IntegrationBanner() {
  const meQuery = useMe();
  const me = meQuery.data?.error ? null : meQuery.data?.data;
  const telegramFromMe = Boolean(me?.telegramLinkedAt);
  const statusQuery = useTelegramLinkStatus({
    enabled: Boolean(me) && !telegramFromMe,
  });
  const telegramLinked =
    telegramFromMe ||
    (statusQuery.data?.error
      ? false
      : Boolean(statusQuery.data?.data?.linked));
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
  }, [telegramLinked]);

  if (!me || !me.isActive || dismissed || skipped || telegramLinked) return null;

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
