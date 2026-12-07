/** Codes `allowedActions` exposés par GET /users/:id (R14 / ERP-61). */
export const USER_SHEET_ACTION = {
  profileUpdate: "user.profile.update",
  accountUpdate: "user.account.update",
  statusUpdate: "user.status.update",
  rolesAssign: "user.roles.assign",
  onboardingManage: "onboarding.manage",
  accessReviewSubmit: "access_review.submit",
  delegationCreate: "user.delegation.create",
} as const;