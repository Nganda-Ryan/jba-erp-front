"use client";

import { useMemo, useState } from "react";
import { Clock, Pencil, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { DrawerScheduleProfileForm } from "@/components/features/settings/schedules/DrawerScheduleProfileForm";
import { ScheduleProfilePanel } from "@/components/features/settings/schedules/ScheduleProfilePanel";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import {
  SidenavLayout,
  type SidenavItem,
} from "@/components/layout/SidenavLayout";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useScheduleProfileDelete,
  useScheduleProfiles,
} from "@/hooks/useScheduleProfiles";
import { useWorkCalendarList } from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profile.dto";

const EMPTY: ScheduleProfileDto[] = [];

function SchedulesProfilesSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex min-h-[600px]">
        <aside className="hidden w-64 shrink-0 space-y-2 border-r border-border px-3 py-5 md:block">
          <Skeleton className="mb-3 h-8 w-full rounded-md" />
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-lg" />
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-border p-2 md:p-3">
            <Skeleton className="h-5 w-40 max-w-full rounded-md" />
          </div>
          <div className="min-w-0 flex-1 p-2 md:p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <Skeleton className="h-36 w-full rounded-xl" />
              <Skeleton className="h-36 w-full rounded-xl" />
              <Skeleton className="h-36 w-full rounded-xl" />
              <Skeleton className="h-36 w-full rounded-xl md:col-span-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SchedulesProfilesTab({
  canWrite,
  canReadCalendars,
}: {
  canWrite: boolean;
  canReadCalendars: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listQuery = useScheduleProfiles();
  const calendarsQuery = useWorkCalendarList(canReadCalendars);
  const removeProfile = useScheduleProfileDelete();

  const profiles =
    listQuery.data?.error || !listQuery.data?.data
      ? EMPTY
      : listQuery.data.data;

  const calendarCodeById = useMemo(() => {
    const map = new Map<string, string>();
    for (const calendar of calendarsQuery.data?.data ?? []) {
      map.set(calendar.id, calendar.code);
    }
    return map;
  }, [calendarsQuery.data?.data]);

  const requestedId = searchParams.get("profileId");
  const selected =
    profiles.find((profile) => profile.id === requestedId) ??
    profiles[0] ??
    null;

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduleProfileDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScheduleProfileDto | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("schedules.profiles.loadError"))
      : listQuery.isError
        ? t("schedules.profiles.loadError")
        : null;

  const navItems: SidenavItem[] = profiles.map((profile) => ({
    id: profile.id,
    label: profile.name,
    description:
      calendarCodeById.get(profile.calendarId) ??
      `${profile.workStart} – ${profile.workEnd}`,
    icon: Clock,
  }));

  function replaceProfilesUrl(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "profiles");
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(`/admin/schedules?${query}`, { scroll: false });
  }

  function setSelectedProfileId(id: string) {
    replaceProfilesUrl({ profileId: id });
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("schedules.profiles.deleting"));
    const res = await removeProfile.mutateAsync(deleteTarget.id);
    if (res.error) {
      if (res.code === ErrorCode.RESOURCE_IN_USE) {
        setDeleteError(t("schedules.profiles.inUse"));
        toast.dismiss(toastId);
        return;
      }
      toast.error(
        getApiErrorMessage(res, t("schedules.profiles.loadError")),
        { id: toastId },
      );
      return;
    }
    toast.success(t("schedules.profiles.deleted"), { id: toastId });
    if (requestedId === deleteTarget.id) {
      replaceProfilesUrl({ profileId: null });
    }
    setDeleteTarget(null);
    setDeleteError(null);
  }

  if (listError) {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive">
        {listError}
      </p>
    );
  }

  if (listQuery.isPending) {
    return <SchedulesProfilesSkeleton />;
  }

  if (profiles.length === 0) {
    return (
      <EmptyStatePanel message={t("schedules.profiles.empty")}>
        {canWrite ? (
          <Button type="button" onClick={openCreate}>
            {t("schedules.profiles.new")}
          </Button>
        ) : null}
        {canWrite && formOpen ? (
          <DrawerScheduleProfileForm
            key="create"
            open
            profile={null}
            canReadCalendars={canReadCalendars}
            onOpenChange={setFormOpen}
            onSaved={(saved) => {
              setSelectedProfileId(saved.id);
            }}
          />
        ) : null}
      </EmptyStatePanel>
    );
  }

  return (
    <>
      <SidenavLayout
        title={t("schedules.profiles.navTitle")}
        items={navItems}
        activeId={selected?.id ?? profiles[0].id}
        onActiveChange={setSelectedProfileId}
        headerTitle={
          selected ? (
            <>
              {selected.name}
              <span className="ml-2 font-normal text-muted-foreground">
                {calendarCodeById.get(selected.calendarId) ??
                  `${selected.workStart} – ${selected.workEnd}`}
              </span>
            </>
          ) : undefined
        }
        headerActions={
          selected && canWrite ? (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-foreground"
                aria-label={t("schedules.profiles.edit")}
                onClick={() => {
                  setEditing(selected);
                  setFormOpen(true);
                }}
              >
                <Pencil size={16} aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label={t("schedules.profiles.delete")}
                onClick={() => {
                  setDeleteError(null);
                  setDeleteTarget(selected);
                }}
              >
                <Trash2 size={16} aria-hidden />
              </Button>
            </div>
          ) : null
        }
        sidebarHeader={
          canWrite ? (
            <Button type="button" size="sm" className="w-full" onClick={openCreate}>
              {t("schedules.profiles.new")}
            </Button>
          ) : null
        }
      >
        {selected ? (
          <ScheduleProfilePanel
            key={selected.id}
            profile={selected}
            calendarCode={calendarCodeById.get(selected.calendarId) ?? null}
          />
        ) : null}
      </SidenavLayout>

      {canWrite && formOpen ? (
        <DrawerScheduleProfileForm
          key={editing?.id ?? "create"}
          open
          profile={editing}
          canReadCalendars={canReadCalendars}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={(saved) => {
            setSelectedProfileId(saved.id);
            setFormOpen(false);
            setEditing(null);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title={t("schedules.profiles.deleteTitle")}
        description={
          <div className="space-y-2">
            <p>{t("schedules.profiles.deleteDescription")}</p>
            {deleteError ? (
              <p className="text-sm text-destructive" role="alert">
                {deleteError}
              </p>
            ) : null}
          </div>
        }
        confirmLabel={t("schedules.profiles.delete")}
        confirmVariant="destructive"
        pending={removeProfile.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
