"use client";

import { toast } from "sonner";

import { AccessReviewItemPanel } from "@/components/features/admin/access/AccessReviewItemPanel";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAccessReviewItems,
  useCloseAccessReviewCampaign,
  useCurrentAccessReview,
} from "@/hooks/useAccessReviews";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";

function AccessReviewPanelSkeleton() {
  return (
    <div
      className="mt-6 space-y-4"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-5 w-48 rounded-md" />
        <Skeleton className="h-9 w-40 rounded-md" />
      </div>
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </div>
  );
}

export function AdminAccessReviewPanel({ canWrite }: { canWrite: boolean }) {
  const campaignQuery = useCurrentAccessReview();
  const campaign = campaignQuery.data?.error ? null : campaignQuery.data?.data;
  const itemsQuery = useAccessReviewItems(campaign?.id);
  const items = itemsQuery.data?.error ? [] : itemsQuery.data?.data ?? [];
  const closeCampaign = useCloseAccessReviewCampaign();

  async function handleCloseCampaign() {
    if (!campaign?.id) return;
    const toastId = toast.loading(t("admin.access.review.closing"));
    const res = await closeCampaign.mutateAsync(campaign.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("admin.access.review.closeError")), {
        id: toastId,
      });
      return;
    }
    toast.success(t("admin.access.review.closed"), { id: toastId });
  }

  if (campaignQuery.isPending) {
    return <AccessReviewPanelSkeleton />;
  }

  if (campaignQuery.data?.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(campaignQuery.data, t("admin.access.review.loadError"))}
      </p>
    );
  }

  if (!campaign) {
    return <EmptyStatePanel message={t("admin.access.review.noCampaign")} />;
  }

  const pendingCount = items.filter((item) => item.status === "PENDING").length;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">
          {t("admin.access.review.title", undefined, { period: campaign.periodKey })}
        </h2>
        <div className="flex gap-2">
          {pendingCount === 0 ? (
            canWrite ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={closeCampaign.isPending}
                onClick={() => void handleCloseCampaign()}
              >
                {t("admin.access.review.close")}
              </Button>
            ) : null
          ) : (
            <span className="text-xs text-muted-foreground">
              {t("admin.access.review.pending", undefined, {
                count: String(pendingCount),
              })}
            </span>
          )}
        </div>
      </div>
      {itemsQuery.isPending ? (
        <div className="grid gap-3" role="status" aria-label={t("layout.loading")}>
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : items.length === 0 ? (
        <EmptyStatePanel message={t("admin.access.review.noItems")} />
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <AccessReviewItemPanel key={item.id} item={item} canWrite={canWrite} />
          ))}
        </div>
      )}
    </div>
  );
}
