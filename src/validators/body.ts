import type { Issue, Schema } from "../core/types";

type Outcome = { data: unknown; issues: Issue[] };

export async function validateBody(
  body: unknown,
  schema: Schema,
): Promise<Outcome> {
  const result = await schema["~standard"].validate(body);
  if (!result.issues) return { data: result.value, issues: [] };

  return {
    data: undefined,
    issues: result.issues.map((issue) => {
      const keys = (issue.path ?? []).map((p) =>
        typeof p === "object" ? p.key : p,
      );
      const { found, value } = lookup(body, keys);
      let message = issue.message;
      if (!found) message = "missing required field";
      else message += ` (received ${preview(value)})`;
      return { location: "body", path: keys.map(String).join("."), message };
    }),
  };
}

function lookup(root: unknown, keys: PropertyKey[]) {
  let value = root;
  for (const key of keys) {
    if (
      value === null ||
      typeof value !== "object" ||
      !Object.hasOwn(value, key)
    )
      return { found: false, value: undefined };
    value = (value as Record<PropertyKey, unknown>)[key];
  }
  return { found: true, value };
}

// Show the type for objects, so whole payloads (and secrets in them) aren't dumped.
function preview(value: unknown): string {
  if (value === undefined) return "empty body";
  if (Array.isArray(value)) return "array";
  if (value !== null && typeof value === "object") return "object";
  const s = JSON.stringify(value);
  return s.length > 80 ? `${s.slice(0, 77)}...` : s;
}
