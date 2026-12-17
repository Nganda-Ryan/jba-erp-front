"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DrawerCoupleTelegram } from "@/components/features/me/DrawerCoupleTelegram";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useUnlinkTelegram } from "@/hooks/useMe";
import { t } from "@/i18n/t";
import { formatBusinessDateTime } from "@/lib/time";

type MeTelegramProfile = {
  telegramLinkedAt?: string | null;
  telegramUsername?: string | null;
  timezone?: string | null;
};

export function MeTelegramSection({
  me,
  coupleOpen,
  onCoupleOpenChange,
}: {
  me: MeTelegramProfile;
  coupleOpen?: boolean;
  onCoupleOpenChange?: (open: boolean) => void;
}) {
  const [internalCoupleOpen, setInternalCoupleOpen] = useState(false);
  const [unlinkOpen, setUnlinkOpen] = useState(false);
  const coupleDrawerOpen = coupleOpen ?? internalCoupleOpen;
  const setCoupleDrawerOpen = onCoupleOpenChange ?? setInternalCoupleOpen;
  const unlink = useUnlinkTelegram();
  const telegramLinked = Boolean(me.telegramLinkedAt);
  const linkedLabel = me.telegramLinkedAt
    ? t("me.telegram.linkedOn", undefined, {
        date: formatBusinessDateTime(
          me.telegramLinkedAt,
          me.timezone ?? "UTC",
        ),
      })
    : null;

  async function confirmUnlink() {
    const toastId = toast.loading(t("me.telegram.unlinking"));
    const res = await unlink.mutateAsync();
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("me.telegram.unlinking"),
        toastId,
      });
      return;
    }
    toast.success(t("me.telegram.unlinkedSuccess"), { id: toastId });
    setUnlinkOpen(false);
  }

  return (
    <>
      <div className="max-w-xl space-y-4 text-sm">
        {telegramLinked ? (
          <>
            <p>{linkedLabel}</p>
            {me.telegramUsername ? (
              <p>
                <span className="text-muted-foreground">
                  {t("me.telegram.username")} :{" "}
                </span>
                @{me.telegramUsername.replace(/^@/, "")}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setUnlinkOpen(true)}
            >
              {t("me.telegram.unlink")}
            </Button>
          </>
        ) : (
          <>
            <p className="font-medium">{t("me.telegram.unlinkedTitle")}</p>
            <p className="text-muted-foreground">
              {t("me.telegram.unlinkedBody")}
            </p>
            <Button type="button" size="sm" onClick={() => setCoupleDrawerOpen(true)}>
              {t("me.telegram.couple")}
            </Button>
          </>
        )}
      </div>

      <DrawerCoupleTelegram open={coupleDrawerOpen} onOpenChange={setCoupleDrawerOpen} />
      <ConfirmDialog
        open={unlinkOpen}
        onOpenChange={setUnlinkOpen}
        title={t("me.telegram.unlinkTitle")}
        description={t("me.telegram.unlinkDescription")}
        confirmLabel={t("me.telegram.unlinkConfirm")}
        confirmVariant="destructive"
        pending={unlink.isPending}
        onConfirm={() => void confirmUnlink()}
      />
    </>
  );
}
