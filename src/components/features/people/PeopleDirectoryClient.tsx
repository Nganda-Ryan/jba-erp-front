"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MoreHorizontal,
  Pencil,
  Plus,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { replaceSearchParams } from "@/lib/navigation/replace-search-params";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { useSessionUser } from "@/store/sessionUserStore";
import type { OrgMemberProfileDto } from "@/types/dto/organization/org-member-profile.dto";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

const DrawerCreateAccount = dynamic(
  () =>
    import("@/components/features/people/DrawerCreateAccount").then(
      (module) => module.DrawerCreateAccount,
    ),
  { ssr: false },
);
const DrawerUserAccountForm = dynamic(
  () =>
    import("@/components/features/people/DrawerUserAccountForm").then(
      (module) => module.DrawerUserAccountForm,
    ),
  { ssr: false },
);
const DrawerUserProfileForm = dynamic(
  () =>
    import("@/components/features/people/DrawerUserProfileForm").then(
      (module) => module.DrawerUserProfileForm,
    ),
  { ssr: false },
);
const UserAccountStatusConfirm = dynamic(
  () =>
    import("@/components/features/people/UserAccountStatusConfirm").then(
      (module) => module.UserAccountStatusConfirm,
    ),
  { ssr: false },
);

type PeopleDirectoryClientProps = {
  onListMeta?: (total: number | null, error: string | null) => void;
};

const PEOPLE_SEARCH_DEBOUNCE_MS = 300;

function parseStatusParam(value: string | null): "active" | "inactive" | "all" {
  if (value === "inactive" || value === "all") return value;
  return "active";
}

function statusToIsActive(status: "active" | "inactive" | "all"): boolean | undefined {
  if (status === "all") return undefined;
  return status === "active";
}

function orgProfileFromUser(user: UserResponseDto): OrgMemberProfileDto | null {
  const scheduleProfileId = user.org.scheduleProfileId;
  if (!scheduleProfileId) return null;
  return {
    userId: user.userId,
    poleId: user.org.poleId,
    scheduleProfileId,
    remoteSuspendedUntil: user.org.remoteSuspendedUntil,
    onboardingCompletedAt: user.org.onboardingCompletedAt ?? null,
  };
}

