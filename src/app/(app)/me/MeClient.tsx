"use client";

import { useState, type ReactNode } from "react";
import { Send, UserRound } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { DrawerCoupleTelegram } from "@/components/features/me/DrawerCoupleTelegram";
import { OnboardingChecklist } from "@/components/features/people/OnboardingChecklist";
import { DrawerScheduleProfile } from "@/components/features/people/DrawerScheduleProfile";
import { RoleBadge } from "@/components/features/people/RoleBadge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  SidenavLayout,
  type SidenavItem,
} from "@/components/layout/SidenavLayout";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useMe, useUnlinkTelegram } from "@/hooks/useMe";
import { useScheduleProfile } from "@/hooks/useScheduleProfile";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { formatBusinessDateTime } from "@/lib/time";

type MeTab = "info" | "telegram";

function parseTab(value: string | null): MeTab {
  return value === "telegram" ? "telegram" : "info";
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

  const meQuery = useMe();
  const me = meQuery.data?.error ? null : meQuery.data?.data;
  const meError =
    meQuery.data?.error === true
      ? getApiErrorMessage(meQuery.data, t("me.loadError"))
      : meQuery.isError
        ? t("me.loadError")
        : null;

  const polesQuery = useCompetencyPoleList();
  const departmentsQuery = useDepartmentList();
  const poles = polesQuery.data?.data ?? [];
  const departments = departmentsQuery.data?.data ?? [];

  const pole = poles.find((item) => item.id === me?.org.poleId) ?? null;
  const department =
    departments.find((item) => item.id === pole?.departmentId) ?? null;

  const scheduleQuery = useScheduleProfile(me?.org.scheduleProfileId);
  const schedule = scheduleQuery.data?.error
    ? null
    : scheduleQuery.data?.data;

  const [coupleOpen, setCoupleOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [unlinkOpen, setUnlinkOpen] = useState(false);
  const unlink = useUnlinkTelegram();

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

  if (meQuery.isPending) {
    return <Skeleton className="h-[28rem] w-full rounded-xl" />;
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

  const telegramLinked = Boolean(me.telegramLinkedAt);
  const linkedLabel = me.telegramLinkedAt
    ? t("me.telegram.linkedOn", undefined, {
        date: formatBusinessDateTime(
          me.telegramLinkedAt,
          me.timezone ?? "UTC",
        ),
      })
    : null;

  return (
    <>
      <SidenavLayout
        title={t("me.title")}
        items={navItems}
        activeId={tab}
        onActiveChange={setTab}
        minHeight="28rem"
        headerTitle={
          tab === "info"
            ? me.fullName
            : t("me.tab.telegram")
        }
        headerActions={
          tab === "info" ? (
            <div className="hidden flex-wrap justify-end gap-1 sm:flex">
              {me.roles.map((role) => (
                <RoleBadge key={role} roleCode={role} />
              ))}
            </div>
          ) : telegramLinked ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setUnlinkOpen(true)}
            >
              {t("me.telegram.unlink")}
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={() => setCoupleOpen(true)}>
              {t("me.telegram.couple")}
            </Button>
          )
        }
      >
        {tab === "info" ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground break-all">{me.email}</p>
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
                {pole?.name ?? t("me.info.unset")}
              </InfoRow>
              <InfoRow label={t("me.info.department")}>
                {department?.name ?? t("me.info.unset")}
              </InfoRow>
              <InfoRow label={t("me.info.lead")}>
                {me.org.leadUserId ? (
                  <UserChip userId={me.org.leadUserId} variant="name" />
                ) : (
                  t("me.info.unset")
                )}
              </InfoRow>
              <InfoRow label={t("me.info.pm")}>
                {me.org.pmUserId ? (
                  <UserChip userId={me.org.pmUserId} variant="name" />
                ) : (
                  t("me.info.unset")
                )}
              </InfoRow>
              <InfoRow label={t("me.info.schedule")}>
                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{schedule?.name ?? t("me.info.unset")}</span>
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

            <OnboardingChecklist
              me={me}
              onCoupleTelegram={() => {
                setTab("telegram");
                setCoupleOpen(true);
              }}
              onSkipTelegram={() => {
                router.refresh();
              }}
            />
          </div>
        ) : (
          <div className="max-w-xl space-y-3 text-sm">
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
              </>
            ) : (
              <>
                <p className="font-medium">{t("me.telegram.unlinkedTitle")}</p>
                <p className="text-muted-foreground">
                  {t("me.telegram.unlinkedBody")}
                </p>
              </>
            )}
          </div>
        )}
      </SidenavLayout>

      <DrawerCoupleTelegram open={coupleOpen} onOpenChange={setCoupleOpen} />
      <DrawerScheduleProfile
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
        scheduleProfileId={me.org.scheduleProfileId}
      />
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
