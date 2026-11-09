import "server-only";
import { breakdownFor } from "@/lib/fees";
import type { ActivityDetail } from "@/lib/types";
import { accessFor, canView, LIVE_STATUSES } from "@/server/access";
import { activityById } from "@/server/activities";
import { viewerKey } from "@/server/auth";
import { devSettings } from "@/server/clock";
import { toActivity, toJoin, toReview, toUser } from "@/server/dto";
import { usersByIds } from "@/server/users.shared";
import { isRefundable } from "@/server/joins.shared";
import {
  InterestedModel,
  InviteOpenModel,
  JoinModel,
  ReviewModel,
  type UserDoc,
} from "@/server/models";
import { fail } from "@/server/respond";
import { userStats } from "@/server/users";

// The viewer's live join, or the one the host cancelled so the refund line
// can show. Never a join they left or let lapse.
async function viewerJoin(activityId: string, userId: string) {
  const joins = await JoinModel.find({
    activityId,
    userId,
    status: { $in: [...LIVE_STATUSES, "host_cancelled"] },
  })
    .sort({ createdAt: -1 })
    .lean();
  return joins.find((j) => j.status !== "host_cancelled") ?? joins[0] ?? null;
}

// The party page. A plan by someone blocked either way is not found.
export async function activityDetail(
  id: string,
  viewer: UserDoc | null,
): Promise<ActivityDetail> {
  const dev = await devSettings();
  const activity = await activityById(id);
  if (!activity) fail("NOT_FOUND", "This plan no longer exists");
  const viewerId = viewer?._id ?? null;
  const key = await viewerKey();

  const [
    access,
    going,
    myJoin,
    interested,
    invite,
    review,
    hostStats,
  ] = await Promise.all([
    accessFor(viewer, [activity]),
    JoinModel.find({ activityId: id, status: "going" })
      .sort({ createdAt: 1 })
      .select("userId")
      .lean(),
    viewerId ? viewerJoin(id, viewerId) : null,
    viewerId ? InterestedModel.exists({ _id: `${viewerId}:${id}` }) : null,
    InviteOpenModel.findById(`${key}:${id}`).lean(),
    viewerId
      ? ReviewModel.findOne({ activityId: id, userId: viewerId }).lean()
      : null,
    userStats(activity.hostId),
  ]);

  if (!canView(access, activity)) fail("NOT_FOUND", "This plan no longer exists");

  let waitlistPosition = 0;
  if (myJoin?.status === "waitlisted") {
    const ahead = await JoinModel.countDocuments({
      activityId: id,
      status: "waitlisted",
      createdAt: { $lt: myJoin.createdAt },
    });
    waitlistPosition = ahead + 1;
  }

  const goingIds = going.map((j) => j.userId);
  const users = await usersByIds([
    activity.hostId,
    ...goingIds,
    ...(invite?.refId ? [invite.refId] : []),
  ]);
  const inviter = invite?.refId ? users.get(invite.refId) : undefined;
  // A deleted host's cancelled plan still opens, so attendees can read the
  // cancellation and refund notice; their name and profile stay hidden.
  const host = users.get(activity.hostId);
  if (!host && activity.status !== "cancelled")
    fail("NOT_FOUND", "This plan no longer exists");
  const hostUser = host
    ? toUser(host)
    : {
        id: activity.hostId,
        handle: "",
        name: "Former host",
        city: activity.city,
        bio: "",
        interests: [],
        phoneVerified: false,
        idVerified: false,
      };
  const pick = (ids: string[]) =>
    ids
      .map((uid) => users.get(uid))
      .filter((u): u is UserDoc => u !== undefined)
      .map(toUser);

  return {
    activity: toActivity(activity, {
      includeInviteToken: viewerId === activity.hostId,
    }),
    host: hostUser,
    hostStats,
    attendees: pick(goingIds),
    breakdown: breakdownFor(activity, dev.feeModel, dev.feePercent),
    refundable: isRefundable(activity),
    viewer: {
      join: myJoin ? toJoin(myJoin) : null,
      waitlistPosition,
      interested: interested !== null,
      review: review ? toReview(review) : null,
      invite: invite
        ? {
            grantsAccess: invite.grantsAccess,
            refId: invite.refId,
            inviter: inviter ? toUser(inviter) : undefined,
          }
        : null,
    },
  };
}
