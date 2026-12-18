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
      width: 400,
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

  const qrSizeClass = "size-[min(400px,min(72vw,72vh))]";

  if (!clientReady || !challenge?.qrToken) {
    return (
      <Skeleton className={`${qrSizeClass} mx-auto min-h-[24rem] w-full max-w-md rounded-xl`} />
    );
  }

  return (
    <section className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-4 py-8 sm:px-6">
      {qrDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL généré localement
        <img
          src={qrDataUrl}
          alt={t("time.pointage.qrAlt")}
          width={400}
          height={400}
          className={`${qrSizeClass} rounded-lg bg-white p-3`}
        />
      ) : (
        <Skeleton className={`${qrSizeClass} rounded-lg`} />
      )}
      <p className="text-sm tabular-nums text-muted-foreground">
        {t("time.pointage.expiresIn", undefined, { seconds: remaining })}
      </p>
    </section>
  );
}
