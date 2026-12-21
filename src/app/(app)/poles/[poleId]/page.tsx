"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { FileText, Plus, Users } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, QueryTabNavSkeleton, type QueryTab } from "@/components/common/QueryTabNav";
import { DrawerPoleForm } from "@/components/features/organization/poles/DrawerPoleForm";
import { DrawerPoleMemberForm } from "@/components/features/organization/poles/DrawerPoleMemberForm";
import { PoleEntityDocuments } from "@/components/features/organization/poles/PoleEntityDocuments";
import { PoleMembersTab } from "@/components/features/organization/poles/PoleMembersTab";
import {
  PolePageDescription,
  PolePageDescriptionSkeleton,
} from "@/components/features/organization/poles/PolePageDescription";
import { PoleTableHeaderActions } from "@/components/features/organization/poles/PoleTableHeaderActions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCan, useCanAccess } from "@/hooks/useCan";
import {
  useCompetencyPole,
  useCompetencyPoleDelete,
} from "@/hooks/useCompetencyPoles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useOrgProfileAbilities } from "@/hooks/useOrgProfileAbilities";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { canManagePoleDocuments } from "@/lib/permissions/effective-permission";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { cn } from "@/lib/utils";
import { usePermissionsStore } from "@/store/permissionsStore";
import { useSessionUser } from "@/store/sessionUserStore";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";

function departmentAdminHref(departmentId: string | null | undefined) {
  if (departmentId?.trim()) {
    return `/admin/departments?departmentId=${encodeURIComponent(departmentId)}`;
  }
  return "/admin/departments";
}

function poleTabs(poleId: string): QueryTab[] {
  const href = `/poles/${poleId}`;
  return [
    {
      id: "members",
      label: t("org.poles.page.tabs.members"),
      href,
      icon: Users,
    },
    {
      id: "resources",
      label: t("org.poles.page.tabs.resources"),
      href: `${href}?tab=resources`,
      icon: FileText,
    },
  ];
}

export default function CompetencyPolePage() {
  return (
    <Suspense fallback={<CatalogPageFallback />}>
      <CompetencyPoleDetailRoute />
    </Suspense>
  );
}

function CompetencyPoleDetailRoute() {
  const params = useParams<{ poleId: string }>();
  const poleId = typeof params.poleId === "string" ? params.poleId : "";
  return <CompetencyPoleDetail poleId={poleId} />;
}

