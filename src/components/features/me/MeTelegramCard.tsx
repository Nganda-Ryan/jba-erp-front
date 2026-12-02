"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import ContentLayout from "@/components/cards/ContentLayout";
import {
  createTelegramLinkTokenAction,
  getTelegramStatusAction,
  unlinkTelegramAction,
} from "@/actions/telegram.actions";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function MeTelegramCard() {
  const queryClient = useQueryClient();
  const statusQuery = useQuery({
    queryKey: ["telegram", "me"],
    queryFn: () => getTelegramStatusAction(),
    staleTime: 30_000,
  });
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const status = statusQuery.data?.error ? null : statusQuery.data?.data;

  async function generateLink() {
    setPending(true);
    const res = await createTelegramLinkTokenAction();
    setPending(false);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Impossible de générer le lien."));
      return;
    }
    const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() || "JbaDigitalBot";
    setDeepLink(`https://t.me/${bot}?start=${res.data?.token ?? ""}`);
    toast.success("Lien généré (15 min).");
  }

  async function unlink() {
    setPending(true);
    const res = await unlinkTelegramAction();
    setPending(false);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Impossible de délier Telegram."));
      return;
    }
    setDeepLink(null);
    await queryClient.invalidateQueries({ queryKey: ["telegram", "me"] });
    toast.success("Compte Telegram délié.");
  }

  return (
    <ContentLayout title="Telegram" description="Couplage pour la présence et les alertes.">
      <dl className="grid gap-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Statut</dt>
          <dd>{status?.linked ? "Lié" : "Non lié"}</dd>
        </div>
        {status?.telegramUsername ? (
          <div>
            <dt className="text-muted-foreground">Identifiant</dt>
            <dd>@{status.telegramUsername}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        {!status?.linked ? (
          <Button type="button" size="sm" disabled={pending} onClick={() => void generateLink()}>
            Générer le lien
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => void unlink()}>
            Délier
          </Button>
        )}
      </div>
      {deepLink ? (
        <p className="mt-2 break-all text-xs text-muted-foreground">{deepLink}</p>
      ) : null}
    </ContentLayout>
  );
}