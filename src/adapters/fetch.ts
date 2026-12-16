import type { NormalizedResponse } from "../core/types";

export async function fromFetch(res: Response): Promise<NormalizedResponse> {
  const text = await res.clone().text();
  const base = { status: res.status, headers: res.headers };

  if (text === "") {
    return { ...base, body: undefined };
  }

  try {
    return { ...base, body: JSON.parse(text) };
  } catch (e) {
    return { ...base, body: text, parseError: (e as Error).message };
  }
}
