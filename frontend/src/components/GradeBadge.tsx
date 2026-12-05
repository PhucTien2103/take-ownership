const GRADE_LABELS: Record<string, string> = {
  A: "A – Like new",
  B: "B – Light wear",
  C: "C – Visible wear",
  Parts: "Parts – For parts",
};

export function GradeBadge({ grade }: { grade: string }) {
  return <span className={`grade-badge grade-badge--${grade}`}>{GRADE_LABELS[grade] ?? grade}</span>;
}

export function gradeLabel(grade: string): string {
  return GRADE_LABELS[grade] ?? grade;
}
