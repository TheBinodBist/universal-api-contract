import type { Issue, Responses } from "../core/types";

export function validateStatus(status: number, responses: Responses): Issue[] {
  if (Object.hasOwn(responses, status)) return [];
  return [
    {
      location: "status",
      path: "",
      message: `expected one of [${Object.keys(responses).join(", ")}], received ${status}`,
    },
  ];
}
