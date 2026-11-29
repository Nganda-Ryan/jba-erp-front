"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Can } from "@/components/auth/Can";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  OrganizationDepartmentHeaderActions,
  OrganizationDepartmentHeaderTitle,
} from "@/components/features/organization/departments/OrganizationDepartmentHeader";
import { OrganizationDepartmentPanel } from "@/components/features/organization/departments/OrganizationDepartmentPanel";
import { DrawerDepartmentForm } from "@/components/features/organization/departments/DrawerDepartmentForm";
import { SidenavLayout, type SidenavItem } from "@/components/layout/SidenavLayout";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDepartmentDelete, useDepartmentList } from "@/hooks/useDepartments";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

const EMPTY_DEPARTMENTS: DepartmentDto[] = [];

export default function OrganizationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, isPending, isError } = useDepartmentList();
  const items = data?.data ?? EMPTY_DEPARTMENTS;
  const hasError = isError || data?.error === true;

  const removeDepartment = useDepartmentDelete();
  const [departmentFormOpen, setDepartmentFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentDto | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<DepartmentDto | null>(null);
  const [poleFormOpen, setPoleFormOpen] = useState(false);
  const [editingPole, setEditingPole] = useState<CompetencyPoleDto | null>(null);

  const requestedId = searchParams.get("departmentId");
  const selected =
    items.find((department) => department.id === requestedId) ?? items[0] ?? null;

  const navItems: SidenavItem[] = items.map((department) => ({
    id: department.id,
    label: department.name,
    description: department.code,
    icon: Building2,
  }));

  function setSelectedDepartmentId(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tab");
    params.set("departmentId", id);
    router.replace(`/organization?${params.toString()}`, { scroll: false });
  }

  function openCreateDepartment() {
    setPoleFormOpen(false);
    setEditingDepartment(null);
    setDepartmentFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("org.department.form.deleting"));
    const res = await removeDepartment.mutateAsync(deleteTarget.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        router,
        fallbackMessage: t("errors.departments.delete"),
        onDomainError: (response) => {
          if (response.code === "RES_2003") {
            toast.error(t("errors.departments.deleteHasPoles"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("org.department.deleted"), { id: toastId });
    if (requestedId === deleteTarget.id) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("departmentId");
      params.delete("tab");
      const query = params.toString();
      router.replace(query ? `/organization?${query}` : "/organization", {
        scroll: false,
      });
    }
    setDeleteTarget(null);
  }

  return (
    <>
      <PageBreadcrumb
        pageTitle="Organisation"
        pageDescription={t("org.page.description")}
      />

      {hasError ? (
        <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive">
          {getApiErrorMessage(data, t("errors.departments.load"))}
        </p>
      ) : isPending ? (
        <SidenavLayout
          title={t("org.department.navTitle")}
          items={[
            {
              id: "loading",
              label: t("org.department.detail.loading"),
              icon: Building2,
            },
          ]}
          activeId="loading"
          onActiveChange={() => undefined}
        >
          <p className="text-sm text-muted-foreground">
            {t("org.department.detail.loading")}
          </p>
        </SidenavLayout>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">{t("org.department.empty")}</p>
          <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
            <Button type="button" className="mt-4" onClick={openCreateDepartment}>
              {t("org.department.new")}
            </Button>
          </Can>
        </div>
      ) : (
        <SidenavLayout
          title={t("org.department.navTitle")}
          items={navItems}
          activeId={selected?.id ?? items[0].id}
          onActiveChange={setSelectedDepartmentId}
          headerTitle={
            selected ? (
              <OrganizationDepartmentHeaderTitle department={selected} />
            ) : undefined
          }
          headerActions={
            selected ? (
              <OrganizationDepartmentHeaderActions
                department={selected}
                onEdit={(department) => {
                  setPoleFormOpen(false);
                  setEditingPole(null);
                  setEditingDepartment(department);
                  setDepartmentFormOpen(true);
                }}
                onDelete={setDeleteTarget}
                onCreatePole={() => {
                  setDepartmentFormOpen(false);
                  setEditingPole(null);
                  setPoleFormOpen(true);
                }}
              />
            ) : null
          }
          sidebarHeader={
            <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
              <Button
                type="button"
                size="sm"
                className="w-full"
                onClick={openCreateDepartment}
              >
                {t("org.department.new")}
              </Button>
            </Can>
          }
        >
          {selected ? (
            <OrganizationDepartmentPanel
              key={selected.id}
              department={selected}
              formOpen={poleFormOpen}
              editingPole={editingPole}
              onEditingPoleChange={setEditingPole}
              onFormOpenChange={setPoleFormOpen}
            />
          ) : null}
        </SidenavLayout>
      )}

      {departmentFormOpen ? (
        <DrawerDepartmentForm
          key={editingDepartment?.id ?? "create"}
          open
          department={editingDepartment}
          onOpenChange={(open) => {
            setDepartmentFormOpen(open);
            if (!open) setEditingDepartment(null);
          }}
          onSaved={(saved) => {
            if (saved) setSelectedDepartmentId(saved.id);
          }}
          onMissing={() => {
            const params = new URLSearchParams(searchParams.toString());
            params.delete("departmentId");
            const query = params.toString();
            router.replace(query ? `/organization?${query}` : "/organization", {
              scroll: false,
            });
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("org.department.detail.deleteTitle")}
        description={`La direction ${deleteTarget?.name ?? "sélectionnée"} sera supprimée.`}
        confirmLabel={t("org.department.detail.deleteConfirm")}
        confirmVariant="destructive"
        pending={removeDepartment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
