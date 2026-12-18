import { QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";

export function PeopleUserPageSkeleton() {
  return (
    <div className="flex flex-col gap-2 py-1" role="status" aria-label={t("layout.loading")}>
      <section className="flex flex-wrap items-center gap-5 rounded-xl border border-border bg-card p-2 sm:flex-nowrap">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-6 w-48 max-w-full" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </section>

      <QueryTabNavSkeleton tabCount={3} />

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl md:col-span-2" />
      </div>
    </div>
  );
}
