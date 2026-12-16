import type { StandardSchemaV1 } from "@standard-schema/spec";

export type Schema = StandardSchemaV1;
export type Responses = Record<number, Schema | ResponseSpec>;

export interface ResponseSpec {
  body: Schema;
  headers?: Record<string, string | RegExp>;
}

export interface ContractDefinition<R extends Responses> {
  method: string;
  path: string;
  responses: R;
}

type SchemaOf<T> = T extends ResponseSpec ? T["body"] : T extends Schema ? T : never;

export type Success<R extends Responses> = {
  [S in keyof R & number]: {
    ok: true;
    status: S;
    data: StandardSchemaV1.InferOutput<SchemaOf<R[S]>>;
  };
}[keyof R & number];

export interface Issue {
  location: "status" | "headers" | "body";
  path: string;
  message: string;
}

export type Result<R extends Responses> =
  | Success<R>
  | { ok: false; status: number; issues: Issue[] };

export interface NormalizedResponse {
  status: number;
  headers: Headers;
  body: unknown;
  parseError?: string;
}

export interface Contract<R extends Responses> {
  readonly definition: ContractDefinition<R>;
  validate(res: Response): Promise<Result<R>>;
  assert(res: Response): Promise<Success<R>>;
}
