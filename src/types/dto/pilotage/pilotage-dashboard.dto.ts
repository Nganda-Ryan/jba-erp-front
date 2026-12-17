/** Contrats alignés sur OpenAPI `Pilotage` (core-api / @jba/shared-contracts). */

export const PILOTAGE_DISCIPLINE_REASONS = [
  "LATE_UNNOTIFIED_THRESHOLD",
  "MISSING_TIMESHEET_THRESHOLD",
] as const;

export const PILOTAGE_ABSENCE_ALERT_KINDS = [
  "ATTENDANCE_UNJUSTIFIED",
  "ABSENCE_UNJUSTIFIED",
  "JUSTIFICATION_OVERDUE",
] as const;

export type PilotageDisciplineReasonDto =
  (typeof PILOTAGE_DISCIPLINE_REASONS)[number];
export type PilotageAbsenceAlertKindDto =
  (typeof PILOTAGE_ABSENCE_ALERT_KINDS)[number];

export type PilotageDisciplineAlertDto = {
  userId: string;
  fullName: string;
  leadUserId: string | null;
  leadFullName: string | null;
  lateUnnotifiedCount: number;
  missingTimesheetDaysCount: number;
  reasons: PilotageDisciplineReasonDto[];
};

export type PilotageAbsenceAlertDto = {
  userId: string;
  fullName: string;
  leadUserId: string | null;
  leadFullName: string | null;
  kind: PilotageAbsenceAlertKindDto;
  workDate: string | null;
  absenceId: string | null;
  justificationDueAt: string | null;
};

export type PilotageDashboardDto = {
  month: string;
  startDate: string;
  endDate: string;
  asOfDate: string;
  thresholds: {
    lateUnnotifiedPerMonth: 3;
    missingTimesheetDaysPerMonth: 3;
  };
  disciplineAlerts: PilotageDisciplineAlertDto[];
  absenceAlerts: PilotageAbsenceAlertDto[];
};

export type PilotageDashboardQueryDto = {
  month?: string;
};