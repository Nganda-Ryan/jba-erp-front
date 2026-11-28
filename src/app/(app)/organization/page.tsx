"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Can } from "@/components/auth/Can";
import ContentLayout from "@/components/cards/ContentLayout";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DepartmentDetailDrawer } from "@/components/features/organization/departments/DepartmentDetailDrawer";
import { DepartmentFormDrawer } from "@/components/features/organization/departments/DepartmentFormDrawer";
import { DepartmentTableActions } from "@/components/features/organization/departments/DepartmentTableActions";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import {
  useCompetencyPoleList,
  useDepartmentDelete,
  useDepartmentList,
} from "@/hooks/useDepartments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { DEPARTMENT_WRITE_ROLES, hasSomeRole } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";
import type {
  CompetencyPoleDto,
  DepartmentDto,
} from "@/types/dto/organization/departments.dto";

const EMPTY_DEPARTMENTS: DepartmentDto[] = [];
const EMPTY_POLES: CompetencyPoleDto[] = [];

const TAB_TRIGGER_CLASS =
  "relative z-[1] -mb-px h-full flex-none rounded-none border-x-0 border-t-0 border-b-2 border-transparent px-3 py-2 font-normal text-muted-foreground shadow-none after:hidden focus-visible:border-x-0 focus-visible:border-t-0 focus-visible:ring-0 focus-visible:outline-none data-active:border-x-0 data-active:border-t-0 data-active:border-b-primary data-active:bg-transparent data-active:font-medium data-active:text-foreground data-active:shadow-none dark:data-active:border-x-0 dark:data-active:border-t-0 dark:data-active:border-b-primary dark:data-active:bg-transparent";

