import "server-only";
import type { ActivityCardItem, ProfileDto } from "@/lib/types";
import { cardsFor } from "@/server/activities.cards";
import { earningsOf } from "@/server/activities.host";
import { LIVE_STATUSES } from "@/server/access";
import { devSettings } from "@/server/clock";
import { connectDb } from "@/server/db";
import { toActivity, toJoin, toUser } from "@/server/dto";
import { ticketsOf } from "@/server/joins";
import { isPast } from "@/server/joins.shared";
import {
  ActivityModel,
  InterestedModel,
  JoinModel,
  type ActivityDoc,
  type UserDoc,
} from "@/server/models";
import { fail } from "@/server/respond";
import { userByHandle, userStats } from "@/server/users";

const PAGE = 50;
const live = { deletedAt: { $exists: false } };

function upcomingFirst(a: ActivityCardItem, b: ActivityCardItem) {
  return a.activity.startsAt.localeCompare(b.activity.startsAt);
}

// "me" is the viewer's own profile. Other people's joined plans are subject to
// their privacy setting.
export async function profileFor(handle: string, viewer: UserDoc | null): Promise<ProfileDto> {
  await devSettings();
  await connectDb();
  let profile: UserDoc | null;
  if (handle === "me") {
    if (!viewer) fail("NOT_LOGGED_IN", "Log in to see your profile");
    profile = viewer;
  } else {
    profile = await userByHandle(handle);
  }
  // Someone who blocked the viewer is invisible to them.
  if (!profile || (viewer && profile.blockedIds.includes(viewer._id))) fail("NOT_FOUND", "No one by that handle");
  const isOwn = viewer?._id === profile._id;

  const stats = await userStats(profile._id);

  // Legacy "friends" counts as private now that there are no friends.
  const joinedHidden = !isOwn && profile.settings.joinedVisibility !== "everyone";

  const hostFilter = { hostId: profile._id, ...live, ...(isOwn ? {} : { status: "active" as const }) };
  const [hosted, liveJoins] = await Promise.all([
    ActivityModel.find(hostFilter).sort({ startsAt: -1 }).limit(PAGE).lean(),
    joinedHidden
      ? []
      : JoinModel.find({ userId: profile._id, status: { $in: LIVE_STATUSES } }).select("activityId").lean(),
  ]);
  const joinedDocs = liveJoins.length
    ? await ActivityModel.find({
        _id: { $in: liveJoins.map((j) => j.activityId) },
        ...live,
        ...(isOwn ? {} : { status: "active" as const }),
      })
        .sort({ startsAt: -1 })
        .limit(PAGE)
        .lean()
    : [];

  const [hostedCards, joinedCards] = await Promise.all([
    cardsFor(hosted, viewer, { includeInviteToken: isOwn }),
    cardsFor(joinedDocs, viewer),
  ]);
  // Cancelled plans are over too, whatever their date.
  const endedIds = new Set(
    [...hosted, ...joinedDocs].filter((a) => isPast(a) || a.status === "cancelled").map((a) => a._id),
  );
  const upcoming = (cards: ActivityCardItem[]) =>
    cards.filter((c) => !endedIds.has(c.activity.id)).sort(upcomingFirst);
  const past = [...hostedCards, ...joinedCards]
    .filter((c) => endedIds.has(c.activity.id))
    .sort(upcomingFirst)
    .reverse();

  const base: ProfileDto = {
    user: toUser(profile),
    stats,
    isOwn,
    relationship: {
      blocked: viewer?.blockedIds.includes(profile._id) ?? false,
    },
    hosting: upcoming(hostedCards),
    joined: upcoming(joinedCards),
    joinedHidden,
    past,
    interested: [],
    tickets: [],
    earnings: [],
  };
  if (!isOwn) return base;

  const [interestedRows, tickets, earnings] = await Promise.all([
    InterestedModel.find({ userId: profile._id }).select("activityId").lean(),
    ticketsOf(profile._id),
    earningsOf(profile._id),
  ]);
  const interestedDocs = interestedRows.length
    ? await ActivityModel.find({
        _id: { $in: interestedRows.map((i) => i.activityId) },
        status: "active",
        ...live,
      })
        .sort({ startsAt: 1 })
        .limit(PAGE)
        .lean()
    : [];
  const ticketActivities = await ActivityModel.find({ _id: { $in: tickets.map((t) => t.activityId) } }).lean();
  const byId = new Map<string, ActivityDoc>(ticketActivities.map((a) => [a._id, a]));

  return {
    ...base,
    interested: await cardsFor(
      interestedDocs.filter((a) => !isPast(a)),
      viewer,
    ),
    // Same plans as the Joined list: live tickets to upcoming plans. Cancelled
    // ones show their refund on the plan; ended ones are under Past.
    tickets: tickets.flatMap((join) => {
      const activity = byId.get(join.activityId);
      const usable =
        activity && join.status === "going" && activity.status === "active" && !activity.deletedAt && !isPast(activity);
      return usable ? [{ join: toJoin(join), activity: toActivity(activity) }] : [];
    }),
    earnings,
  };
}
