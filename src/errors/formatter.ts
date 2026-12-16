import type { Issue } from "../core/types";

export function formatIssues(
  method: string,
  path: string,
  status: number,
  issues: Issue[],
): string {
  const lines = issues.map((i) => {
    const where =
      i.location === "headers" ? `header ${i.path}` : i.path || i.location;
    return `  • ${where}: ${i.message}`;
  });
  return [`✗ ${method.toUpperCase()} ${path} → ${status}`, ...lines].join("\n");
}
