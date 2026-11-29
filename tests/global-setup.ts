import { execFileSync } from "node:child_process";

export default function setup(): void {
  execFileSync("./.tools/supabase", ["db", "reset"], { stdio: "ignore" });
}
