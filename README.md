# universal-api-contract

API response contract testing for TypeScript. Describe the response you expect, check it against a real one, and get a readable error when they don't match.

> **Status:** v0.1, in active development. 
## Features

- Validates status code, headers and JSON body
- A different schema for each status code
- Response data typed from your schema
- Works with [Standard Schema](https://standardschema.dev) libraries such as Zod 4, Valibot and ArkType
- Uses the standard Fetch API `Response`, so it can test a backend written in any language

## Install

```sh
npm install universal-api-contract
```

## Development setup

```sh
git clone https://github.com/thebinodbist/universal-api-contract.git
cd universal-api-contract
npm install
npm test
```

## Usage

Import the package in your TypeScript project:

```ts
import { z } from "zod";
import { contract } from "universal-api-contract";

const apiContract = contract({
  method: "GET",
  path: "/users/:id",
  responses: {
    200: z.object({ id: z.number(), email: z.email() }),
    404: z.object({ detail: z.string() }),
  },
});

const response = await fetch("https://api.example.com/users/1");

// Returns the result
const result = await apiContract.validate(response);

// Or throws a ContractError on mismatch
await apiContract.assert(response);
```

A failed assertion looks like this:

```
✗ GET /users/:id → 200
  • id: Invalid input: expected number, received string (received "1")
  • email: missing required field
```

### Checking headers

```ts
responses: {
  200: {
    body: userSchema,
    headers: { "content-type": /json/ },
  },
}
```

## API

| Method | On success | On failure |
|---|---|---|
| `contract.validate(res)` | `{ ok: true, status, data }` | `{ ok: false, status, issues }` |
| `contract.assert(res)` | `{ ok: true, status, data }` | throws `ContractError` |

Each issue has the shape `{ location, path, message }`, where `location` is `"status"`, `"headers"` or `"body"`.

## Current limitations

- `method` and `path` are labels for error messages and are not matched against the request
- Extra fields are handled by your schema. With Zod, use `z.strictObject()` to reject them

## Roadmap

- [ ] v0.1: core validation and fetch adapter (in progress)
- [ ] v0.2: Vitest and Jest matchers, strict mode
- [ ] v0.3: CLI and CI reporters
- [ ] v0.4: OpenAPI support and breaking-change detection
- [ ] v1.0: docs, examples, npm release

## Development

| Command | Description |
|---|---|
| `npm test` | Run tests |
| `npm run typecheck` | Check types |
| `npm run lint` | Lint source and tests |
| `npm run build` | Build ESM, CJS and type declarations |

## Author

**Binod Bist** ([@thebinodbist](https://github.com/thebinodbist))

## License

MIT