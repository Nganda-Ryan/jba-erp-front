import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";

export function WorkCalendarDetailSkeleton() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("schedules.calendars.title")}
        titleLoading
        descriptionLoading
        trail={[
          {
            label: t("schedules.detail.trailParent"),
            href: "/admin/schedules?tab=calendars",
          },
        ]}
      />
      <div
        className="flex flex-col gap-3"
        role="status"
        aria-label={t("layout.loading")}
      >
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-9 w-full max-w-md rounded-md" />
        <QueryTabNavSkeleton tabCount={2} />
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,20rem)]">
          <Skeleton className="min-h-[20rem] w-full rounded-xl lg:order-2" />
          <Skeleton className="min-h-[28rem] w-full rounded-xl lg:order-1" />
        </div>
      </div>
    </>
  );
}