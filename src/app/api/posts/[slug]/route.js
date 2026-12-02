import { NextResponse } from "next/server";
import Post from "../../../../../models/Post";
import connectDB from "../../../../../lib/mongodb";
import { requireAdmin } from "../../../../../lib/security";
import {
  CACHE_TAGS,
  PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../../lib/cache";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      return NextResponse.json(
        { error: "Valid slug parameter is required" },
        { status: 400 }
      );
    }

    const post = await cachedQuery(
      ["post-by-slug", slug],
      async () => {
        await connectDB();
        return Post.findOne({ slug }).lean();
      },
      { tags: [CACHE_TAGS.POSTS, `post-${slug}`], revalidate: 300 }
    );

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(post, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { error: "Slug parameter is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const deletedPost = await Post.findOneAndDelete({ slug });

    if (!deletedPost) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    invalidateCache(CACHE_TAGS.POSTS, `post-${slug}`);
    return NextResponse.json({
      message: "Post deleted successfully",
      deletedSlug: slug,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}