export default function OrganizationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "poles" ? "poles" : "departments";
  const departmentId = searchParams.get("departmentId");

  function setTab(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.replace(`/organization?${params.toString()}`, { scroll: false });
  }
  const { data, isPending, isError } = useDepartmentList();
  const items = data?.data ?? EMPTY_DEPARTMENTS;
  const hasError = isError || data?.error === true;
  const polesQuery = useCompetencyPoleList();
  const poles =
    polesQuery.data?.error || !polesQuery.data?.data
      ? EMPTY_POLES
      : polesQuery.data.data;
  const polesFailed = Boolean(polesQuery.data?.error) || polesQuery.isError;
  const polesReady = !polesQuery.isPending && !polesFailed;
  const visiblePoles = departmentId
    ? poles.filter((pole) => pole.departmentId === departmentId)
    : poles;
  const departmentNameById = new Map(
    items.map((department) => [department.id, department.name]),
  );
  const roles = useSessionRoles();
  const canWrite = hasSomeRole(roles, DEPARTMENT_WRITE_ROLES);
  const removeDepartment = useDepartmentDelete();
  const [detailId, setDetailId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DepartmentDto | null>(null);

  function openEdit(department: DepartmentDto) {
    setEditing(department);
    setFormOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("org.department.form.deleting"));
    const res = await removeDepartment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.departments.delete")), {
        id: toastId,
      });
      if (isPermissionDenied(res)) {
        setDeleteTarget(null);
        void refreshAppSessionAfterDenied(() => router.refresh());
      }
      return;
    }
    toast.success(t("org.department.deleted"), { id: toastId });
    if (detailId === deleteTarget.id) setDetailId(null);
    setDeleteTarget(null);
  }

  const columns = useMemo<TableColumn<DepartmentDto>[]>(
    () => [
      {
        key: "name",
        label: "Direction",
        priority: "high",
        render: (_value, row) => <span className="font-medium">{row.name}</span>,
      },
      {
        key: "code",
        label: "Code",
        priority: "high",
        render: (_value, row) => row.code,
      },
      {
        key: "id",
        label: t("org.department.table.poles"),
        priority: "medium",
        render: (_value, row) =>
          polesReady
            ? poles.filter((pole) => pole.departmentId === row.id).length
            : "…",
      },
      {
        key: "headUserId",
        label: "Chef de direction",
        priority: "high",
        render: (_value, row) =>
          row.headUserId ? (
            <UserChip userId={row.headUserId} />
          ) : (
            <span className="text-muted-foreground">Non désigné</span>
          ),
      },
      ...(canWrite
        ? [
            {
              key: "actions",
              label: "",
              priority: "high" as const,
              render: (_value: unknown, row: DepartmentDto) => (
                <DepartmentTableActions
                  department={row}
                  poleCount={
                    polesReady
                      ? poles.filter((pole) => pole.departmentId === row.id)
                          .length
                      : null
                  }
                  onEdit={openEdit}
                  onDelete={setDeleteTarget}
                />
              ),
            },
          ]
        : []),
    ],
    [canWrite, poles, polesReady],
  );

  return (
    <>
      <PageBreadcrumb
        pageTitle="Organisation"
        pageDescription="Directions de JBA Digital."
      />
      <Tabs
        value={tab}
        onValueChange={setTab}
        className="flex flex-col gap-3"
      >
        <TabsList
          variant="line"
          aria-label="Organisation"
          className="h-auto w-full justify-start gap-1 overflow-visible rounded-none border-b border-border p-0"
        >
          <TabsTrigger value="departments" className={TAB_TRIGGER_CLASS}>
            Directions
          </TabsTrigger>
          <TabsTrigger value="poles" className={TAB_TRIGGER_CLASS}>
            Pôles
          </TabsTrigger>
        </TabsList>

        <TabsContent value="departments" className="flex flex-col gap-3">
          <ContentLayout
            title="Directions"
            description={
              hasError
                ? getApiErrorMessage(data, t("errors.departments.load"))
                : `${items.length} direction${items.length > 1 ? "s" : ""}`
            }
            actions={
              <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
                <Button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  Nouvelle direction
                </Button>
              </Can>
            }
          >
            <ResponsiveTable
              columns={columns}
              data={items}
              keyField="id"
              isLoading={isPending}
              searchPlaceholder="Nom ou code"
              searchKey={["name", "code"]}
              onRowClick={(row) => setDetailId(row.id)}
            />
          </ContentLayout>
        </TabsContent>

        <TabsContent value="poles" className="flex flex-col gap-3">
          <ContentLayout
            title={t("org.poles.title")}
            description={
              polesFailed
                ? getApiErrorMessage(polesQuery.data, t("errors.poles.load"))
                : t("org.poles.description")
            }
          >
            {departmentId && polesReady && visiblePoles.length === 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {t("org.poles.emptyFilter")}
              </p>
            ) : (
              <ResponsiveTable
                columns={[
                  {
                    key: "name",
                    label: "Pôle",
                    priority: "high",
                    render: (_value, row) => (
                      <span className="font-medium">{row.name}</span>
                    ),
                  },
                  {
                    key: "code",
                    label: "Code",
                    priority: "high",
                    render: (_value, row) => row.code,
                  },
                  {
                    key: "departmentId",
                    label: "Direction",
                    priority: "high",
                    render: (_value, row) =>
                      departmentNameById.get(row.departmentId) ??
                      row.departmentId,
                  },
                  {
                    key: "leadUserId",
                    label: "Lead",
                    priority: "medium",
                    render: (_value, row) =>
                      row.leadUserId ? (
                        <UserChip userId={row.leadUserId} />
                      ) : (
                        <span className="text-muted-foreground">
                          {t("org.poles.leadUnset")}
                        </span>
                      ),
                  },
                ]}
                data={visiblePoles}
                keyField="id"
                isLoading={polesQuery.isPending}
                searchPlaceholder="Nom ou code"
                searchKey={["name", "code"]}
              />
            )}
          </ContentLayout>
        </TabsContent>

        <DepartmentDetailDrawer
          open={Boolean(detailId) && !formOpen}
          departmentId={detailId}
          onOpenChange={(open) => {
            if (!open) setDetailId(null);
          }}
          onEdit={(department) => {
            setEditing(department);
            setFormOpen(true);
          }}
          onDeleted={() => setDetailId(null)}
          onMissing={() => setDetailId(null)}
        />

        {formOpen ? (
          <DepartmentFormDrawer
            key={editing?.id ?? "create"}
            open
            department={editing}
            onOpenChange={(open) => {
              setFormOpen(open);
              if (!open) setEditing(null);
            }}
            onSaved={() => {
              if (editing) setDetailId(editing.id);
            }}
            onMissing={() => setDetailId(null)}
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
      </Tabs>
    </>
  );
}