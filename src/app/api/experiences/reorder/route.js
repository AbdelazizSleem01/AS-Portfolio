import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/mongodb";
import Experience from "../../../../../models/Experience";
import { requireAdmin, isValidObjectId } from "../../../../../lib/security";
import { CACHE_TAGS, invalidateCache } from "../../../../../lib/cache";

export async function PUT(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { experiences } = await req.json();

    if (!Array.isArray(experiences) || experiences.length > 200) {
      return NextResponse.json({ error: "Invalid experiences data" }, { status: 400 });
    }

    await connectDB();

    const ops = experiences
      .filter((exp) => exp && isValidObjectId(exp._id))
      .map((exp, index) => ({
        updateOne: {
          filter: { _id: exp._id },
          update: { $set: { order: index } },
        },
      }));

    if (ops.length > 0) {
      await Experience.bulkWrite(ops);
    }

    invalidateCache(CACHE_TAGS.EXPERIENCES);
    return NextResponse.json({ message: "Experiences reordered successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to reorder experiences" },
      { status: 500 }
    );
  }
}
