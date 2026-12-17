import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  MonthlyRegisterDto,
  MonthlyRegisterQueryDto,
} from "@/types/dto/attendance/monthly-register.dto";

export async function getMonthlyRegister(
  query: MonthlyRegisterQueryDto,
): Promise<MonthlyRegisterDto> {
  const { data } = await apiPrivate.get<MonthlyRegisterDto>(
    "api/v1/attendance/monthly-register",
    {
      params: {
        month: query.month,
        leadUserId: query.leadUserId,
        detail: query.detail ? "true" : undefined,
      },
    },
  );
  return data;
}
