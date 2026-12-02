import { NextResponse } from "next/server";
import Subscription from "../../../../../models/Subscription";
import connectDB from "../../../../../lib/mongodb";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
} from "../../../../../lib/security";

export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("subscription ID");

    await connectDB();

    const deletedSub = await Subscription.findByIdAndDelete(id);
    if (!deletedSub) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Subscription deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete subscription" },
      { status: 500 }
    );
  }
}
