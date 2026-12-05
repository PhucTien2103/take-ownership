const GRADE_LABELS: Record<string, string> = {
  A: "Like new",
  B: "Light wear",
  C: "Visible wear",
  Parts: "For parts",
};

interface GradeBadgeProps {
  grade: string;
  /** When true, show full meaning after the letter, e.g. "A – Like new" */
  showLabel?: boolean;
}

export function GradeBadge({ grade, showLabel = false }: GradeBadgeProps) {
  const label = GRADE_LABELS[grade] ?? grade;
  const text = showLabel ? `${grade} – ${label}` : grade;
  return <span className={`grade-badge grade-badge--${grade}`}>{text}</span>;
}

export function gradeLabel(grade: string): string {
  return GRADE_LABELS[grade] ?? grade;
}