function CompetencyPoleDetail({ poleId }: { poleId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const access = useCanAccess(CATALOG_PERMISSION.orgChartRead);
  const orgProfileAccess = useOrgProfileAbilities();
  const canWritePoles = useCan(CATALOG_PERMISSION.polesWrite);
  const permissions = usePermissionsStore((state) => state.permissions);
  const session = useSessionUser();
  const poleQuery = useCompetencyPole(poleId, access.loaded && access.allowed);
  const removePole = useCompetencyPoleDelete();

  const [formOpen, setFormOpen] = useState(false);
  const [editingPole, setEditingPole] = useState<CompetencyPoleDto | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const reportedMissing = useRef(false);

  const pole =
    poleQuery.data?.error || !poleQuery.data?.data ? null : poleQuery.data.data;
  const denied =
    poleQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    poleQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const isForbidden = !access.allowed || denied;
  const isLoading = !access.loaded || (access.allowed && !denied && poleQuery.isPending);
  const loadFailed = !isLoading && !isForbidden && !pole;
  const headerLoading = isLoading || (!isForbidden && !loadFailed && !pole);
  const members = pole?.members ?? [];
  const resolvedTab = searchParams.get("tab") === "resources" ? "resources" : "members";
  const deleteBlocked = members.length > 0;
  const canAddMember =
    orgProfileAccess.loaded &&
    orgProfileAccess.canRead &&
    orgProfileAccess.canEdit &&
    canWritePoles;
  const canManageDocuments = Boolean(
    pole && canManagePoleDocuments(permissions, pole, session?.userId),
  );

  useEffect(() => {
    reportedMissing.current = false;
  }, [poleId]);

  useEffect(() => {
    const res = poleQuery.data;
    if (!res?.error || res.code !== ErrorCode.RESOURCE_NOT_FOUND) return;
    if (reportedMissing.current) return;
    reportedMissing.current = true;
    toast.error(getApiErrorMessage(res, t("errors.poles.missing")));
    router.replace("/admin/departments");
  }, [poleQuery.data, router]);

  async function confirmDelete() {
    if (!pole) return;
    const toastId = toast.loading(t("org.poles.form.deleting"));
    const res = await removePole.mutateAsync(poleId);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        router,
        fallbackMessage: t("errors.poles.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("org.poles.deleteHasMembers"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("org.poles.deleted"), { id: toastId });
    setConfirmDeleteOpen(false);
    router.replace(departmentAdminHref(pole.departmentId));
  }

  const departmentsBackHref = departmentAdminHref(pole?.departmentId);
  const deleteTargetName =
    pole?.name.trim() || t("org.poles.detail.selectedFallback");
  const tabs = pole ? poleTabs(poleId) : [];
  const showMembersPanel = headerLoading || resolvedTab === "members";
  const showResourcesPanel = !headerLoading && resolvedTab === "resources";

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-3")}>
      <PageBreadcrumb
        pageTitle={pole?.name ?? t("org.poles.detail.title")}
        titleLoading={headerLoading}
        pageDescription={
          pole ? (
            <PolePageDescription pole={pole} memberCount={members.length} />
          ) : undefined
        }
        descriptionLoading={headerLoading}
        descriptionLoadingFallback={<PolePageDescriptionSkeleton />}
        trail={[
          {
            label: t("org.chart.tabDepartments"),
            href: departmentsBackHref,
          },
        ]}
        onBack={() => router.push(departmentsBackHref)}
      />

      <Guard
        loaded={!isLoading}
        allowed={!isForbidden}
        loading={<CatalogPageFallback />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {loadFailed ? (
          <p className="text-sm text-destructive" role="alert">
            {poleQuery.data?.error
              ? getApiErrorMessage(poleQuery.data, t("errors.poles.unavailable"))
              : t("errors.poles.unavailable")}
          </p>
        ) : (
          <>
            {headerLoading ? (
              <QueryTabNavSkeleton tabCount={1} />
            ) : (
              <QueryTabNav
                variant="detail"
                ariaLabel={t("org.poles.page.tabs.nav")}
                activeId={resolvedTab}
                tabs={tabs}
              />
            )}

            {showMembersPanel ? (
              <PoleMembersTab
                leadName={pole ? (pole.lead?.fullName ?? pole.leadName ?? null) : null}
                members={members}
                isLoading={headerLoading}
                headerActions={
                  pole ? (
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {canAddMember ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setMemberFormOpen(true)}
                        >
                          <Plus size={16} aria-hidden />
                          {t("org.poles.page.members.add")}
                        </Button>
                      ) : null}
                      <PoleTableHeaderActions
                        deleteBlocked={deleteBlocked}
                        onEdit={() => {
                          setEditingPole(pole);
                          setFormOpen(true);
                        }}
                        onDelete={() => setConfirmDeleteOpen(true)}
                      />
                    </div>
                  ) : undefined
                }
              />
            ) : null}

            {showResourcesPanel && pole ? (
              <PoleEntityDocuments
                poleId={pole.id}
                canWrite={canManageDocuments}
                enabled
              />
            ) : null}
          </>
        )}

        {memberFormOpen && pole && canAddMember ? (
          <DrawerPoleMemberForm
            open
            poleId={pole.id}
            poleLeadUserId={pole.leadUserId}
            existingMemberUserIds={members.map((member) => member.userId)}
            onOpenChange={setMemberFormOpen}
            onSaved={() => undefined}
          />
        ) : null}

        {formOpen && pole ? (
          <DrawerPoleForm
            key={editingPole?.id ?? "edit"}
            open
            pole={editingPole}
            onOpenChange={(open) => {
              setFormOpen(open);
              if (!open) setEditingPole(null);
            }}
            onSaved={() => setFormOpen(false)}
            onMissing={() => router.replace(departmentsBackHref)}
          />
        ) : null}

        <ConfirmDialog
          open={confirmDeleteOpen}
          onOpenChange={setConfirmDeleteOpen}
          title={t("org.poles.detail.deleteTitle")}
          description={t("org.poles.detail.deleteDescription", undefined, {
            name: deleteTargetName,
          })}
          confirmLabel={t("org.poles.detail.deleteConfirm")}
          confirmVariant="destructive"
          pending={removePole.isPending}
          onConfirm={() => void confirmDelete()}
        />
      </Guard>
    </div>
  );
}
