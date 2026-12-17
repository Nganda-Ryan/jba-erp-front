import type { AttendanceDto, AttendanceWorkModeDto } from "./attendance.dto";

export type CheckInBodyDto = {
  workMode?: Extract<AttendanceWorkModeDto, "OFFICE" | "REMOTE">;
  workDate?: string;
};

export type LateNoticeBodyDto = {
  workDate?: string;
};

export type LateNoticeRegieReferentDto = {
  telegramUserId: number;
  firstName: string;
};

export type LateNoticeResultDto = {
  attendance: AttendanceDto;
  remindClient: boolean;
  regieReferent: LateNoticeRegieReferentDto | null;
};