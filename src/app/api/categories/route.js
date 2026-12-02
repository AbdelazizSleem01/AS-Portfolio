import { NextResponse } from "next/server";
import connectDB from "../../../../lib/mongodb";
import Category from "../../../../models/Category";
import { requireAdmin } from "../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../lib/cache";

export async function GET() {
  try {
    const categories = await cachedQuery(
      ["categories-list"],
      async () => {
        await connectDB();
        return Category.find().sort({ createdAt: -1 }).limit(100).lean();
      },
      { tags: [CACHE_TAGS.CATEGORIES], revalidate: 600 }
    );
    return NextResponse.json(
      { categories },
      { status: 200, headers: LONG_PUBLIC_CACHE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connectDB();
    const { name } = await req.json();

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const newCategory = await Category.create({ name: name.trim().slice(0, 100) });
    invalidateCache(CACHE_TAGS.CATEGORIES);
    return NextResponse.json(
      { message: "Category created successfully.", category: newCategory },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to create category" },
      { status: 500 }
    );
  }
}
