import { unwrap } from "./assert";
import type { Contract, ContractDefinition, Responses } from "./types";
import { validateResponse } from "./validate";

export function contract<const R extends Responses>(
  definition: ContractDefinition<R>,
): Contract<R> {
  const validate = (res: Response) =>
    validateResponse(definition.responses, res);
  return {
    definition,
    validate,
    assert: async (res) => unwrap(definition, await validate(res)),
  };
}
