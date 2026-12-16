import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { ContractError, contract } from "../../src";

const c = contract({
  method: "GET",
  path: "/users/:id",
  responses: {
    200: z.object({ id: z.number(), email: z.email() }),
    404: z.object({ detail: z.string() }),
  },
});
const json = (body: unknown, status = 200) => Response.json(body, { status });

describe("contract", () => {
  it("passes a valid body", async () => {
    expect(await c.validate(json({ id: 1, email: "a@b.co" }))).toEqual({ ok: true, status: 200, data: { id: 1, email: "a@b.co" } });
  });
  it("picks the schema by status", async () => {
    expect((await c.validate(json({ detail: "nope" }, 404))).ok).toBe(true);
  });
  it("narrows types by status", async () => {
    const r = await c.assert(json({ id: 1, email: "a@b.co" }));
    if (r.status === 200) expectTypeOf(r.data).toEqualTypeOf<{ id: number; email: string }>();
  });
  it("reports wrong types and missing fields", async () => {
    const p = c.assert(json({ id: "1" }));
    await expect(p).rejects.toThrow(ContractError);
    await expect(p).rejects.toThrow(/id: .*received "1"/);
    await expect(p).rejects.toThrow(/email: missing required field/);
  });
  it("rejects an undeclared status", async () => {
    await expect(c.assert(json({}, 500))).rejects.toThrow(/received 500/);
  });
  it("reports invalid JSON", async () => {
    await expect(c.assert(new Response("<html>"))).rejects.toThrow(/invalid JSON/);
  });
  it("leaves the body readable", async () => {
    const res = json({ id: 1, email: "a@b.co" });
    await c.assert(res);
    expect(await res.json()).toEqual({ id: 1, email: "a@b.co" });
  });
  it("checks headers", async () => {
    const h = contract({ method: "GET", path: "/", responses: {
      200: { body: z.object({}), headers: { "content-type": /json/, "x-request-id": /.+/ } },
    }});
    await expect(h.assert(json({}))).rejects.toThrow(/header x-request-id: missing required header/);
  });
});
