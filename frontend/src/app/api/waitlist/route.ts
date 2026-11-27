import type { NextRequest } from "next/server";
import { waitlistInput } from "@/lib/schemas";
import { clientIp, rateLimit } from "@/server/ratelimit";
import { handle, json, readJson } from "@/server/respond";
import { joinLaunchWaitlist } from "@/server/waitlist";

// Public: anyone can join the waitlist before the app launches. Rate limited
// per IP since there is no login to hide behind.
export function POST(request: NextRequest) {
  return handle(async () => {
    rateLimit(`waitlist:${clientIp(request)}`, 10, 60 * 60 * 1000);
    await joinLaunchWaitlist(waitlistInput.parse(await readJson(request)));
    return json(null);
  });
}
