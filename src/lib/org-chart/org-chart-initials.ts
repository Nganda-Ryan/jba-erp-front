/** Up to two initials for org chart avatars (prototype). */
export function orgChartInitials(label: string): string {
  const parts = label
    .replace(/\./g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "?"
  );
}