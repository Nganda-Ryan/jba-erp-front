"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  invalidateMe,
  useTelegramLinkStatus,
  useTelegramLinkToken,
} from "@/hooks/useMe";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { buildTelegramDeepLink } from "@/lib/telegram/deep-link";

const POLL_MS = 3_000;
const POLL_MAX_MS = 20 * 60_000;

type LinkState = {
  deepLink: string;
  expiresAt: string;
};

type LinkMemory = {
  link: LinkState | null;
  qrDataUrl: string | null;
  coupled: boolean;
  errorMessage: string | null;
  pollStartedAt: number | null;
};

function emptyLinkMemory(): LinkMemory {
  return {
    link: null,
    qrDataUrl: null,
    coupled: false,
    errorMessage: null,
    pollStartedAt: null,
  };
}

function formatCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export function DrawerCoupleTelegram({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const linkToken = useTelegramLinkToken();
  const [memory, setMemory] = useState<LinkMemory>(emptyLinkMemory);
  const [now, setNow] = useState(0);
  const generationIdRef = useRef(0);
  const toastedCoupledRef = useRef(false);

  const pollActive =
    open &&
    !memory.coupled &&
    memory.pollStartedAt !== null &&
    now > 0 &&
    now - memory.pollStartedAt < POLL_MAX_MS;

  const statusQuery = useTelegramLinkStatus({
    enabled: pollActive,
    refetchInterval: pollActive ? POLL_MS : false,
  });

  const linkedFromPoll = Boolean(
    !statusQuery.data?.error && statusQuery.data?.data?.linked,
  );
  const showCoupled = memory.coupled || linkedFromPoll;

  const expiresMs = memory.link
    ? new Date(memory.link.expiresAt).getTime()
    : NaN;
  const isExpired =
    memory.link !== null &&
    now > 0 &&
    !Number.isNaN(expiresMs) &&
    now >= expiresMs;
  const activeLink = showCoupled || isExpired ? null : memory.link;
  const remainingMs =
    activeLink && now > 0 ? Math.max(0, expiresMs - now) : 0;

  async function generateLink() {
    const generationId = ++generationIdRef.current;
    toastedCoupledRef.current = false;
    setMemory(emptyLinkMemory());
    setNow(Date.now());

    const res = await linkToken.mutateAsync();
    if (generationId !== generationIdRef.current) return;

    if (res.error) {
      if (res.code === ErrorCode.TELEGRAM_ACCOUNT_ALREADY_LINKED) {
        setMemory({ ...emptyLinkMemory(), coupled: true });
        if (!toastedCoupledRef.current) {
          toastedCoupledRef.current = true;
          toast.success(t("me.telegram.linkedSuccess"));
        }
        await invalidateMe(queryClient);
        onOpenChange(false);
        return;
      }
      if (res.code === ErrorCode.USER_INACTIVE) {
        setMemory({
          ...emptyLinkMemory(),
          errorMessage: t("me.inactive.body"),
        });
        return;
      }
      const message =
        res.code === ErrorCode.UNAUTHORIZED
          ? t("errors.AUTH_1004")
          : getApiErrorMessage(res, t("me.telegram.generating"));
      applyApiMutationError({
        res,
        fallbackMessage: t("me.telegram.generating"),
      });
      setMemory({ ...emptyLinkMemory(), errorMessage: message });
      return;
    }

    if (!res.data) return;

    const deepLink = buildTelegramDeepLink(res.data.token);
    let qrDataUrl: string | null = null;
    try {
      qrDataUrl = await QRCode.toDataURL(deepLink, {
        width: 200,
        margin: 1,
      });
    } catch {
      qrDataUrl = null;
    }
    if (generationId !== generationIdRef.current) return;

    setMemory({
      link: { deepLink, expiresAt: res.data.expiresAt },
      qrDataUrl,
      coupled: false,
      errorMessage: null,
      pollStartedAt: Date.now(),
    });
    setNow(Date.now());
  }

  function closeDrawer() {
    generationIdRef.current += 1;
    toastedCoupledRef.current = false;
    setMemory(emptyLinkMemory());
    setNow(0);
    onOpenChange(false);
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      closeDrawer();
      return;
    }
    onOpenChange(true);
  }

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      void generateLink();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open-only
  }, [open]);

  useEffect(() => {
    if (!open || showCoupled || !memory.link || isExpired) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open, showCoupled, memory.link, isExpired]);

  useEffect(() => {
    if (!open || !linkedFromPoll || toastedCoupledRef.current) return;
    toastedCoupledRef.current = true;
    toast.success(t("me.telegram.linkedSuccess"));
    void invalidateMe(queryClient).then(() => {
      generationIdRef.current += 1;
      setMemory(emptyLinkMemory());
      setNow(0);
      onOpenChange(false);
    });
  }, [open, linkedFromPoll, queryClient, onOpenChange]);

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <DrawerHeader className="border-b border-border px-4">
          <DrawerTitle>{t("me.telegram.drawerTitle")}</DrawerTitle>
        </DrawerHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {showCoupled ? (
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              {t("me.telegram.coupledCheck")}
            </p>
          ) : null}

          {!showCoupled && linkToken.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="mx-auto size-48" />
              <p className="text-sm text-muted-foreground">
                {t("me.telegram.generating")}
              </p>
            </div>
          ) : null}

          {!showCoupled && memory.errorMessage ? (
            <p className="text-sm text-destructive" role="alert">
              {memory.errorMessage}
            </p>
          ) : null}

          {!showCoupled && isExpired && !linkToken.isPending ? (
            <div className="space-y-3">
              <p className="text-sm font-medium">{t("me.telegram.expired")}</p>
              <Button
                type="button"
                onClick={() => void generateLink()}
                disabled={linkToken.isPending}
              >
                {t("me.telegram.regenerate")}
              </Button>
            </div>
          ) : null}

          {!showCoupled && activeLink ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t("me.telegram.countdown", undefined, {
                  time: formatCountdown(remainingMs),
                })}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" asChild>
                  <a
                    href={activeLink.deepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("me.telegram.open")}
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard
                      .writeText(activeLink.deepLink)
                      .then(() => toast.success(t("me.telegram.copied")))
                      .catch(() => toast.error(t("errors.generic")));
                  }}
                >
                  {t("me.telegram.copy")}
                </Button>
              </div>
              {memory.qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- data URL généré localement
                <img
                  src={memory.qrDataUrl}
                  alt={t("me.telegram.qrLabel")}
                  width={200}
                  height={200}
                  className="mx-auto rounded-md border border-border bg-white p-2"
                />
              ) : null}
              <p className="text-sm text-muted-foreground">
                {t("me.telegram.waiting")}
              </p>
            </div>
          ) : null}

          <p className="text-xs text-muted-foreground">
            {t("me.telegram.drawerHint")}
          </p>
        </div>

        <DrawerFooter className="flex-row justify-end gap-2">
          <Button type="button" variant="outline" onClick={closeDrawer}>
            {t("me.telegram.close")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
