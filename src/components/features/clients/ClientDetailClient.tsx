"use client";

import { useState } from "react";
import { FolderKanban, Info, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";

import { QueryTabNav } from "@/components/common/QueryTabNav";
import { ClientInfoPanel } from "@/components/features/clients/ClientInfoPanel";
import { ClientProjectsPanel } from "@/components/features/clients/ClientProjectsPanel";
import { DrawerClientForm } from "@/components/features/clients/DrawerClientForm";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useClient, useClientDelete } from "@/hooks/useClients";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import type { ClientDto, ClientSummaryDto } from "@/types/dto/clients/clients.dto";

const TAB_IDS = ["info", "projects"] as const;
type ClientTabId = (typeof TAB_IDS)[number];

function normalizeTab(value: string | null): ClientTabId {
  if (value === "projects") return value;
  return "info";
}

function isFullClient(client: ClientDto | ClientSummaryDto): client is ClientDto {
  return "ownerId" in client;
}

function ClientDetailSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-label={t("clients.detail.loading")}>
      <Skeleton className="h-10 w-full max-w-lg" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

type ClientDetailBodyProps = {
  clientId: string;
  permissionsSnapshot: EffectivePermissionLike[];
};

function ClientDetailBody({
  clientId,
  permissionsSnapshot,
}: ClientDetailBodyProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = normalizeTab(searchParams.get("tab"));
  const canWrite = useHasPermission("clients:write", permissionsSnapshot);
  const clientQuery = useClient(clientId);
  const remove = useClientDelete();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const raw = clientQuery.data?.error ? null : clientQuery.data?.data;
  const client = raw ?? null;
  const fullClient = client && isFullClient(client) ? client : null;

  const error =
    clientQuery.data?.error === true
      ? getApiErrorMessage(clientQuery.data, t("clients.detail.loadError"))
      : clientQuery.isError
        ? t("clients.detail.loadError")
        : null;

  const pageTitle = client?.name ?? t("clients.detail.pageTitle");

  function goToList() {
    router.push("/projects/clients");
  }

  async function confirmDelete() {
    const toastId = toast.loading(t("clients.deleting"));
    const res = await remove.mutateAsync(clientId);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.clients.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("errors.RES_2003"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("clients.deleted"), { id: toastId });
    setDeleteOpen(false);
    goToList();
  }

  if (clientQuery.isPending) {
    return <ClientDetailSkeleton />;
  }

  if (error || !client) {
    const missing = clientQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;
    return (
      <p className="text-sm text-destructive" role="alert">
        {error ?? (missing ? t("clients.detail.notFound") : t("clients.detail.loadError"))}
      </p>
    );
  }

  const tabs = [
    {
      id: "info" as const,
      label: t("clients.detail.tabs.info"),
      icon: Info,
      href: `/projects/clients/${clientId}?tab=info`,
    },
    {
      id: "projects" as const,
      label: t("clients.detail.tabs.projects"),
      icon: FolderKanban,
      href: `/projects/clients/${clientId}?tab=projects`,
    },
  ];

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={pageTitle}
        pageDescription={
          !isFullClient(client) ? t("clients.detail.restricted") : undefined
        }
        trailPlacement="top"
        trail={[
          { label: t("clients.breadcrumb.portfolio"), href: "/projects" },
          { label: t("clients.breadcrumb.clients"), href: "/projects/clients" },
        ]}
        actions={
          canWrite && fullClient ? (
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil size={16} aria-hidden />
                {t("clients.edit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 size={16} aria-hidden />
                {t("clients.delete")}
              </Button>
            </div>
          ) : null
        }
      />

      <QueryTabNav
        ariaLabel={t("clients.detail.tabs.aria")}
        tabs={tabs}
        activeId={active}
        variant="detail"
      />

      {active === "info" ? <ClientInfoPanel client={client} /> : null}
      {active === "projects" ? <ClientProjectsPanel clientId={clientId} /> : null}

      {fullClient && canWrite ? (
        <DrawerClientForm
          open={editOpen}
          client={fullClient}
          onOpenChange={setEditOpen}
          onMissing={goToList}
        />
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("clients.deleteTitle")}
        description={t("clients.deleteDescription")}
        confirmLabel={t("clients.deleteConfirm")}
        confirmVariant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}

type ClientDetailClientProps = {
  clientId: string;
  permissionsSnapshot: EffectivePermissionLike[];
};

export function ClientDetailRoute() {
  const params = useParams<{ clientId: string }>();
  const clientId = typeof params.clientId === "string" ? params.clientId : "";
  if (!clientId) return null;
  return (
    <ClientDetailClient clientId={clientId} permissionsSnapshot={[]} />
  );
}

export function ClientDetailClient({
  clientId,
  permissionsSnapshot,
}: ClientDetailClientProps) {
  return (
    <Suspense fallback={<ClientDetailSkeleton />}>
      <ClientDetailBody
        clientId={clientId}
        permissionsSnapshot={permissionsSnapshot}
      />
    </Suspense>
  );
}