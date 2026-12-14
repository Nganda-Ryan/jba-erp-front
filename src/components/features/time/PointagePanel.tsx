"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { Skeleton } from "@/components/ui/skeleton";
import { attendanceQueryKey } from "@/hooks/useAttendance";
import { usePunchChallenge } from "@/hooks/usePunchChallenge";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { buildTelegramDeepLink } from "@/lib/telegram/deep-link";

export function PointagePanel() {
  const queryClient = useQueryClient();
  const [clientReady, setClientReady] = useState(false);
  const { issued, status, rotate } = usePunchChallenge(clientReady);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);
  const rotatedFor = useRef<string | null>(null);

  const challenge =
    issued.data && !issued.data.error ? issued.data.data : null;
  const remote =
    status.data && !status.data.error ? status.data.data : null;

  useEffect(() => {
    setClientReady(true);
  }, []);

  useEffect(() => {
    if (!challenge?.challengeId) return;
    if (rotatedFor.current === challenge.challengeId) return;
    if (!remote || remote.challengeId !== challenge.challengeId) return;
    const expired =
      Date.parse(remote.expiresAt ?? challenge.expiresAt) <= Date.now();
    if (!remote.consumedAt && !expired) return;
    rotatedFor.current = challenge.challengeId;
    if (remote.consumedAt) {
      toast.success(t("time.pointage.recorded"));
      void queryClient.invalidateQueries({ queryKey: attendanceQueryKey });
    }
    void rotate();
  }, [challenge, remote, status.dataUpdatedAt, rotate, queryClient]);

  useEffect(() => {
    if (!challenge?.challengeId || !challenge.expiresAt) return;
    if (rotatedFor.current === challenge.challengeId) return;
    const delay = Date.parse(challenge.expiresAt) - Date.now();
    const timer = window.setTimeout(() => {
      if (rotatedFor.current === challenge.challengeId) return;
      rotatedFor.current = challenge.challengeId;
      void rotate();
    }, Math.max(delay, 0));
    return () => window.clearTimeout(timer);
  }, [challenge?.challengeId, challenge?.expiresAt, rotate]);

  useEffect(() => {
    if (!challenge?.qrToken) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(buildTelegramDeepLink(challenge.qrToken), {
      margin: 1,
      width: 240,
      errorCorrectionLevel: "M",
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [challenge?.qrToken]);

  useEffect(() => {
    const expiresAt = challenge?.expiresAt;
    if (!expiresAt) return;
    const tick = () => {
      setRemaining(
        Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 1000)),
      );
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [challenge?.expiresAt]);

  if (issued.data?.error) {
    return (
      <EmptyStatePanel
        message={getApiErrorMessage(issued.data, t("time.pointage.loadError"))}
      />
    );
  }

  if (!clientReady || !challenge?.code) {
    return <Skeleton className="min-h-[28rem] w-full rounded-xl" />;
  }

  const digits = challenge.code.split("");

  return (
    <section className="flex flex-col items-center justify-center gap-5 rounded-xl border border-border bg-card px-4 py-6 sm:px-6">
      {qrDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL généré localement
        <img
          src={qrDataUrl}
          alt={t("time.pointage.qrAlt")}
          width={240}
          height={240}
          className="size-[min(240px,34vh,64vw)] rounded-lg bg-white p-2"
        />
      ) : (
        <Skeleton className="size-[min(240px,34vh,64vw)] rounded-lg" />
      )}
      <div className="flex flex-col items-center gap-3">
        <p className="sr-only">{challenge.code}</p>
        <div className="flex items-center gap-3 sm:gap-4" aria-hidden>
          {[digits.slice(0, 3), digits.slice(3)].map((group, groupIndex) => (
            <div key={groupIndex} className="flex gap-1.5 sm:gap-2">
              {group.map((digit, index) => (
                <span
                  key={`${challenge.challengeId}-${groupIndex}-${index}`}
                  className="flex h-12 w-9 items-center justify-center rounded-md border border-border bg-muted font-mono text-2xl font-semibold tabular-nums sm:h-14 sm:w-11 sm:text-3xl"
                >
                  {digit}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {t("time.pointage.expiresIn", undefined, { seconds: remaining })}
        </p>
      </div>
    </section>
  );
}
