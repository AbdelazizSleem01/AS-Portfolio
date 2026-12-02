import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/mongodb";
import Experience from "../../../../../models/Experience";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
  sanitizeRichHtml,
} from "../../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  invalidateCache,
} from "../../../../../lib/cache";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("experience ID");

    await connectDB();
    const experience = await Experience.findById(id).lean();
    if (!experience) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }

    return NextResponse.json(experience, { headers: LONG_PUBLIC_CACHE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch experience" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("experience ID");

    const body = await req.json();
    const { company, role, from, to, current, description: rawDescription, order } = body;

    if (!company || !role || !from) {
      return NextResponse.json(
        { error: "Missing required fields: company, role, and from date are required." },
        { status: 400 }
      );
    }

    const description = sanitizeRichHtml(rawDescription);

    await connectDB();

    const existingExperience = await Experience.findById(id);
    if (!existingExperience) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }

    const updateData = {
      company,
      role,
      from,
      to: current ? "Present" : (to || "Present"),
      current: !!current,
      description,
      order: order ? parseInt(order, 10) : 0,
    };

    const updatedExperience = await Experience.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    invalidateCache(CACHE_TAGS.EXPERIENCES);
    return NextResponse.json(
      { message: "Experience updated", experience: updatedExperience },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("experience ID");

    await connectDB();

    const experience = await Experience.findById(id);
    if (!experience) {
      return NextResponse.json({ error: "Experience not found" }, { status: 404 });
    }

    await Experience.findByIdAndDelete(id);
    invalidateCache(CACHE_TAGS.EXPERIENCES);
    return NextResponse.json({ message: "Experience deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Delete failed" },
      { status: 500 }
    );
  }
}
