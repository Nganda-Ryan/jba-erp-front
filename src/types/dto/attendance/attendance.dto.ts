import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export type AttendanceStatusDto =
  | "PENDING"
  | "PRESENT"
  | "LATE_NOTIFIED"
  | "LATE_UNNOTIFIED"
  | "ABSENT_NOTIFIED"
  | "ABSENT_UNNOTIFIED"
  | "ABSENT_UNJUSTIFIED"
  | "ABSENT_JUSTIFIED"
  | "ON_LEAVE";

export type AttendanceWorkModeDto = "OFFICE" | "REMOTE" | "CLIENT_SITE";

export type AttendanceChannelDto =
  | "TELEGRAM_GROUP"
  | "TELEGRAM_DM"
  | "MINI_APP"
  | "WEB";

export type AttendanceDto = {
  id: string | null;
  userId: string;
  workDate: string;
  declaredAt: string | null;
  channel: AttendanceChannelDto | null;
  telegramMessageId: string | null;
  status: AttendanceStatusDto;
  workMode: AttendanceWorkModeDto | null;
  lateNoticeAt: string | null;
  needsLeadCorrection: boolean;
};

export type AttendanceTodayDto = AttendanceDto & {
  presenceDeadlineAt: string;
  lateNoticeClosesAt: string;
};

export type AttendanceListQueryDto = {
  userId?: string;
  from: string;
  to: string;
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  status?: AttendanceStatusDto;
};

export type AttendanceSelfListQueryDto = Omit<AttendanceListQueryDto, "userId">;

export type AttendanceListResponseDto = {
  items: AttendanceDto[];
  meta: PaginationMetaDto;
};
