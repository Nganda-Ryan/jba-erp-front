import { cn } from "@/lib/utils";
import { t } from "@/i18n/t";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-gray-200 dark:bg-gray-800", className)}
      aria-hidden
    />
  );
}

export default function SignInFormSkeleton() {
  return (
    <div
      className="flex w-full flex-1 flex-col lg:w-1/2"
      role="status"
      aria-label={t("login.formLoading")}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6">
        <Bone className="mb-10 h-8 w-28" />
        <Bone className="mb-2 h-10 w-56" />
        <Bone className="mb-8 h-4 w-72 max-w-full" />
        <Bone className="mb-4 h-16 w-full rounded-xl" />
        <Bone className="h-16 w-full rounded-xl" />
      </div>
    </div>
  );
}
