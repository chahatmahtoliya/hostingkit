import { toolById } from "./catalog";
import { localTools } from "./local";
import { UserError, type Result } from "./result";

// Runs one tool: in the browser if it can, otherwise through our server.
export async function runTool(id: string, input: Record<string, string>): Promise<Result> {
  if (toolById(id)!.run === "local") return localTools[id](input);
  const res = await fetch(`/api/tools/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
  const json = (await res.json().catch(() => null)) as (Result & { error?: string }) | null;
  if (!json || !res.ok) throw new UserError(json?.error || "The check couldn't be completed. Try again.");
  return json;
}

export const errorText = (e: unknown) => (e instanceof UserError ? e.message : "Something went wrong. Check your connection and try again.");
