import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, it } from "vitest";
import { z } from "zod";
import { contract } from "../../src";

it("works against a real HTTP server", async () => {
  const server = createServer((_, res) => res.end(JSON.stringify({ up: true })));
  await new Promise<void>((r) => server.listen(0, r));
  try {
    const c = contract({ method: "GET", path: "/health", responses: { 200: z.object({ up: z.boolean() }) } });
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    expect((await c.assert(res)).data).toEqual({ up: true });
  } finally {
    server.close();
  }
});
