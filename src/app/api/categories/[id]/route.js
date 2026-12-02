import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/mongodb";
import Category from "../../../../../models/Category";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
} from "../../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  invalidateCache,
} from "../../../../../lib/cache";

// GET a single category by ID
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("category ID");

    await connectDB();
    const category = await Category.findById(id).lean();

    if (!category) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { category },
      { status: 200, headers: LONG_PUBLIC_CACHE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

// PUT (update) a category by ID
export async function PUT(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("category ID");

    await connectDB();
    const { name } = await req.json();

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { name: name.trim().slice(0, 100) },
      { new: true }
    );

    if (!updatedCategory) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    invalidateCache(CACHE_TAGS.CATEGORIES, CACHE_TAGS.PROJECTS);
    return NextResponse.json(
      { message: "Category updated successfully.", category: updatedCategory },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// DELETE a category by ID
export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("category ID");

    await connectDB();
    const deletedCategory = await Category.findByIdAndDelete(id);

    if (!deletedCategory) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    invalidateCache(CACHE_TAGS.CATEGORIES, CACHE_TAGS.PROJECTS);
    return NextResponse.json(
      { message: "Category deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
