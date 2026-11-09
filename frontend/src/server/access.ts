import "server-only";
import { connectDb } from "@/server/db";
import { UserModel, type ActivityDoc, type UserDoc } from "@/server/models";

export const LIVE_STATUSES = ["pending_payment", "going", "waitlisted"] as const;

// Every plan is public. The only thing that hides one from a viewer is a
// block in either direction, loaded in one query for a whole batch.
export interface ViewerAccess {
  userId: string | null;
  blocked: Set<string>; // host ids the viewer blocked or who blocked the viewer
}

export async function accessFor(
  viewer: UserDoc | null,
  activities: Pick<ActivityDoc, "_id" | "hostId">[],
): Promise<ViewerAccess> {
  await connectDb();
  const hostIds = [...new Set(activities.map((a) => a.hostId))];
  const blockers =
    viewer && hostIds.length
      ? await UserModel.find({ _id: { $in: hostIds }, blockedIds: viewer._id }).select("_id").lean()
      : [];
  const myBlocks = viewer?.blockedIds ?? [];
  return {
    userId: viewer?._id ?? null,
    blocked: new Set([...blockers.map((u) => u._id), ...hostIds.filter((id) => myBlocks.includes(id))]),
  };
}

export function canView(access: ViewerAccess, activity: Pick<ActivityDoc, "_id" | "hostId">): boolean {
  return !access.blocked.has(activity.hostId);
}

export async function canViewActivity(viewer: UserDoc | null, activity: ActivityDoc): Promise<boolean> {
  return canView(await accessFor(viewer, [activity]), activity);
}
