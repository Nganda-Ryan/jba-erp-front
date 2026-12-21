"use client";

import { useState } from "react";
import { CalendarDays, Check, Clock, User, X } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { DailyActivitiesList } from "@/components/features/time/timesheets/DailyActivitiesList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDailyActivityReject,
  useDailyActivityValidate,
  useDailyTimesheetForUser,
} from "@/hooks/useDailyTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan } from "@/hooks/useCan";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatBusinessDate, formatBusinessDateTime } from "@/lib/time";
import { canReviewDailyActivity } from "@/lib/timesheets/daily-activity-row-actions";
import { useSessionUser } from "@/store/sessionUserStore";
import type { DailyActivityDto } from "@/types/dto/timesheets/daily-timesheets.dto";

const BUSINESS_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function DailyTimesheetReviewSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={t("layout.loading")}>
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted px-4 py-2">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </section>
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted px-4 py-2">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="space-y-2 p-2">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </section>
    </div>
  );
}

export default function DailyTimesheetReviewPage() {
  const params = useParams<{ userId: string; workDate: string }>();
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const canWrite = useCan(CATALOG_PERMISSION.timesheetsWrite);

  const userId = typeof params.userId === "string" ? params.userId : "";
  const rawDate = typeof params.workDate === "string" ? params.workDate : "";
  const workDate = BUSINESS_DATE_PATTERN.test(rawDate) ? rawDate : "";
  const ready = Boolean(session?.userId) && permissionsLoaded && Boolean(userId) && Boolean(workDate);

  const query = useDailyTimesheetForUser(userId || null, workDate || null, ready);
  const day = query.data?.error ? null : (query.data?.data?.items[0] ?? null);
  const denied =
    query.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    query.data?.code === ErrorCode.PERMISSION_DENIED;
  const loadError =
    query.data?.error === true && !denied
      ? getApiErrorMessage(query.data, t("errors.timesheets.load"))
      : query.isError
        ? t("errors.timesheets.load")
        : null;

  const validateLine = useDailyActivityValidate();
  const rejectLine = useDailyActivityReject();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const isLoading = !ready || query.isPending;
  const activities = day?.activities ?? [];
  const timeZone = session?.timezone ?? "UTC";
  const currentUserId = session?.userId ?? "";

  async function runValidate(id: string) {
    const toastId = toast.loading(t("timesheets.validateLine"));
    const res = await validateLine.mutateAsync(id);
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(t("timesheets.validated"), { id: toastId });
  }

  async function runReject() {
    if (!rejectId) return;
    const toastId = toast.loading(t("timesheets.reject"));
    const res = await rejectLine.mutateAsync({
      id: rejectId,
      body: { reason: rejectReason.trim() },
    });
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(t("timesheets.rejected"), { id: toastId });
    setRejectId(null);
    setRejectReason("");
  }

  function renderActivityActions(activity: DailyActivityDto) {
    if (!canReviewDailyActivity(activity, currentUserId, canWrite)) return null;
    return (
      <>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("timesheets.validateLine")}
          onClick={() => void runValidate(activity.id)}
        >
          <Check size={16} className="text-muted-foreground" aria-hidden />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("timesheets.reject")}
          onClick={() => {
            setRejectId(activity.id);
            setRejectReason("");
          }}
        >
          <X size={16} className="text-destructive" aria-hidden />
        </Button>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("timesheets.daily.teamTitle")}
        pageDescription={
          day
            ? `${day.userFullName ?? t("timesheets.unset")} · ${formatBusinessDate(day.workDate)}`
            : t("timesheets.daily.teamDescription")
        }
        titleLoading={isLoading}
        trailPlacement="top"
        trail={[
          { label: t("time.team.tab.timesheets"), href: "/time/team?tab=timesheets" },
        ]}
      />

      <Guard
        loaded={!isLoading}
        allowed={!denied}
        loading={<DailyTimesheetReviewSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {loadError ? (
          <p className="text-sm text-destructive" role="alert">
            {loadError}
          </p>
        ) : null}

        {!loadError ? (
          <>
            {day ? (
              <DetailCard
                title={t("timesheets.daily.infoTitle")}
                icon={CalendarDays}
                contentColumns={2}
              >
                <DetailFieldRow
                  icon={User}
                  label={t("timesheets.col.collaborator")}
                  value={
                    day.userFullName ? (
                      <UserChip user={{ fullName: day.userFullName }} />
                    ) : (
                      t("timesheets.unset")
                    )
                  }
                />
                <DetailFieldRow
                  icon={CalendarDays}
                  label={t("timesheets.col.date")}
                  value={formatBusinessDate(day.workDate)}
                />
                <DetailFieldRow
                  icon={Clock}
                  label={t("timesheets.col.totalHours")}
                  value={`${day.totalHours} h`}
                />
                <DetailFieldRow
                  icon={CalendarDays}
                  label={t("timesheets.daily.state")}
                  value={
                    day.locked
                      ? t("timesheets.daily.stateLocked")
                      : t("timesheets.daily.stateOpen")
                  }
                />
              </DetailCard>
            ) : null}

            {rejectId ? (
              <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
                <Label htmlFor="review-reject-reason">{t("timesheets.rejectHint")}</Label>
                <Input
                  id="review-reject-reason"
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                />
                <div className="flex flex-row gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setRejectId(null)}
                  >
                    {t("timesheets.form.cancel")}
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    disabled={!rejectReason.trim() || rejectLine.isPending}
                    onClick={() => void runReject()}
                  >
                    {t("timesheets.reject")}
                  </Button>
                </div>
              </div>
            ) : null}

            <DetailCard
              title={t("timesheets.daily.activitiesTitle")}
              icon={Clock}
              contentLayout="list"
            >
              <DailyActivitiesList
                activities={activities}
                timeZone={timeZone}
                emptyMessage={t("timesheets.daily.notFound")}
                renderActions={renderActivityActions}
              />
            </DetailCard>

            {day ? (
              <p className="text-[11px] text-muted-foreground">
                {t("timesheets.daily.updatedAt")} ·{" "}
                {formatBusinessDateTime(day.updatedAt, timeZone)}
              </p>
            ) : null}
          </>
        ) : null}
      </Guard>
    </div>
  );
}
