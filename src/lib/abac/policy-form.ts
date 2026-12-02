import type {
  AuthzVocabularyDto,
  PolicyConditionDto,
  PolicyConditionRightDto,
  PolicyDto,
} from "@/types/dto/authz/authz-policies.dto";

export type PolicyConditionFormRow = {
  left: string;
  op: string;
  rightKind: "attribute" | "literal";
  rightAttribute: string;
  rightLiteral: string;
};

export type PolicyFormValues = {
  name: string;
  effect: PolicyDto["effect"];
  message: string;
  conditions: PolicyConditionFormRow[];
};

export function emptyConditionRow(): PolicyConditionFormRow {
  return {
    left: "",
    op: "",
    rightKind: "attribute",
    rightAttribute: "",
    rightLiteral: "",
  };
}

function literalFromDto(right: PolicyConditionRightDto): string {
  if (right.kind !== "literal") return "";
  if (Array.isArray(right.value)) return right.value.join(", ");
  if (typeof right.value === "boolean") return right.value ? "true" : "false";
  return String(right.value);
}

export function policyToFormValues(policy: PolicyDto): PolicyFormValues {
  return {
    name: policy.name,
    effect: policy.effect,
    message: policy.message ?? "",
    conditions:
      policy.conditions.length > 0
        ? policy.conditions.map((condition) => ({
            left: condition.left,
            op: condition.op,
            rightKind: condition.right.kind,
            rightAttribute:
              condition.right.kind === "attribute" ? condition.right.code : "",
            rightLiteral: literalFromDto(condition.right),
          }))
        : [emptyConditionRow()],
  };
}

function parseLiteral(
  raw: string,
  dataType: string | undefined,
  op: string,
): string | number | boolean | string[] {
  if (dataType === "BOOLEAN") return raw === "true";
  if (dataType === "NUMBER") {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : raw;
  }
  if (op === "in" || op === "contains_any" || dataType === "STRING_ARRAY") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return raw;
}

export function formConditionsToDto(
  rows: PolicyConditionFormRow[],
  vocabulary: AuthzVocabularyDto,
): PolicyConditionDto[] {
  return rows
    .filter((row) => row.left && row.op)
    .map((row) => {
      const leftType = vocabulary.attributes.find((item) => item.code === row.left)
        ?.dataType;
      const right: PolicyConditionRightDto =
        row.rightKind === "attribute"
          ? { kind: "attribute", code: row.rightAttribute }
          : { kind: "literal", value: parseLiteral(row.rightLiteral, leftType, row.op) };
      return { left: row.left, op: row.op, right };
    });
}

export function isBroadDeny(
  effect: PolicyDto["effect"],
  conditions: PolicyConditionDto[],
): boolean {
  if (effect !== "DENY") return false;
  if (conditions.length === 0) return true;
  return conditions.every((condition) => condition.left.startsWith("context."));
}
