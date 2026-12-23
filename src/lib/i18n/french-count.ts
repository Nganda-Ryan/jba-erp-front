/** French count label: « 1 membre » vs « 0 membres » / « 2 membres ». */
export function frenchCountLabel(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}