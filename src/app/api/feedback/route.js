import { NextResponse } from "next/server";
import connectDB from "../../../../lib/mongodb";
import Feedback from "../../../../models/Feedback";
import rateLimit from "../../../../lib/rateLimit";
import { getClientIp, parsePagination } from "../../../../lib/security";
import {
  CACHE_TAGS,
  PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../lib/cache";

const feedbackLimiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 500 });

export async function POST(req) {
  const ip = getClientIp(req);
  if (await feedbackLimiter.check(ip, 5)) {
    return NextResponse.json(
      { error: "Too many feedback submissions. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const name = formData.get("name");
    const email = formData.get("email");
    const comment = formData.get("comment");
    const rating = parseInt(formData.get("rating"), 10);

    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof comment !== "string" || !comment.trim() ||
      !Number.isFinite(rating) || rating < 1 || rating > 5
    ) {
      return NextResponse.json(
        { error: "Valid name, email, comment, and rating (1-5) are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const newFeedback = await Feedback.create({
      name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 200),
      comment: comment.trim().slice(0, 2000),
      rating,
    });

    invalidateCache(CACHE_TAGS.FEEDBACK);
    return NextResponse.json(
      { message: "Feedback Submitted Successfully", feedback: newFeedback },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to submit feedback" },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = parsePagination(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });

    const feedbacks = await cachedQuery(
      ["feedback-list", String(page), String(limit)],
      async () => {
        await connectDB();
        return Feedback.find({})
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select("name comment rating createdAt")
          .lean();
      },
      { tags: [CACHE_TAGS.FEEDBACK], revalidate: 300 }
    );

    return NextResponse.json(feedbacks, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}
