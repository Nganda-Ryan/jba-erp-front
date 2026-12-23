/** French-style label order: ignore case and diacritics (`É` = `E` = `e`). */
export function compareFoldedLabels(left: string, right: string): number {
  return left.localeCompare(right, "fr", { sensitivity: "base" });
}
