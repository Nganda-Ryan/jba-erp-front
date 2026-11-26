"use client";

import { WifiOff } from "lucide-react";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export default function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b border-border bg-secondary px-4 py-2 text-sm text-foreground"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      <p>
        Hors ligne. Le menu reste disponible. Les enregistrements seront
        renvoyés au retour du réseau.
      </p>
    </div>
  );
}
