import "server-only";
import { connectDb } from "@/server/db";
import { UserModel, type UserDoc } from "@/server/models";

// Live users by id, for attaching hosts and attendees to a batch of plans.
export async function usersByIds(ids: Iterable<string>): Promise<Map<string, UserDoc>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  await connectDb();
  const docs = await UserModel.find({ _id: { $in: unique }, deletedAt: { $exists: false } }).lean();
  return new Map(docs.map((doc) => [doc._id, doc]));
}
