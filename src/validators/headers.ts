import type { Issue } from "../core/types";

export function validateHeaders(
  actual: Headers,
  expected: Record<string, string | RegExp> = {},
): Issue[] {
  const issues: Issue[] = [];
  for (const [name, rule] of Object.entries(expected)) {
    const value = actual.get(name);
    // search() ignores lastIndex, so /g and /y regexes behave consistently
    const ok =
      value !== null &&
      (typeof rule === "string" ? value === rule : value.search(rule) !== -1);
    if (ok) continue;
    issues.push({
      location: "headers",
      path: name,
      message:
        value === null
          ? "missing required header"
          : `expected ${String(rule)}, received "${value}"`,
    });
  }
  return issues;
}
