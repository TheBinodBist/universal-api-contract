import type { Issue } from "../core/types";
import { formatIssues } from "./formatter";

export class ContractError extends Error {
  override name = "ContractError";
  constructor(
    method: string,
    path: string,
    readonly status: number,
    readonly issues: Issue[],
  ) {
    super(formatIssues(method, path, status, issues));
  }
}
