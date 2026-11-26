import { cn } from "@/lib/utils";

export function JbaWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-md bg-jba-orange text-[11px] font-bold text-white">
        JBA
      </span>
      <span className="text-sm font-semibold tracking-wide text-gray-950 dark:text-white">
        Digital
      </span>
    </span>
  );
}
