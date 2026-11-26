"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import ContentLayout from "@/components/cards/ContentLayout";
import { CreateUserDrawer } from "./CreateUserDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Can } from "@/components/auth/Can";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useUserList, useUserStatus } from "@/hooks/useUsers";
import { roleLabel, USER_WRITE_ROLES } from "@/lib/rbac/roles";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

function StatusToggle({
  userId,
  isActive,
}: {
  userId: string;
  isActive: boolean;
}) {
  const mutation = useUserStatus(userId);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={mutation.isPending}
        onClick={(event) => {
          event.stopPropagation();
          setConfirmOpen(true);
        }}
      >
        {isActive ? "Désactiver" : "Activer"}
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isActive ? "Désactiver ce compte ?" : "Réactiver ce compte ?"}
        description={
          isActive
            ? "La personne ne pourra plus se connecter tant que le compte restera inactif."
            : "La personne pourra de nouveau se connecter avec cet email."
        }
        confirmLabel={isActive ? "Désactiver" : "Activer"}
        confirmVariant={isActive ? "destructive" : "default"}
        pending={mutation.isPending}
        onConfirm={() =>
          mutation.mutate(
            { isActive: !isActive },
            {
              onSuccess: () => {
                toast.success(isActive ? "Compte désactivé." : "Compte activé.");
                setConfirmOpen(false);
              },
              onError: (error) => toast.error(error.message),
            },
          )
        }
      />
    </>
  );
}

export function AdminUsersClient() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [orderBy, setOrderBy] = useState<"fullName" | "email">("fullName");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");

  const { data, isPending, error } = useUserList({
    page,
    limit: pageSize,
    order,
    orderBy,
    q: q.trim() || undefined,
    isActive: status === "true" ? true : status === "false" ? false : undefined,
  });

  const columns = useMemo<TableColumn<UserResponseDto>[]>(
    () => [
      {
        key: "fullName",
        label: "Nom",
        priority: "high",
        sortable: true,
        sortKey: "fullName",
      },
      {
        key: "email",
        label: "Email",
        priority: "high",
        sortable: true,
        sortKey: "email",
      },
      {
        key: "roles",
        label: "Rôles",
        priority: "medium",
        render: (_value, row) => (
          <div className="flex flex-wrap gap-1">
            {row.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {roleLabel(role)}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        key: "isActive",
        label: "Statut",
        priority: "high",
        filter: {
          values: [
            { label: "Actif", value: "true" },
            { label: "Inactif", value: "false" },
          ],
        },
        render: (_value, row) => (
          <Badge variant={row.isActive ? "success" : "danger"}>
            {row.isActive ? "Actif" : "Inactif"}
          </Badge>
        ),
      },
      {
        key: "userId",
        label: "",
        priority: "low",
        render: (_value, row) => (
          <div className="flex justify-end">
            <StatusToggle userId={row.userId} isActive={row.isActive} />
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <ContentLayout
      title="Collaborateurs"
      description={
        error
          ? error.message
          : data
            ? `${data.meta.total} compte${data.meta.total > 1 ? "s" : ""}`
            : "Création, consultation et activation."
      }
      actions={
        <Can rolesAny={USER_WRITE_ROLES}>
          <CreateUserDrawer />
        </Can>
      }
    >
      <ResponsiveTable
        columns={columns}
        data={data?.items ?? []}
        keyField="userId"
        isLoading={isPending}
        searchPlaceholder="Nom ou email"
        pagination={{
          totalItems: data?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order,
          orderBy,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onSearchChange: (term) => {
            setQ(term);
            setPage(1);
          },
          onFilterChange: (next) => {
            setStatus(next.isActive ?? "");
            setPage(1);
          },
          onSortChange: (nextOrderBy, nextOrder) => {
            setOrderBy(nextOrderBy === "email" ? "email" : "fullName");
            setOrder(nextOrder);
            setPage(1);
          },
        }}
      />
    </ContentLayout>
  );
}
