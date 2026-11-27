import { apiFetch, safe } from "@/lib/api/client";
import type { Result } from "@/lib/errors";
import type { WaitlistInput } from "@/lib/schemas";

export function joinLaunchWaitlist(input: WaitlistInput): Promise<Result<null>> {
  return safe(apiFetch<null>("/waitlist", { method: "POST", body: input }));
}
