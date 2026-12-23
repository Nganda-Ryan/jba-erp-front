"use client";

import { useState, type ReactNode } from "react";
import { Send, UserRound } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { MeTelegramSection } from "@/components/features/me/MeTelegramSection";
import { MeHrConfidentialCard } from "@/components/features/me/MeHrConfidentialCard";
import { DrawerScheduleProfile } from "@/components/features/people/DrawerScheduleProfile";
import { RoleBadge } from "@/components/features/people/RoleBadge";
import {
  SidenavLayout,
  type SidenavItem,
} from "@/components/layout/SidenavLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { useMe } from "@/hooks/useMe";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { formatOrgDisplayName } from "@/lib/organization/format-org-label";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { cn } from "@/lib/utils";

type MeTab = "info" | "telegram";

function parseTab(value: string | null): MeTab {
  return value === "telegram" ? "telegram" : "info";
}

function MePageSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      style={{ minHeight: "28rem" }}
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex h-full" style={{ minHeight: "28rem" }}>
        <aside className="hidden w-64 shrink-0 border-r border-border px-3 py-5 md:block">
          <div className="space-y-1">
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-border p-3">
            <Skeleton className="h-5 w-40 max-w-full" />
          </div>
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-56 max-w-full" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRowLoading({ className }: { className?: string }) {
  return <Skeleton className={cn("inline-block h-4 w-32 max-w-full", className)} aria-hidden />;
}

function OrgInfoValue({
  value,
  loading,
  unsetLabel,
}: {
  value: string | null | undefined;
  loading: boolean;
  unsetLabel: string;
}) {
  if (loading) return <InfoRowLoading />;
  const display = formatOrgDisplayName(value);
  return display ?? unsetLabel;
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline sm:gap-3">
      <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
      <dd className="min-w-0 text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function MeClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));
  const hydrated = useIsHydrated();

  const meQuery = useMe();
  const me = meQuery.data?.error ? null : meQuery.data?.data;
  const meError =
    meQuery.data?.error === true
      ? getApiErrorMessage(meQuery.data, t("me.loadError"))
      : meQuery.isError
        ? t("me.loadError")
        : null;

  const [coupleOpen, setCoupleOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const navItems: SidenavItem<MeTab>[] = [
    { id: "info", label: t("me.tab.info"), icon: UserRound },
    { id: "telegram", label: t("me.tab.telegram"), icon: Send },
  ];

  function setTab(next: MeTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "info") params.delete("tab");
    else params.set("tab", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  const orgMetaLoading =
    meQuery.isFetching &&
    Boolean(me?.org.poleId) &&
    (!me?.org.poleName || !me?.org.departmentName);

  if (!hydrated || meQuery.isPending) {
    return <MePageSkeleton />;
  }

  if (
    meQuery.data?.error &&
    meQuery.data.code === ErrorCode.USER_INACTIVE
  ) {
    return (
      <div
        className="rounded-xl border border-border bg-card p-6 text-center"
        role="alert"
      >
        <h2 className="text-lg font-semibold">{t("me.inactive.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("me.inactive.body")}
        </p>
      </div>
    );
  }

  if (!me) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {meError ?? t("me.loadError")}
      </p>
    );
  }

  if (!me.isActive) {
    return (
      <div
        className="rounded-xl border border-border bg-card p-6 text-center"
        role="alert"
      >
        <h2 className="text-lg font-semibold">{t("me.inactive.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("me.inactive.body")}
        </p>
      </div>
    );
  }

  return (
    <>
      <SidenavLayout
        title={t("me.title")}
        items={navItems}
        activeId={tab}
        onActiveChange={setTab}
        minHeight="28rem"
        headerTitle={tab === "info" ? me.fullName : t("me.tab.telegram")}
        headerActions={
          tab === "info" ? (
            <div className="hidden flex-wrap justify-end gap-1 sm:flex">
              {me.roles.map((role) => (
                <RoleBadge key={role} roleCode={role} />
              ))}
            </div>
          ) : undefined
        }
      >
        {tab === "info" ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="break-all text-sm text-muted-foreground">{me.email}</p>
              <div className="flex flex-wrap gap-1 sm:hidden">
                {me.roles.map((role) => (
                  <RoleBadge key={role} roleCode={role} />
                ))}
              </div>
            </div>

            <dl className="grid gap-x-8 gap-y-2.5 md:grid-cols-2">
              <InfoRow label={t("me.info.timezone")}>
                {me.timezone ?? t("me.info.unset")}
              </InfoRow>
              <InfoRow label={t("me.info.pole")}>
                <OrgInfoValue
                  value={me.org.poleName}
                  loading={orgMetaLoading}
                  unsetLabel={t("me.info.unset")}
                />
              </InfoRow>
              <InfoRow label={t("me.info.department")}>
                <OrgInfoValue
                  value={me.org.departmentName}
                  loading={orgMetaLoading}
                  unsetLabel={t("me.info.unset")}
                />
              </InfoRow>
              <InfoRow label={t("me.info.schedule")}>
                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{me.org.scheduleName ?? t("me.info.unset")}</span>
                  {me.org.scheduleProfileId ? (
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto p-0"
                      onClick={() => setScheduleOpen(true)}
                    >
                      {t("me.info.viewSchedule")}
                    </Button>
                  ) : null}
                </span>
              </InfoRow>
            </dl>

            <p className="text-xs text-muted-foreground">
              {t("me.info.readOnlyHint")}
            </p>

            <MeHrConfidentialCard />
          </div>
        ) : (
          <MeTelegramSection
            me={me}
            coupleOpen={coupleOpen}
            onCoupleOpenChange={setCoupleOpen}
          />
        )}
      </SidenavLayout>

      <DrawerScheduleProfile
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
      />
    </>
  );
}
