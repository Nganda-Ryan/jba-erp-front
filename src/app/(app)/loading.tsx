import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";

export default function AppSegmentLoading() {
  return (
    <div
      className="space-y-4"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
