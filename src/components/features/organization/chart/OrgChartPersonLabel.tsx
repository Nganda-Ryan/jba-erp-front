function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "?"
  );
}

export function OrgChartPersonLabel({
  fullName,
  subdued = false,
}: {
  fullName: string;
  subdued?: boolean;
}) {
  return (
    <span
      className={`inline-flex min-w-0 items-center gap-2 ${subdued ? "text-muted-foreground" : ""}`}
    >
      <span
        aria-hidden
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium"
      >
        {initials(fullName)}
      </span>
      <span className="truncate text-sm">{fullName}</span>
    </span>
  );
}