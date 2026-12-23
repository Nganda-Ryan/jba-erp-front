"use client";

import { useCallback, useMemo, useState } from "react";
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

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { Avatar } from "@/components/ui/avatar";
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
import { useCan } from "@/hooks/useCan";
import { useOrgProfileAbilities } from "@/hooks/useOrgProfileAbilities";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { replaceSearchParams } from "@/lib/navigation/replace-search-params";
import { USER_LIST_POLE_UNASSIGNED } from "@/lib/constants/user-list";
import { formatOrgDisplayName } from "@/lib/organization/format-org-label";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatShortDate } from "@/lib/utils";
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

const PEOPLE_SEARCH_DEBOUNCE_MS = 300;

function parseStatusParam(value: string | null): "active" | "inactive" | "all" {
  if (value === "active" || value === "inactive") return value;
  return "all";
}

function statusToIsActive(status: "active" | "inactive" | "all"): boolean | undefined {
  if (status === "all") return undefined;
  return status === "active";
}

type PeopleSortKey = "fullName" | "email" | "createdAt";

function parseOrderByParam(value: string | null): PeopleSortKey {
  if (value === "email" || value === "createdAt") return value;
  return "fullName";
}

function parseOrderParam(value: string | null): "ASC" | "DESC" {
  return value === "DESC" ? "DESC" : "ASC";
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

export function PeopleDirectoryClient() {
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
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20),);
  const q = searchParams.get("q") ?? "";
  const poleId = searchParams.get("poleId") ?? "";
  const status = parseStatusParam(searchParams.get("status"));
  const isActive = statusToIsActive(status);
  const orderBy = parseOrderByParam(searchParams.get("orderBy"));
  const order = parseOrderParam(searchParams.get("order"));
  const replaceParams = useCallback(
    (patch: Record<string, string | null>) => {
      replaceSearchParams(pathname, patch);
    },
    [pathname],
  );

  const listQuery = useUserList({
    page,
    limit: pageSize,
    order,
    orderBy,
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

  const canWriteUsers = useCan(CATALOG_PERMISSION.usersWrite);
  const orgProfile = useOrgProfileAbilities();
  const canEditProfile = orgProfile.loaded && orgProfile.canEdit;
  const sheetProfile = sheetUser ? orgProfileFromUser(sheetUser) : null;
  const sheetCanToggleStatus =
    Boolean(sheetUser) && session?.userId !== sheetUser?.userId && canWriteUsers;

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (status !== "all") next.status = status;
    if (poleId) next.poleId = poleId;
    return next;
  }, [poleId, status]);

  const tableFilters = useMemo(
    () => [
      {
        key: "poleId",
        label: t("people.filter.pole"),
        allOptionLabel: t("people.filter.poleAll"),
        fieldWidthClass: "min-w-[13rem] w-56",
        values: [
          { value: USER_LIST_POLE_UNASSIGNED, label: t("people.poleUnset") },
          ...poles.map((pole) => ({
            value: pole.id,
            label: pole.name,
          })),
        ],
      },
    ],
    [poles],
  );

  const columns = useMemo<TableColumn<UserResponseDto>[]>(
    () => [
      {
        key: "fullName",
        label: t("people.table.collaborator"),
        headerClassName: "text-sm",
        columnClassName: "w-[38%] min-w-56",
        priority: "medium",
        render: (_value, row) => (
          <span className="inline-flex min-w-0 items-center gap-2">
            <Avatar name={row.fullName} size="sm" />
            <span className="flex min-w-0 flex-col">
              <span className="inline-flex min-w-0 items-center gap-2">
                <UserChip user={row} variant="name" />
              </span>
              <span className="truncate text-sm text-muted-foreground" title={row.email}>
                {row.email}
              </span>
            </span>
          </span>
        ),
      },
      {
        key: "org",
        label: t("people.table.pole"),
        headerClassName: "text-sm",
        columnClassName: "w-[18%] min-w-32",
        priority: "medium",
        render: (_value, row) =>
          formatOrgDisplayName(row.org.poleName) ?? t("people.poleUnset"),
      },
      {
        key: "isActive",
        filterKey: "status",
        label: t("people.table.status"),
        headerClassName: "text-sm",
        columnClassName: "w-[14%] whitespace-nowrap",
        priority: "low",
        filter: {
          values: [
            { value: "active", label: t("people.filter.statusActive") },
            { value: "inactive", label: t("people.filter.statusInactive") },
          ],
        },
        render: (_value, row) => (
          <AccountStatusBadge isActive={row.isActive} className="text-sm" />
        ),
      },
      {
        key: "createdAt",
        label: t("people.table.createdAt"),
        headerClassName: "text-sm",
        columnClassName: "w-[14%] whitespace-nowrap",
        priority: "medium",
        sortable: true,
        sortKey: "createdAt",
        render: (_value, row) => (
          <span className="whitespace-nowrap">
            {row.createdAt ? formatShortDate(row.createdAt) : "—"}
          </span>
        ),
      },
      {
        key: "actions",
        label: "",
        columnClassName: "w-12",
        render: (_value, row) => {
          const isSelf = session?.userId === row.userId;
          const canEditAccount = canWriteUsers;
          const canToggleStatus = !isSelf && canWriteUsers;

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
    [canEditProfile, canWriteUsers, session?.userId],
  );

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={users?.items ?? []}
        keyField="userId"
        fixedTableLayout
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
          canWriteUsers ? (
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
          ) : null
        }
        pagination={{
          totalItems: users?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order,
          orderBy,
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
            replaceParams({
              poleId: next.poleId || null,
              status: next.status || null,
              page: "1",
            });
          },
          onSortChange: (nextOrderBy, nextOrder) => {
            replaceParams({
              orderBy: nextOrderBy === "fullName" ? null : nextOrderBy,
              order: nextOrder === "ASC" ? null : nextOrder,
              page: "1",
            });
          },
        }}
      />

      {canWriteUsers && createOpen ? (
        <DrawerCreateAccount open onOpenChange={setCreateOpen} />
      ) : null}

      {canWriteUsers && sheetUser ? (
        <DrawerUserAccountForm
          open={accountOpen}
          user={sheetUser}
          onOpenChange={setAccountOpen}
          onSaved={() => setAccountOpen(false)}
        />
      ) : null}
      {canEditProfile && sheetUser && sheetProfile && profileOpen ? (
        <DrawerUserProfileForm
          key={sheetUser.userId}
          open
          userId={sheetUser.userId}
          profile={sheetProfile}
          poleLabel={sheetUser.org.poleName}
          departmentLabel={sheetUser.org.departmentName ?? null}
          scheduleLabel={sheetUser.org.scheduleName ?? null}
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
          hasActivatedBefore={sheetUser.hasActivatedBefore}
          onStatusChanged={({ userId, isActive: nextActive }) => {
            setSheetUser((prev) =>
              prev && prev.userId === userId
                ? {
                    ...prev,
                    isActive: nextActive,
                    hasActivatedBefore: nextActive ? true : prev.hasActivatedBefore,
                  }
                : prev,
            );
          }}
        />
      ) : null}
    </>
  );
}