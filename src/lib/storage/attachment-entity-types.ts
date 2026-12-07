/** Catalogue `attachment_entity_types` (codes API). */
export const ATTACHMENT_ENTITY_TYPE_ONBOARDING = "ONBOARDING" as const;
export const ATTACHMENT_ENTITY_TYPE_EMPLOYMENT_CONTRACT = "EMPLOYMENT_CONTRACT" as const;

/**
 * Entity types where the uploader hides the document-type field
 * (logical name comes from a preset or a dedicated file-name input).
 */
export const ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE = [
  ATTACHMENT_ENTITY_TYPE_ONBOARDING,
  ATTACHMENT_ENTITY_TYPE_EMPLOYMENT_CONTRACT,
] as const;