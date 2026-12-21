"use client";

import { Suspense, useState } from "react";
import { FolderKanban, Info, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { ClientInfoPanel } from "@/components/features/clients/ClientInfoPanel";
import { ClientProjectsPanel } from "@/components/features/clients/ClientProjectsPanel";
import { DrawerClientForm } from "@/components/features/clients/DrawerClientForm";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCanAccess } from "@/hooks/useCan";
import { useClient, useClientDelete } from "@/hooks/useClients";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { ClientDto, ClientSummaryDto } from "@/types/dto/clients/clients.dto";

type ClientTabId = "info" | "projects";

function isFullClient(client: ClientDto | ClientSummaryDto): client is ClientDto {
  return "ownerId" in client;
}

function ClientDetailSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label={t("clients.detail.loading")}>
      <Skeleton className="h-10 w-full max-w-lg" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export default function ClientDetailPage() {
  return (
    <Suspense fallback={<ClientDetailSkeleton />}>
      <ClientDetail />
    </Suspense>
  );
}

function ClientDetail() {
  const params = useParams<{ clientId: string }>();
  const clientId = typeof params.clientId === "string" ? params.clientId : "";
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const active: ClientTabId = tab === "projects" ? "projects" : "info";
  const readAccess = useCanAccess(CATALOG_PERMISSION.clientsRead);
  const writeAccess = useCanAccess(CATALOG_PERMISSION.clientsWrite);
  const canWrite = writeAccess.loaded && writeAccess.allowed;
  const clientQuery = useClient(
    clientId,
    readAccess.loaded && readAccess.allowed,
  );
  const remove = useClientDelete();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const raw = clientQuery.data?.error ? null : clientQuery.data?.data;
  const client = raw ?? null;
  const fullClient = client && isFullClient(client) ? client : null;
  const denied =
    clientQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    clientQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const error =
    clientQuery.data?.error === true && !denied
      ? getApiErrorMessage(clientQuery.data, t("clients.detail.loadError"))
      : clientQuery.isError
        ? t("clients.detail.loadError")
        : null;
  const missing = clientQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;
  const isLoading =
    !readAccess.loaded || (readAccess.allowed && clientQuery.isPending);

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
        pageTitle={client?.name ?? t("clients.detail.pageTitle")}
        titleLoading={clientQuery.isPending}
        pageDescription={
          client && !isFullClient(client) ? t("clients.detail.restricted") : undefined
        }
        trailPlacement="top"
        trail={[
          { label: t("clients.breadcrumb.portfolio"), href: "/projects" },
          { label: t("clients.breadcrumb.clients"), href: "/projects/clients" },
        ]}
        actions={
          canWrite && fullClient ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  aria-label={t("clients.detail.actionsMenu")}
                >
                  <MoreHorizontal data-icon="inline-start" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                  <Pencil className="text-muted-foreground" aria-hidden />
                  {t("clients.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDeleteOpen(true)}
                >
                  <Trash2 className="text-destructive" aria-hidden />
                  {t("clients.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null
        }
      />

      <Guard
        loaded={!isLoading}
        allowed={readAccess.allowed && !denied}
        loading={<ClientDetailSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {error || !client ? (
          <p className="text-sm text-destructive" role="alert">
            {error ?? (missing ? t("clients.detail.notFound") : t("clients.detail.loadError"))}
          </p>
        ) : (
          <>
            <QueryTabNav
              ariaLabel={t("clients.detail.tabs.aria")}
              tabs={tabs}
              activeId={active}
              variant="detail"
            />
            {active === "info" ? <ClientInfoPanel client={client} /> : null}
            {active === "projects" ? <ClientProjectsPanel clientId={clientId} /> : null}
          </>
        )}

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
      </Guard>
    </div>
  );
}
