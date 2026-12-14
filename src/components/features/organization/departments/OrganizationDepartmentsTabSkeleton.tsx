import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";

export function OrganizationDepartmentsTabSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      style={{ minHeight: "600px" }}
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex h-full" style={{ minHeight: "600px" }}>
        <aside className="hidden w-64 shrink-0 border-r border-border px-3 py-5 md:block">
          <Skeleton className="mb-3 h-9 w-full" />
          <div className="space-y-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-border p-2 md:p-3">
            <Skeleton className="h-5 w-48 max-w-[60%]" />
            <div className="ml-auto flex gap-2">
              <Skeleton className="size-8" />
              <Skeleton className="size-8" />
              <Skeleton className="h-8 w-28" />
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-3 p-2 md:p-4">
            <Skeleton className="h-9 w-full max-w-xs" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}