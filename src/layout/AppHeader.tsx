"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Moon, Search, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCommandPalette } from "@/context/CommandPaletteContext";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/context/ThemeContext";
import { useLogout } from "@/hooks/useLogout";
import { t } from "@/i18n/t";
import { getInitials } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";

import AlertsBell from "@/layout/AlertsBell";

export default function AppHeader() {
  const { toggleMobileSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const { setOpen } = useCommandPalette();
  const user = useSessionUser();
  const logout = useLogout();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const accountLoading = !user;
  const displayName = user?.fullName?.split(/\s+/)[0] ?? user?.fullName ?? "";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur md:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="size-9 shrink-0 lg:hidden"
        onClick={toggleMobileSidebar}
        aria-label="Ouvrir le menu"
        aria-controls="app-sidebar"
      >
        <Menu className="size-5" />
      </Button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 min-w-0 max-w-xl flex-1 items-center gap-2 rounded-full border border-border bg-muted/60 px-3 text-left text-sm text-muted-foreground md:flex"
        aria-label="Rechercher dans le portail"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate">Rechercher...</span>
        <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground lg:inline">
          Ctrl K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 md:hidden"
          onClick={() => setOpen(true)}
          aria-label="Rechercher dans le portail"
        >
          <Search className="size-4" />
        </Button>
        <AlertsBell />
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"
          }
          suppressHydrationWarning
        >
          {theme === "dark" ? (
            <Sun className="size-4" />
          ) : (
            <Moon className="size-4" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-full py-0 pr-1.5 pl-0.5 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              aria-label="Menu du compte"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-jba-charcoal text-[11px] font-medium text-white">
                {accountLoading ? (
                  <span className="size-4 animate-pulse rounded-full bg-white/30" aria-hidden />
                ) : (
                  getInitials(user.fullName ?? user.email)
                )}
              </span>
              <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
                {accountLoading ? (
                  <Skeleton className="inline-block h-4 w-20" aria-hidden />
                ) : (
                  displayName
                )}
              </span>
              <ChevronDown
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 p-2">
            <div className="px-2 py-2">
              {accountLoading ? (
                <div className="space-y-1.5" aria-hidden>
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-44" />
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium text-foreground">{user.fullName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{user.email}</p>
                </>
              )}
            </div>
            <DropdownMenuItem asChild className="min-h-9">
              <Link href="/me">{t("layout.header.profile")}</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setLogoutOpen(true);
              }}
              className="min-h-9"
            >
              Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {logoutOpen ? (
          <ConfirmDialog
            open
            onOpenChange={setLogoutOpen}
            title="Se déconnecter ?"
            description="Vous devrez vous reconnecter pour accéder au portail."
            confirmLabel="Se déconnecter"
            confirmVariant="destructive"
            pending={logout.isPending}
            onConfirm={() => {
              setLogoutOpen(false);
              logout.mutate();
            }}
          />
        ) : null}
      </div>
    </header>
  );
}
