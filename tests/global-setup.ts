import { execFileSync } from "node:child_process";

const EDGE_RUNTIME = "supabase_edge_runtime_shopdesk-audit-demo";

function edgeRuntimeHasModelKey(): boolean {
  try {
    execFileSync("docker", ["exec", EDGE_RUNTIME, "printenv", "ANTHROPIC_API_KEY"], { stdio: "ignore" });
    return true;
  } catch (error) {
    if ((error as { status?: number }).status === 1) return false;
    throw new Error(`Could not inspect ${EDGE_RUNTIME}. Start the stack first.`, { cause: error });
  }
}

export default function setup(): void {
  if (edgeRuntimeHasModelKey()) {
    throw new Error(
      "The chat function has ANTHROPIC_API_KEY set, so tests would call a real model instead of the mock. " +
        "Stop it and run `./.tools/supabase functions serve` without --env-file.",
    );
  }
  execFileSync("./.tools/supabase", ["db", "reset"], { stdio: "ignore" });
}
