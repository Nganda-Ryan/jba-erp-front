/** R1 ERP-38 : bouton affiché seulement si l’API a listé l’action (sinon tenter + PERM_1203). */
export function canPerform(
  action: string,
  allowedActions?: readonly string[] | null,
): boolean {
  if (!allowedActions?.length) return false;
  return allowedActions.includes(action);
}