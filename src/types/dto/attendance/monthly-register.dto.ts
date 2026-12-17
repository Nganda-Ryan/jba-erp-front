import type { AttendanceStatusDto } from "./attendance.dto";

export type MonthlyRegisterQueryDto = {
  month: string;
  leadUserId?: string;
  detail?: boolean;
};

export type MonthlyRegisterDayDto = {
  date: string;
  status: AttendanceStatusDto | null;
  workMode: string | null;
  onLeave: boolean;
  remoteOffRule: boolean;
  validated: boolean;
};

export type MonthlyRegisterLineDto = {
  userId: string;
  fullName: string;
  departedOn: string | null;
  workingDays: number;
  presentDays: number;
  lateNotified: number;
  lateUnnotified: number;
  absentNotified: number;
  absentUnnotified: number;
  absentJustified: number;
  absentUnjustified: number;
  leaveDays: number;
  remoteDays: number;
  remoteOffRuleDays: number;
  unvalidatedDays: number;
  allValidated: boolean;
  days?: MonthlyRegisterDayDto[];
};

export type MonthlyRegisterDispatchDto = {
  leadUserId: string;
  sentAt: string;
  sentByUserId: string | null;
};

export type MonthlyRegisterTeamDto = {
  leadUserId: string;
  leadFullName: string | null;
  dispatch: MonthlyRegisterDispatchDto | null;
  members: MonthlyRegisterLineDto[];
};

export type MonthlyRegisterDto = {
  month: string;
  startDate: string;
  endDate: string;
  teams: MonthlyRegisterTeamDto[];
};