export function PeopleDirectoryClient({ onListMeta }: PeopleDirectoryClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();

  const [createOpen, setCreateOpen] = useState(false);
  const [sheetUser, setSheetUser] = useState<UserResponseDto | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(10, Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20),
  );
  const q = searchParams.get("q") ?? "";
  const poleId = searchParams.get("poleId") ?? "";
  const status = parseStatusParam(searchParams.get("status"));
  const isActive = statusToIsActive(status);
  const replaceParams = useCallback(
    (patch: Record<string, string | null>) => {
      replaceSearchParams(pathname, patch);
    },
    [pathname],
  );

  const listQuery = useUserList({
    page,
    limit: pageSize,
    order: "ASC",
    orderBy: "fullName",
    q: q.trim() || undefined,
    poleId: poleId || undefined,
    isActive,
  });

  const users = listQuery.data?.error ? null : listQuery.data?.data;
  const poles = useMemo(() => users?.poles ?? [], [users?.poles]);
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("errors.users.list"))
      : listQuery.isError
        ? t("errors.users.list")
        : null;

  useEffect(() => {
    onListMeta?.(users?.meta.total ?? null, listError);
  }, [users?.meta.total, listError, onListMeta]);

  const sheetProfile = sheetUser ? orgProfileFromUser(sheetUser) : null;
  const sheetAllowed = sheetUser?.allowedActions ?? [];
  const sheetCanToggleStatus =
    sheetUser &&
    session?.userId !== sheetUser.userId &&
    canPerform(USER_SHEET_ACTION.statusUpdate, sheetAllowed);

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (status !== "all") next.status = status;
    if (poleId) next.poleId = poleId;
    return next;
  }, [poleId, status]);

  const tableFilters = useMemo(
    () => [
      {
        key: "status",
        label: t("people.filter.status"),
        allOptionLabel: t("people.filter.statusAll"),
        values: [
          { value: "active", label: t("people.filter.statusActive") },
          { value: "inactive", label: t("people.filter.statusInactive") },
        ],
      },
      {
        key: "poleId",
        label: t("people.filter.pole"),
        allOptionLabel: t("people.filter.poleAll"),
        values: poles.map((pole) => ({
          value: pole.id,
          label: pole.name,
        })),
      },
    ],
    [poles],
  );

  const columns = useMemo<TableColumn<UserResponseDto>[]>(
    () => [
      {
        key: "fullName",
        label: t("people.table.collaborator"),
        priority: "high",
        render: (_value, row) => (
          <span className="inline-flex min-w-0 items-center gap-2">
            <Avatar name={row.fullName} size="sm" />
            <span className="flex min-w-0 flex-col">
              <span className="inline-flex min-w-0 items-center gap-2">
                <UserChip user={row} variant="name" />
                {row.isPoleLead ? (
                  <Badge variant="info">{t("people.badge.lead")}</Badge>
                ) : null}
              </span>
              <span className="truncate text-xs text-muted-foreground" title={row.email}>
                {row.email}
              </span>
            </span>
          </span>
        ),
      },
      {
        key: "org",
        label: t("people.table.pole"),
        priority: "high",
        render: (_value, row) => row.org.poleName ?? t("people.poleUnset"),
      },
      {
        key: "isActive",
        filterKey: "status",
        label: t("people.table.status"),
        priority: "high",
        filter: {
          placement: "header",
          values: [
            { value: "active", label: t("people.filter.statusActive") },
            { value: "inactive", label: t("people.filter.statusInactive") },
          ],
        },
        render: (_value, row) => <AccountStatusBadge isActive={row.isActive} />,
      },
      {
        key: "actions",
        label: "",
        priority: "low",
        render: (_value, row) => {
          const allowed = row.allowedActions ?? [];
          const isSelf = session?.userId === row.userId;
          const canEditAccount = canPerform(USER_SHEET_ACTION.accountUpdate, allowed);
          const canEditProfile = canPerform(USER_SHEET_ACTION.profileUpdate, allowed);
          const canToggleStatus =
            !isSelf && canPerform(USER_SHEET_ACTION.statusUpdate, allowed);

          return (
            <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground"
                    aria-label={t("people.table.actions")}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <MoreHorizontal size={16} aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
                  <DropdownMenuItem asChild>
                    <Link href={`/people/${row.userId}`}>{t("people.action.view")}</Link>
                  </DropdownMenuItem>
                  {canEditAccount ? (
                    <DropdownMenuItem
                      onSelect={() => {
                        setSheetUser(row);
                        setAccountOpen(true);
                      }}
                    >
                      <Pencil aria-hidden />
                      {t("people.profile.action.editAccount")}
                    </DropdownMenuItem>
                  ) : null}
                  {canEditProfile ? (
                    <DropdownMenuItem
                      disabled={!orgProfileFromUser(row)}
                      onSelect={() => {
                        setSheetUser(row);
                        setProfileOpen(true);
                      }}
                    >
                      <Pencil aria-hidden />
                      {t("people.profile.action.editProfile")}
                    </DropdownMenuItem>
                  ) : null}
                  {canToggleStatus && row.isActive ? (
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => {
                        setSheetUser(row);
                        setStatusOpen(true);
                      }}
                    >
                      <UserRoundX aria-hidden />
                      {t("people.action.deactivate")}
                    </DropdownMenuItem>
                  ) : null}
                  {canToggleStatus && !row.isActive ? (
                    <DropdownMenuItem
                      onSelect={() => {
                        setSheetUser(row);
                        setStatusOpen(true);
                      }}
                    >
                      <UserRoundCheck aria-hidden />
                      {t("people.action.reactivate")}
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [session?.userId],
  );

  return (
    <>
      <ResponsiveTable
        columns={columns}
        data={users?.items ?? []}
        keyField="userId"
        isLoading={listQuery.isPending || listQuery.isPlaceholderData}
        searchPlaceholder={t("people.search")}
        searchDebounceMs={PEOPLE_SEARCH_DEBOUNCE_MS}
        initialSearch={q}
        initialSelectedFilters={columnFilterSelection}
        filters={tableFilters}
        getRowClassName={(row) =>
          row.isActive ? "" : "opacity-60 saturate-50"
        }
        onRowClick={(row) => router.push(`/people/${row.userId}`)}
        headerActions={
          <CanCatalog permission={CATALOG_PERMISSION.usersWrite}>
            <Button
              type="button"
              size="sm"
              aria-label={t("people.new")}
              className="max-md:size-9 max-md:px-0 md:h-8"
              onClick={() => setCreateOpen(true)}
            >
              <Plus size={16} aria-hidden />
              <span className="hidden md:inline">{t("people.new")}</span>
            </Button>
          </CanCatalog>
        }
        pagination={{
          totalItems: users?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order: "ASC",
          orderBy: "fullName",
          onPageChange: (nextPage) => replaceParams({ page: String(nextPage) }),
          onPageSizeChange: (size) =>
            replaceParams({ limit: String(size), page: "1" }),
          onSearchChange: (term) => {
            const currentQ =
              typeof window === "undefined"
                ? q
                : new URLSearchParams(window.location.search).get("q") ?? "";
            if (term === currentQ) return;
            replaceParams({ q: term || null, page: "1" });
          },
          onFilterChange: (next) => {
            const statusValue = "status" in next ? (next.status ? next.status : "all") : null;
            replaceParams({
              status: statusValue,
              poleId: next.poleId || null,
              page: "1",
            });
          },
        }}
      />

      {createOpen ? (
        <DrawerCreateAccount open onOpenChange={setCreateOpen} />
      ) : null}

      {sheetUser ? (
        <DrawerUserAccountForm
          open={accountOpen}
          user={sheetUser}
          onOpenChange={setAccountOpen}
          onSaved={() => setAccountOpen(false)}
        />
      ) : null}
      {sheetUser && sheetProfile ? (
        <DrawerUserProfileForm
          key={sheetUser.userId}
          open={profileOpen}
          userId={sheetUser.userId}
          profile={sheetProfile}
          onOpenChange={setProfileOpen}
          onSaved={() => setProfileOpen(false)}
        />
      ) : null}
      {sheetUser && sheetCanToggleStatus ? (
        <UserAccountStatusConfirm
          hideTrigger
          open={statusOpen}
          onOpenChange={setStatusOpen}
          userId={sheetUser.userId}
          fullName={sheetUser.fullName}
          isActive={sheetUser.isActive}
        />
      ) : null}
    </>
  );
}