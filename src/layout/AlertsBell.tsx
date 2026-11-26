"use client";

import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AlertsBell() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative size-9"
          aria-label="Alertes : aucune"
        >
          <Bell className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-3">
        <p className="text-sm font-medium">Alertes</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Aucune alerte pour l’instant. Timesheets manquants, jalons et
          impayés apparaîtront ici dès que le cockpit sera branché.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
