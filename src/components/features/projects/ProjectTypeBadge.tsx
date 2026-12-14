import { Badge } from "@/components/ui/badge";
import {
  projectTypeBadgeVariant,
  projectTypeLabel,
} from "@/lib/projects/project-format";

type ProjectTypeBadgeProps = {
  type: string;
};

export function ProjectTypeBadge({ type }: ProjectTypeBadgeProps) {
  return (
    <Badge variant={projectTypeBadgeVariant(type)}>{projectTypeLabel(type)}</Badge>
  );
}