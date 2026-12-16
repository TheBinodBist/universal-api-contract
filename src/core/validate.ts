
import { fromFetch } from "../adapters/fetch";
import { validateBody } from "../validators/body";
import { validateHeaders } from "../validators/headers";
import { validateStatus } from "../validators/status";
import type { NormalizedResponse, Responses, Result, Schema, Success } from "./types";

export async function validateResponse<R extends Responses>(responses: R, raw: Response): Promise<Result<R>> {
  const res: NormalizedResponse = await fromFetch(raw);
  const { status } = res;

  const statusIssues = validateStatus(status, responses);
  if (statusIssues.length) return { ok: false, status, issues: statusIssues };

  const entry = responses[status];
  if (!entry) throw new Error(`No schema defined for status ${status}`);
  const spec = "~standard" in entry ? { body: entry as Schema } : entry;
  const issues = validateHeaders(res.headers, "headers" in spec ? spec.headers : undefined);

  if (res.parseError) {
    issues.push({ location: "body", path: "", message: `invalid JSON: ${res.parseError}` });
    return { ok: false, status, issues };
  }

  const body = await validateBody(res.body, spec.body);
  issues.push(...body.issues);
  if (issues.length) return { ok: false, status, issues };
  return { ok: true, status, data: body.data } as Success<R>;
}
