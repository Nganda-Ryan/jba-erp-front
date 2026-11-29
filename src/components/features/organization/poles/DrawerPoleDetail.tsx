"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Can } from "@/components/auth/Can";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDepartmentList } from "@/hooks/useDepartments";
import {
  useCompetencyPole,
  useCompetencyPoleDelete,
} from "@/hooks/useCompetencyPoles";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { POLE_WRITE_ROLES } from "@/lib/rbac/roles";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";

export function DrawerPoleDetail({
  open,
  poleId,
  onOpenChange,
  onEdit,
  onDeleted,
  onMissing,
}: {
  open: boolean;
  poleId: string | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (pole: CompetencyPoleDto) => void;
  onDeleted: () => void;
  onMissing: () => void;
}) {
  const router = useRouter();
  const id = poleId ?? "";
  const poleQuery = useCompetencyPole(id);
  const departmentsQuery = useDepartmentList();
  const membersQuery = useUserList(
    {
      page: 1,
      limit: 100,
      poleId: id.length > 0 ? id : undefined,
      order: "ASC",
      orderBy: "fullName",
    },
    Boolean(open && id.length > 0),
  );
  const removePole = useCompetencyPoleDelete();
  const [confirmForId, setConfirmForId] = useState<string | null>(null);
  const reportedMissingFor = useRef<string | null>(null);

  const pole =
    poleQuery.data?.error || !poleQuery.data?.data
      ? null
      : poleQuery.data.data;
  const departments = departmentsQuery.data?.data ?? [];
  const departmentName =
    pole &&
    (departments.find((department) => department.id === pole.departmentId)
      ?.name ??
      pole.departmentId);

  const members =
    membersQuery.data?.error || !membersQuery.data?.data
      ? []
      : membersQuery.data.data.items;
  const memberCount = membersQuery.data?.data?.meta.total ?? members.length;
  const membersFailed = Boolean(membersQuery.data?.error) || membersQuery.isError;
  const blocked = !membersQuery.isPending && !membersFailed && memberCount > 0;
  const confirmOpen = confirmForId === id && id.length > 0;

  useEffect(() => {
    reportedMissingFor.current = null;
  }, [id]);

  useEffect(() => {
    if (!open || !id) return;
    const res = poleQuery.data;
    if (!res?.error || res.code !== ErrorCode.RESOURCE_NOT_FOUND) return;
    if (reportedMissingFor.current === id) return;
    reportedMissingFor.current = id;
    toast.error(getApiErrorMessage(res, t("errors.poles.missing")));
    onMissing();
  }, [open, id, poleQuery.data, onMissing]);

  function close() {
    setConfirmForId(null);
    onOpenChange(false);
  }

  async function confirmDelete() {
    reportedMissingFor.current = id;
    const toastId = toast.loading(t("org.poles.form.deleting"));
    const res = await removePole.mutateAsync(id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        router,
        fallbackMessage: t("errors.poles.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("org.poles.deleteHasMembers"), { id: toastId });
            setConfirmForId(null);
            return true;
          }
          return false;
        },
      });
      if (res.code === ErrorCode.RESOURCE_NOT_FOUND) {
        reportedMissingFor.current = id;
        setConfirmForId(null);
        onMissing();
      }
      if (res.code === ErrorCode.RESOURCE_IN_USE) {
        setConfirmForId(null);
      }
      return;
    }
    reportedMissingFor.current = id;
    toast.success(t("org.poles.deleted"), { id: toastId });
    setConfirmForId(null);
    onDeleted();
  }

  const loadError =
    poleQuery.data?.error === true
      ? getApiErrorMessage(poleQuery.data, t("errors.poles.unavailable"))
      : poleQuery.isError
        ? t("errors.poles.unavailable")
        : null;

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("org.poles.detail.title")}</DrawerTitle>
            <DrawerDescription>
              {pole?.name ?? t("org.poles.detail.title")}
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {poleQuery.isPending ? (
              <p className="text-sm text-muted-foreground">
                {t("org.poles.detail.loading")}
              </p>
            ) : null}
            {loadError &&
            poleQuery.data?.code !== ErrorCode.RESOURCE_NOT_FOUND ? (
              <p className="text-sm text-destructive" role="alert">
                {loadError}
              </p>
            ) : null}
            {pole ? (
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Nom</dt>
                  <dd>{pole.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Code</dt>
                  <dd>
                    <Badge variant="secondary">{pole.code}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Direction</dt>
                  <dd>{departmentName}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Lead</dt>
                  <dd>
                    {pole.leadUserId ? (
                      <UserChip userId={pole.leadUserId} />
                    ) : (
                      <span className="text-muted-foreground">
                        {t("org.poles.leadUnset")}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            ) : null}
            <section className="space-y-2">
              <h3 className="text-sm font-medium">
                {t("org.poles.detail.membersTitle")}
              </h3>
              {membersQuery.isPending ? (
                <p className="text-sm text-muted-foreground">
                  {t("org.poles.detail.membersLoading")}
                </p>
              ) : null}
              {membersFailed ? (
                <p className="text-sm text-destructive" role="alert">
                  {t("org.poles.detail.membersFailed")}
                </p>
              ) : null}
              {!membersQuery.isPending && !membersFailed && members.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("org.poles.detail.membersEmpty")}
                </p>
              ) : null}
              {members.length > 0 ? (
                <ul className="divide-y divide-border">
                  {members.map((member) => (
                    <li
                      key={member.userId}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <Link
                        href={`/people/${member.userId}`}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {member.fullName}
                      </Link>
                      <span className="text-sm text-muted-foreground">
                        {member.isActive
                          ? t("org.poles.detail.statusActive")
                          : t("org.poles.detail.statusInactive")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>
              Fermer
            </Button>
            <Can rolesAny={POLE_WRITE_ROLES}>
              <Button
                type="button"
                variant="outline"
                disabled={!pole}
                onClick={() => {
                  if (pole) onEdit(pole);
                }}
              >
                Modifier
              </Button>
              {blocked ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex" tabIndex={0}>
                      <Button type="button" variant="destructive" disabled>
                        Supprimer
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="z-[100010]">
                    {t("org.poles.detail.deleteBlocked")}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={membersQuery.isPending || removePole.isPending}
                  onClick={() => setConfirmForId(id)}
                >
                  Supprimer
                </Button>
              )}
            </Can>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(next) => {
          if (!next) setConfirmForId(null);
        }}
        title={t("org.poles.detail.deleteTitle")}
        description={`Le pôle ${pole?.name ?? "sélectionné"} sera supprimé.`}
        confirmLabel={t("org.poles.detail.deleteConfirm")}
        confirmVariant="destructive"
        pending={removePole.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}