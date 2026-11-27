"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Can } from "@/components/auth/Can";
import ContentLayout from "@/components/cards/ContentLayout";
import { Button } from "@/components/ui/button";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useDepartmentList } from "@/hooks/useDepartments";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import { cn } from "@/lib/utils";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

import { DepartmentDetailDrawer } from "./DepartmentDetailDrawer";
import { DepartmentFormDrawer } from "./DepartmentFormDrawer";
import { UserChip } from "./UserChip";

type FormState =
  | { mode: "create" }
  | { mode: "edit"; department: DepartmentDto };

export function OrganizationClient() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "poles" ? "poles" : "departments";
  const departmentId = searchParams.get("departmentId");
  const { data, isPending, error } = useDepartmentList(tab === "departments");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [q, setQ] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  const filtered = useMemo(() => {
    const items = data ?? [];
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        item.code.toLowerCase().includes(needle),
    );
  }, [data, q]);

  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);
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
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Organisation" className="flex gap-1 border-b border-border">
        <Link
          href="/organization?tab=departments"
          aria-current={tab === "departments" ? "page" : undefined}
          className={cn(
            "px-3 py-2 text-sm",
            tab === "departments"
              ? "border-b-2 border-primary font-medium"
              : "text-muted-foreground",
          )}
        >
          Directions
        </Link>
        <Link
          href={
            departmentId
              ? `/organization?tab=poles&departmentId=${departmentId}`
              : "/organization?tab=poles"
          }
          aria-current={tab === "poles" ? "page" : undefined}
          className={cn(
            "px-3 py-2 text-sm",
            tab === "poles"
              ? "border-b-2 border-primary font-medium"
              : "text-muted-foreground",
          )}
        >
          Pôles
        </Link>
      </nav>

      {tab === "poles" ? (
        <ContentLayout title="Pôles" description="Les pôles seront branchés ensuite.">
          <p className="px-3 py-4 text-sm text-muted-foreground">
            {departmentId
              ? "Le filtre de direction est conservé pour le prochain branchement."
              : "Cet onglet n'est pas encore disponible."}
          </p>
        </ContentLayout>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
            Les 4 directions de JBA Digital sont créées au déploiement.
          </p>
          <ContentLayout
            title="Directions"
            description={
              error
                ? error.message
                : data
                  ? `${data.length} direction${data.length > 1 ? "s" : ""}`
                  : "Directions de JBA Digital."
            }
            actions={
              <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
                <Button type="button" onClick={() => setForm({ mode: "create" })}>
                  Nouvelle direction
                </Button>
              </Can>
            }
          >
            <ResponsiveTable
              columns={columns}
              data={pageItems}
              keyField="id"
              isLoading={isPending}
              searchPlaceholder="Nom ou code"
              onRowClick={(row) => setDetailId(row.id)}
              pagination={{
                totalItems: filtered.length,
                currentPage: page,
                pageSize,
                onPageChange: setPage,
                onPageSizeChange: (size) => {
                  setPageSize(size);
                  setPage(1);
                },
                onSearchChange: (term) => {
                  setQ(term);
                  setPage(1);
                },
              }}
            />
          </ContentLayout>
        </div>
      )}

      {detailId && !form ? (
        <DepartmentDetailDrawer
          departmentId={detailId}
          onClose={() => setDetailId(null)}
          onEdit={(department) => setForm({ mode: "edit", department })}
          onDeleted={() => setDetailId(null)}
          onMissing={() => setDetailId(null)}
        />
      ) : null}

      {form ? (
        <DepartmentFormDrawer
          key={form.mode === "edit" ? form.department.id : "create"}
          mode={form.mode}
          department={form.mode === "edit" ? form.department : undefined}
          onClose={() => setForm(null)}
          onSaved={() => {
            if (form.mode === "edit") setDetailId(form.department.id);
            setForm(null);
          }}
          onMissing={() => {
            setDetailId(null);
            setForm(null);
          }}
        />
      ) : null}
    </div>
  );
}
