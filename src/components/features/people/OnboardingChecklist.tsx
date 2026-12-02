"use client";

import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCompleteMyOnboarding } from "@/hooks/useMe";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

const SKIP_TELEGRAM_KEY = "me.integration.skipTelegram";

export function isTelegramOnboardingSkipped(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SKIP_TELEGRAM_KEY) === "1";
}

export function markTelegramOnboardingSkipped() {
  sessionStorage.setItem(SKIP_TELEGRAM_KEY, "1");
}

export function OnboardingChecklist({
  me,
  onCoupleTelegram,
  onSkipTelegram,
}: {
  me: MeResponseDto;
  onCoupleTelegram: () => void;
  onSkipTelegram?: () => void;
}) {
  const complete = useCompleteMyOnboarding();
  const [skipOpen, setSkipOpen] = useState(false);
  const telegramLinked = Boolean(me.telegramLinkedAt);
  const onboardingFieldMissing = me.org.onboardingCompletedAt === undefined;
  const onboardingDone = onboardingFieldMissing
    ? false
    : Boolean(me.org.onboardingCompletedAt);
  const skipped = isTelegramOnboardingSkipped();
  const integrationSettled =
    (telegramLinked || skipped) &&
    (onboardingDone || onboardingFieldMissing);

  async function handleComplete() {
    const toastId = toast.loading(t("me.onboarding.completing"));
    const res = await complete.mutateAsync();
    if (res.error) {
      if (res.code === ErrorCode.ONBOARDING_TELEGRAM_REQUIRED) {
        toast.dismiss(toastId);
        setSkipOpen(true);
        return;
      }
      applyApiMutationError({
        res,
        fallbackMessage: t("me.onboarding.completing"),
        toastId,
      });
      return;
    }
    toast.success(t("me.onboarding.completeSuccess"), { id: toastId });
  }

  function confirmSkip() {
    markTelegramOnboardingSkipped();
    setSkipOpen(false);
    window.dispatchEvent(new Event("me-integration-changed"));
    onSkipTelegram?.();
  }

  return (
    <>
      <section className="space-y-3 border-t border-border pt-4">
        <h3 className="text-sm font-semibold">{t("me.onboarding.title")}</h3>
        {integrationSettled ? (
          <p className="text-sm text-muted-foreground">
            {t("me.onboarding.completed")}
          </p>
        ) : (
          <>
            <div className="flex items-start gap-2 text-sm">
              {telegramLinked ? (
                <Check
                  className="mt-0.5 size-4 shrink-0 text-green-600"
                  aria-hidden
                />
              ) : (
                <Circle
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <p className="font-medium">{t("me.onboarding.telegramStep")}</p>
                <p className="text-muted-foreground">
                  {telegramLinked
                    ? t("me.onboarding.telegramDone")
                    : t("me.onboarding.telegramTodo")}
                </p>
                {!telegramLinked ? (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={onCoupleTelegram}>
                      {t("me.onboarding.coupleNow")}
                    </Button>
                    {onboardingFieldMissing ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSkipOpen(true)}
                      >
                        {t("me.onboarding.completeWithoutTelegram")}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
            {!onboardingDone && !onboardingFieldMissing ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={complete.isPending}
                  onClick={() => void handleComplete()}
                >
                  {t("me.onboarding.complete")}
                </Button>
                {!telegramLinked ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={complete.isPending}
                    onClick={() => setSkipOpen(true)}
                  >
                    {t("me.onboarding.completeWithoutTelegram")}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </section>

      <ConfirmDialog
        open={skipOpen}
        onOpenChange={setSkipOpen}
        title={t("me.onboarding.skipConfirmTitle")}
        description={t("me.onboarding.skipConfirmDescription")}
        confirmLabel={t("me.onboarding.completeWithoutTelegram")}
        onConfirm={confirmSkip}
      />
    </>
  );
}
