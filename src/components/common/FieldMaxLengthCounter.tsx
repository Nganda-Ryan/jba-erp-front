import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

type FieldMaxLengthCounterProps = {
  value: string;
  max: number;
  id?: string;
  className?: string;
};

export function FieldMaxLengthCounter({
  value,
  max,
  id,
  className,
}: FieldMaxLengthCounterProps) {
  const length = value.length;
  const atLimit = length >= max;

  return (
    <p
      id={id}
      className={cn(
        "text-end text-xs tabular-nums",
        atLimit ? "text-destructive" : "text-muted-foreground",
        className,
      )}
      aria-live="polite"
    >
      {t("form.fieldCharCount", undefined, { current: length, max })}
      {atLimit ? (
        <span className="sr-only">
          {" "}
          {t("form.fieldCharLimitReached", undefined, { max })}
        </span>
      ) : null}
    </p>
  );
}