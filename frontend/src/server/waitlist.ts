import "server-only";
import { newId } from "@/lib/ids";
import type { WaitlistInput } from "@/lib/schemas";
import { connectDb } from "@/server/db";
import { WaitlistModel } from "@/server/models";

// Pre-launch sign-ups. One row per phone number: signing up again just
// refreshes the name and (if given) the email.
export async function joinLaunchWaitlist(input: WaitlistInput): Promise<void> {
  await connectDb();
  const email = input.email || undefined;
  await WaitlistModel.updateOne(
    { phone: input.phone },
    {
      $set: { name: input.name, ...(email ? { email } : {}) },
      $setOnInsert: { _id: newId("wl") },
    },
    { upsert: true },
  );
}
