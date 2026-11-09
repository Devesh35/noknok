import "server-only";
import type {
  Activity,
  AppNotification,
  Join,
  Me,
  Review,
  User,
} from "@/lib/types";
import type {
  ActivityDoc,
  JoinDoc,
  NotificationDoc,
  ReviewDoc,
  UserDoc,
} from "@/server/models";

// Documents never cross the API boundary as-is: every field a response carries
// is named here, so a new column stays private until someone adds it.

export function iso(date: Date): string {
  return date.toISOString();
}

export function toUser(doc: UserDoc): User {
  return {
    id: doc._id,
    handle: doc.handle,
    name: doc.name,
    avatarUrl: doc.avatarUrl,
    city: doc.city,
    bio: doc.bio,
    interests: doc.interests,
    phoneVerified: doc.phoneVerified,
    idVerified: doc.idVerified,
  };
}

export function toMe(doc: UserDoc): Me {
  return {
    ...toUser(doc),
    phone: doc.phone,
    email: doc.email,
    settings: {
      push: doc.settings.push,
      email: doc.settings.email,
      sms: doc.settings.sms,
      whatsapp: doc.settings.whatsapp,
      // "friends" predates the removal of friends: treat it as the private option.
      joinedVisibility: doc.settings.joinedVisibility === "everyone" ? "everyone" : "nobody",
    },
    blockedIds: doc.blockedIds,
  };
}

export interface ActivityOptions {
  includeInviteToken?: boolean;
}

export function toActivity(doc: ActivityDoc, options: ActivityOptions = {}): Activity {
  const [lng, lat] = doc.location?.coordinates ?? [undefined, undefined];
  return {
    id: doc._id,
    title: doc.title,
    category: doc.category,
    subcategory: doc.subcategory,
    description: doc.description,
    hostId: doc.hostId,
    coverUrl: doc.coverUrl,
    venueName: doc.venueName,
    address: doc.address,
    city: doc.city,
    area: doc.area,
    lat,
    lng,
    startsAt: iso(doc.startsAt),
    endsAt: iso(doc.endsAt),
    priceP: doc.priceP,
    upiId: doc.upiId,
    capacity: doc.capacity,
    tags: doc.tags,
    status: doc.status,
    waitlistMode: doc.waitlistMode,
    refundCutoffHours: doc.refundCutoffHours,
    shortCode: doc.shortCode,
    inviteToken: options.includeInviteToken ? doc.inviteToken : undefined,
    setting: doc.setting,
    beginnerFriendly: doc.beginnerFriendly,
    quick: doc.quick,
    goingCount: doc.goingCount,
    waitlistCount: doc.waitlistCount,
    interestedCount: doc.interestedCount,
    createdAt: iso(doc.createdAt),
  };
}

export function toJoin(doc: JoinDoc): Join {
  return {
    id: doc._id,
    activityId: doc.activityId,
    userId: doc.userId,
    status: doc.status,
    createdAt: iso(doc.createdAt),
    ticketP: doc.ticketP,
    feeP: doc.feeP,
    hostShareP: doc.hostShareP,
    refundedP: doc.refundedP,
    invitedBy: doc.invitedBy,
    checkedInAt: doc.checkedInAt ? iso(doc.checkedInAt) : undefined,
  };
}

export function toNotification(doc: NotificationDoc): AppNotification {
  return {
    id: doc._id,
    userId: doc.userId,
    type: doc.type,
    title: doc.title,
    body: doc.body,
    href: doc.href,
    createdAt: iso(doc.createdAt),
    read: doc.read,
  };
}

export function toReview(doc: ReviewDoc): Review {
  return {
    id: doc._id,
    activityId: doc.activityId,
    hostId: doc.hostId,
    userId: doc.userId,
    rating: doc.rating,
    tags: doc.tags,
    createdAt: iso(doc.createdAt),
  };
}

// Amounts in notification copy. Whole rupees stay whole; fees can add paise.
export function rupees(amountP: number): string {
  const value = amountP / 100;
  return `₹${Number.isInteger(value) ? value : value.toFixed(2)}`;
}
