import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type {
  AttendanceChannelDto,
  AttendanceDto,
  AttendanceSelfListQueryDto,
  AttendanceStatusDto,
  AttendanceWorkModeDto,
} from "./attendance.dto";

export type TeamAttendanceListQueryDto = AttendanceSelfListQueryDto;

export type TeamAttendanceListItemDto = AttendanceDto & {
  fullName: string;
};

export type TeamAttendanceListResponseDto = {
  items: TeamAttendanceListItemDto[];
  meta: PaginationMetaDto;
};

export type AttendanceRegisterAssignmentDto =
  | "CONTROLLER"
  | "DELEGATE"
  | "RESP_DIR_TECHNICAL"
  | "RESP_DIR_PMO"
  | "UNASSIGNED";

export type RegisterJustificationStateDto = "RECEIVED" | "AWAITING";

export type TeamRegisterQueryDto = {
  date?: string;
  leadUserId?: string;
};

export type TeamRegisterLineDto = {
  attendanceId: string;
  userId: string;
  fullName: string;
  status: AttendanceStatusDto;
  declaredAt: string | null;
  channel: AttendanceChannelDto | null;
  workMode: AttendanceWorkModeDto | null;
  justification: RegisterJustificationStateDto | null;
  verifiedAt: string | null;
  corrected: boolean;
};

export type TeamRegisterDto = {
  id: string;
  workDate: string;
  teamLeadUserId: string | null;
  teamLeadFullName: string | null;
  controllerUserId: string | null;
  assignment: AttendanceRegisterAssignmentDto;
  openedAt: string;
  validatedByUserId: string | null;
  validatedAt: string | null;
  counters: Partial<Record<AttendanceStatusDto, number>>;
  lines: TeamRegisterLineDto[];
};

export type TeamRegisterResponseDto = {
  workDate: string;
  registers: TeamRegisterDto[];
};

export type ValidateTeamRegisterBodyDto = {
  date?: string;
  leadUserId?: string;
};

export type TeamRegisterValidationDto = {
  workDate: string;
  validatedAt: string;
  registers: Array<{ id: string; lineCount: number }>;
};
