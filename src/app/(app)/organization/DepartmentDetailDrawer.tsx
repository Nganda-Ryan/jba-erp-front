"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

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
import {
  useCompetencyPoles,
  useDepartment,
  useDepartmentDelete,
} from "@/hooks/useDepartments";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

import {
  DEPARTMENT_HAS_POLES_MESSAGE,
  DEPARTMENT_MISSING_MESSAGE,
  isDepartmentBlockedByPoles,
  isDepartmentMissing,
  isPermissionDenied,
  polesBlockHint,
  reloadRolesAfterDenied,
} from "./department-errors";
import { UserChip } from "./UserChip";

export function DepartmentDetailDrawer({
  departmentId,
  onClose,
  onEdit,
  onDeleted,
  onMissing,
}: {
  departmentId: string;
  onClose: () => void;
  onEdit: (department: DepartmentDto) => void;
  onDeleted: () => void;
  onMissing: () => void;
}) {
  const router = useRouter();
  const departmentQuery = useDepartment(departmentId);
  const polesQuery = useCompetencyPoles(departmentId);
  const removeDepartment = useDepartmentDelete();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const reportedMissing = useRef(false);
  const department = departmentQuery.data;
  const poles = polesQuery.data ?? [];
  const poleCount = poles.length;
  const blocked = !polesQuery.isPending && !polesQuery.isError && poleCount > 0;

  useEffect(() => {
    if (!isDepartmentMissing(departmentQuery.error) || reportedMissing.current) {
      return;
    }
    reportedMissing.current = true;
    toast.error(DEPARTMENT_MISSING_MESSAGE);
    onMissing();
  }, [departmentQuery.error, onMissing]);

  function handleDeleteError(error: unknown) {
    if (isDepartmentBlockedByPoles(error)) {
      setDeleteError(DEPARTMENT_HAS_POLES_MESSAGE);
      return;
    }
    if (isPermissionDenied(error)) {
      setConfirmOpen(false);
      void reloadRolesAfterDenied(() => router.refresh());
      return;
    }
    if (isDepartmentMissing(error)) {
      setConfirmOpen(false);
      toast.error(DEPARTMENT_MISSING_MESSAGE);
      onMissing();
      return;
    }
    toast.error(error instanceof Error ? error.message : "Suppression impossible.");
  }

  return (
    <>
      <Drawer
        open
        onOpenChange={(next) => {
          if (!next) onClose();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>Détail de la direction</DrawerTitle>
            <DrawerDescription>
              {department?.name ?? "Consultation de la direction."}
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {departmentQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Chargement de la direction.</p>
            ) : null}
            {departmentQuery.isError && !isDepartmentMissing(departmentQuery.error) ? (
              <p className="text-sm text-destructive" role="alert">
                {departmentQuery.error.message}
              </p>
            ) : null}
            {department ? (
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Nom</dt>
                  <dd>{department.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Code</dt>
                  <dd>
                    <Badge variant="secondary">{department.code}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Chef de direction</dt>
                  <dd>
                    {department.headUserId ? (
                      <UserChip userId={department.headUserId} />
                    ) : (
                      <span className="text-muted-foreground">Non désigné</span>
                    )}
                  </dd>
                </div>
              </dl>
            ) : null}
            <section className="space-y-2">
              <h3 className="text-sm font-medium">Pôles</h3>
              {polesQuery.isPending ? (
                <p className="text-sm text-muted-foreground">Chargement des pôles.</p>
              ) : null}
              {polesQuery.isError ? (
                <p className="text-sm text-destructive" role="alert">
                  Impossible de vérifier les pôles.
                </p>
              ) : null}
              {!polesQuery.isPending && !polesQuery.isError && poles.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun pôle.</p>
              ) : null}
              {poles.length > 0 ? (
                <ul className="divide-y divide-border">
                  {poles.map((pole) => (
                    <li key={pole.id} className="flex flex-col gap-1 py-2">
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <span className="font-medium">{pole.name}</span>
                        <Badge variant="secondary">{pole.code}</Badge>
                      </span>
                      {pole.leadUserId ? (
                        <UserChip userId={pole.leadUserId} />
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Lead non désigné
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
              <Link
                href={`/organization?tab=poles&departmentId=${departmentId}`}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                onClick={onClose}
              >
                Voir dans l&apos;onglet Pôles
              </Link>
            </section>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Fermer
            </Button>
            <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
              <Button
                type="button"
                variant="outline"
                disabled={!department}
                onClick={() => {
                  if (department) onEdit(department);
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
                    {polesBlockHint(poleCount)}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={polesQuery.isPending || removeDepartment.isPending}
                  onClick={() => {
                    setDeleteError(null);
                    setConfirmOpen(true);
                  }}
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
        onOpenChange={setConfirmOpen}
        title="Supprimer cette direction ?"
        description={
          deleteError ??
          `La direction ${department?.name ?? "sélectionnée"} sera supprimée.`
        }
        confirmLabel="Supprimer"
        confirmVariant="destructive"
        pending={removeDepartment.isPending}
        onConfirm={() =>
          removeDepartment.mutate(departmentId, {
            onSuccess: () => {
              toast.success("Direction supprimée.");
              setConfirmOpen(false);
              onDeleted();
            },
            onError: handleDeleteError,
          })
        }
      />
    </>
  );
}
