"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DrawerWorkCalendarForm } from "@/components/features/settings/schedules/DrawerWorkCalendarForm";
import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useWorkCalendarDelete,
  useWorkCalendarList,
} from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { WorkCalendarDto } from "@/types/dto/organization/work-calendars.dto";

const EMPTY: WorkCalendarDto[] = [];

export function SchedulesCalendarsTab({ canWrite }: { canWrite: boolean }) {
  const router = useRouter();
  const listQuery = useWorkCalendarList();
  const removeCalendar = useWorkCalendarDelete();
  const calendars =
    listQuery.data?.error || !listQuery.data?.data
      ? EMPTY
      : listQuery.data.data;

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WorkCalendarDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkCalendarDto | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("schedules.calendars.loadError"))
      : listQuery.isError
        ? t("schedules.calendars.loadError")
        : null;

  const columns = useMemo<TableColumn<WorkCalendarDto>[]>(
    () => [
      {
        key: "code",
        label: t("schedules.calendars.col.code"),
        priority: "high",
        render: (_value, row) => (
          <div className="flex min-w-0 flex-col gap-0.5 leading-tight">
            <span className="font-medium">{row.name}</span>
            <span className="text-xs text-muted-foreground">{row.code}</span>
          </div>
        ),
      },
      {
        key: "timezone",
        label: t("schedules.calendars.col.timezone"),
        priority: "high",
      },
      {
        key: "workingDays",
        label: t("schedules.calendars.col.workingDays"),
        priority: "medium",
        render: (_value, row) => <WorkingDaysPills days={row.workingDays} />,
      },
      {
        key: "id",
        label: t("schedules.calendars.col.actions"),
        priority: "high",
        render: (_value, row) => (
          <div
            className="flex justify-end gap-0.5"
            onClick={(event) => event.stopPropagation()}
          >
            {canWrite ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground"
                    aria-label={t("schedules.calendars.col.actions")}
                  >
                    <MoreHorizontal size={16} aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      setEditing(row);
                      setFormOpen(true);
                    }}
                  >
                    <Pencil className="text-muted-foreground" aria-hidden />
                    {t("schedules.calendars.edit")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => {
                      setDeleteError(null);
                      setDeleteTarget(row);
                    }}
                  >
                    <Trash2 className="text-destructive" aria-hidden />
                    {t("schedules.calendars.delete")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        ),
      },
    ],
    [canWrite],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("schedules.calendars.deleting"));
    const res = await removeCalendar.mutateAsync(deleteTarget.id);
    if (res.error) {
      if (res.code === ErrorCode.RESOURCE_IN_USE) {
        setDeleteError(t("schedules.calendars.inUse"));
        toast.dismiss(toastId);
        return;
      }
      toast.error(
        getApiErrorMessage(res, t("schedules.calendars.loadError")),
        { id: toastId },
      );
      return;
    }
    toast.success(t("schedules.calendars.deleted"), { id: toastId });
    setDeleteTarget(null);
    setDeleteError(null);
  }

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={calendars}
        keyField="id"
        isLoading={listQuery.isPending}
        searchPlaceholder={t("schedules.calendars.col.code")}
        searchKey={["code", "name", "timezone"]}
        onRowClick={(row) =>
          router.push(`/admin/schedules/calendars/${row.id}`)
        }
        headerActions={
          canWrite ? (
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus size={16} aria-hidden />
              {t("schedules.calendars.new")}
            </Button>
          ) : null
        }
      />

      {canWrite && formOpen ? (
        <DrawerWorkCalendarForm
          key={editing?.id ?? "create"}
          open
          calendar={editing}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={(saved) => {
            router.push(`/admin/schedules/calendars/${saved.id}`);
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
        title={t("schedules.calendars.deleteTitle")}
        description={
          <div className="space-y-2">
            <p>{t("schedules.calendars.deleteDescription")}</p>
            {deleteError ? (
              <p className="text-sm text-destructive" role="alert">
                {deleteError}
              </p>
            ) : null}
          </div>
        }
        confirmLabel={t("schedules.calendars.delete")}
        confirmVariant="destructive"
        pending={removeCalendar.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
