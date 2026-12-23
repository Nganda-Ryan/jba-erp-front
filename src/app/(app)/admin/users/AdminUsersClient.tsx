"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import ContentLayout from "@/components/cards/ContentLayout";
import { DrawerCreateUser } from "./DrawerCreateUser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CanCatalog } from "@/components/auth/CanCatalog";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useUserList, useUserStatus } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { roleLabel } from "@/lib/rbac/roles";
import { useSessionUser } from "@/store/sessionUserStore";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

function StatusToggle({
  userId,
  isActive,
}: {
  userId: string;
  isActive: boolean;
}) {
  const router = useRouter();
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
          void mutation.mutateAsync({ isActive: !isActive }).then((res) => {
            if (res.error) {
              applyApiMutationError({
                res,
                router,
                fallbackMessage: t("errors.users.status"),
              });
              return;
            }
            toast.success(isActive ? "Compte désactivé." : "Compte activé.");
            setConfirmOpen(false);
          })
        }
      />
    </>
  );
}

export function AdminUsersClient() {
  const session = useSessionUser();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [orderBy, setOrderBy] = useState<"fullName" | "email">("fullName");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");

  const listQuery = useUserList({
    page,
    limit: pageSize,
    order,
    orderBy,
    q: q.trim() || undefined,
    isActive: status === "true" ? true : status === "false" ? false : undefined,
  });
  const users = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("errors.users.list"))
      : listQuery.isError
        ? t("errors.users.list")
        : null;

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
        render: (_value, row) =>
          session?.userId === row.userId ? null : (
            <div className="flex justify-end">
              <StatusToggle userId={row.userId} isActive={row.isActive} />
            </div>
          ),
      },
    ],
    [session?.userId],
  );

  return (
    <ContentLayout
      title="Collaborateurs"
      description={
        listError
          ? listError
          : users
            ? `${users.meta.total} compte${users.meta.total > 1 ? "s" : ""}`
            : "Création, consultation et activation."
      }
      actions={
        <CanCatalog permission={CATALOG_PERMISSION.usersWrite}>
          <DrawerCreateUser />
        </CanCatalog>
      }
    >
      <ResponsiveTable
        columns={columns}
        data={users?.items ?? []}
        keyField="userId"
        isLoading={listQuery.isPending}
        searchPlaceholder="Nom ou email"
        pagination={{
          totalItems: users?.meta.total ?? 0,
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
