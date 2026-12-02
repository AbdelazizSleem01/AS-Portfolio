import { NextResponse } from "next/server";
import connectDB from "../../../../lib/mongodb";
import Experience from "../../../../models/Experience";
import { requireAdmin, sanitizeRichHtml } from "../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../lib/cache";

export async function GET() {
  try {
    const experiences = await cachedQuery(
      ["experiences-list"],
      async () => {
        await connectDB();
        return Experience.find()
          .sort({ order: 1, createdAt: -1 })
          .limit(100)
          .lean();
      },
      { tags: [CACHE_TAGS.EXPERIENCES], revalidate: 600 }
    );
    return NextResponse.json(
      { experiences },
      { headers: LONG_PUBLIC_CACHE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch experiences" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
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

    const newExperience = await Experience.create({
      company,
      role,
      from,
      to: current ? "Present" : (to || "Present"),
      current: !!current,
      description,
      order: order ? parseInt(order, 10) : 0,
    });

    invalidateCache(CACHE_TAGS.EXPERIENCES);
    return NextResponse.json(
      { message: "Experience created", experience: newExperience },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
