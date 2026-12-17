import type { ReactNode } from "react";

import type { ProjectMemberStatusDto } from "@/types/dto/projects/projects.dto";

/** Dims row content like the people directory without fading action buttons. */
export function ProjectMemberRowTone({
  status,
  children,
}: {
  status: ProjectMemberStatusDto;
  children: ReactNode;
}) {
  if (status === "ACTIVE") {
    return children;
  }
  return <span className="block opacity-60 saturate-50">{children}</span>;
}