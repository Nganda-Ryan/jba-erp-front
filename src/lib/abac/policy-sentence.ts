import type {
  AuthzVocabularyDto,
  PolicyConditionDto,
  PolicyDto,
} from "@/types/dto/authz/authz-policies.dto";
import { ROLE_LABELS } from "@/lib/rbac/roles";
import { t } from "@/i18n/t";

function normalizeCode(code: string): string {
  return code.replace(/^res\./, "resource.");
}

export function readableAttributeLabel(code: string, fallback: string): string {
  switch (normalizeCode(code)) {
    case "user.id":
      return t("admin.access.abac.attribute.currentUser");
    case "user.role_codes":
      return t("admin.access.abac.attribute.currentUserRoles");
    case "resource.user_id":
      return t("admin.access.abac.attribute.requester");
    case "resource.lead_user_id":
      return t("admin.access.abac.attribute.directManager");
    default:
      return fallback;
  }
}

function attributeLabel(vocabulary: AuthzVocabularyDto, code: string): string {
  const fallback = vocabulary.attributes.find((item) => item.code === code)?.label ?? code;
  return readableAttributeLabel(code, fallback);
}

function operatorLabel(vocabulary: AuthzVocabularyDto, code: string): string {
  return vocabulary.operators.find((item) => item.code === code)?.label ?? code;
}

function formatLiteral(value: string | number | boolean | string[]): string {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const roleLabel: Record<string, string> = {
          GERANT: t("admin.access.abac.role.manager"),
          SYS_ADMIN: t("admin.access.abac.role.systemAdmin"),
          ASS_ADMIN: t("admin.access.abac.role.adminAssistant"),
        };
        return roleLabel[item] ?? ROLE_LABELS[item] ?? item;
      })
      .join(", ");
  }
  if (typeof value === "boolean") return value ? "oui" : "non";
  return String(value);
}

export function conditionPhrase(
  condition: PolicyConditionDto,
  vocabulary: AuthzVocabularyDto,
): string {
  const leftCode = normalizeCode(condition.left);
  const rightCode =
    condition.right.kind === "attribute"
      ? normalizeCode(condition.right.code)
      : null;

  if (
    condition.op === "eq" &&
    ((leftCode === "user.id" && rightCode === "resource.user_id") ||
      (leftCode === "resource.user_id" && rightCode === "user.id"))
  ) {
    return t("admin.access.abac.sentence.sameAsRequester");
  }

  if (
    condition.op === "eq" &&
    ((leftCode === "user.id" && rightCode === "resource.lead_user_id") ||
      (leftCode === "resource.lead_user_id" && rightCode === "user.id"))
  ) {
    return t("admin.access.abac.sentence.isDirectManager");
  }

  if (
    condition.op === "contains_any" &&
    ["user.role_codes", "user.roles"].includes(leftCode) &&
    condition.right.kind === "literal" &&
    Array.isArray(condition.right.value)
  ) {
    const roles = formatLiteral(condition.right.value);
    return t("admin.access.abac.sentence.hasOneRole", undefined, { roles });
  }

  const left = attributeLabel(vocabulary, condition.left);
  const op = operatorLabel(vocabulary, condition.op);
  const right =
    condition.right.kind === "attribute"
      ? attributeLabel(vocabulary, condition.right.code)
      : formatLiteral(condition.right.value);
  return `${left} ${op} ${right}`;
}

export function policySentence(
  policy: Pick<PolicyDto, "effect" | "conditions">,
  vocabulary: AuthzVocabularyDto,
  effectLabels: { allow: string; deny: string; ifWord: string; andWord: string },
): string {
  const effect = policy.effect === "DENY" ? effectLabels.deny : effectLabels.allow;
  if (policy.conditions.length === 0) {
    return effect;
  }
  const parts = policy.conditions.map((condition) =>
    conditionPhrase(condition, vocabulary),
  );
  return `${effect} ${effectLabels.ifWord} ${parts.join(` ${effectLabels.andWord} `)}`;
}
