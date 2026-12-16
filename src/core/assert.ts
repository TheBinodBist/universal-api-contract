import { ContractError } from "../errors/ContractError";
import type {
  ContractDefinition,
  Issue,
  Responses,
  Result,
  Success,
} from "./types";

export function unwrap<R extends Responses>(
  def: ContractDefinition<R>,
  result: Result<R>,
): Success<R> {
  if (result.ok) return result as Success<R>;
  const failure = result as { status: number; issues: Issue[] };
  throw new ContractError(def.method, def.path, failure.status, failure.issues);
}
