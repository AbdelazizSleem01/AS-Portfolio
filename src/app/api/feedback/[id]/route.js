import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import connectDB from "../../../../../lib/mongodb";
import Feedback from "../../../../../models/Feedback";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
} from "../../../../../lib/security";
import { CACHE_TAGS, invalidateCache } from "../../../../../lib/cache";

export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("feedback ID");

    await connectDB();

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return NextResponse.json(
        { error: "Feedback not found" },
        { status: 404 }
      );
    }

    if (feedback.imageUrl) {
      try {
        await del(feedback.imageUrl);
      } catch (err) {}
    }

    await Feedback.findByIdAndDelete(id);
    invalidateCache(CACHE_TAGS.FEEDBACK);

    return NextResponse.json(
      { message: "Feedback deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete feedback" },
      { status: 500 }
    );
  }
}
