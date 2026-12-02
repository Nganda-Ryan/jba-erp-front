import { NextResponse } from "next/server";

import { getAbsenceJustification } from "@/services/absence/absences.service";
import { getServerUserEmail } from "@/lib/session";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ absenceId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const email = await getServerUserEmail();
  if (!email) {
    return NextResponse.json(
      { error: true, code: "AUTH_1004" },
      {
        status: 401,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }

  const { absenceId } = await context.params;
  if (!absenceId?.trim()) {
    return NextResponse.json(
      { error: true, code: "RES_2001" },
      {
        status: 404,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }

  try {
    const file = await getAbsenceJustification(absenceId);
    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: true, code: "PERM_1203" },
      {
        status: 403,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
}
