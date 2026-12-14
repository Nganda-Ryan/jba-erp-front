import { Badge } from "@/components/ui/badge";
import {
  projectPhaseBadgeVariant,
  projectPhaseLabel,
} from "@/lib/projects/project-format";

type ProjectPhaseBadgeProps = {
  phase: string | null;
};

export function ProjectPhaseBadge({ phase }: ProjectPhaseBadgeProps) {
  if (phase == null) {
    return <span className="text-sm text-muted-foreground">—</span>;
  }

  return (
    <Badge variant={projectPhaseBadgeVariant(phase)}>
      {projectPhaseLabel(phase)}
    </Badge>
  );
}