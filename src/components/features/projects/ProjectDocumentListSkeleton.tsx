import { Skeleton } from "@/components/ui/skeleton";

export function ProjectDocumentListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2"
        >
          <Skeleton className="size-4 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
