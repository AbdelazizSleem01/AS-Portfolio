import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import connectDB from "../../../../lib/mongodb";
import Post from "../../../../models/Post";
import {
  requireAdmin,
  validateImageFile,
  parsePagination,
} from "../../../../lib/security";
import {
  CACHE_TAGS,
  PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../lib/cache";

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await req.formData();

    const handleImageUpload = async (file) => {
      if (!file || typeof file === "string" || file.size === 0) return "";

      const check = validateImageFile(file);
      if (!check.valid) {
        throw new Error(check.error);
      }

      const { url } = await put(
        `posts/${Date.now()}-${file.name}`,
        Buffer.from(await file.arrayBuffer()),
        {
          access: "public",
          contentType: file.type,
        }
      );

      return url;
    };

    const postData = {
      name: formData.get("name"),
      title: formData.get("title"),
      content: formData.get("content"),
      slug: formData.get("slug"),
      excerpt: formData.get("excerpt"),
      tags: formData.get("tags")
        ? formData
            .get("tags")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      coverImage: await handleImageUpload(formData.get("coverImage")),
      userImage: await handleImageUpload(formData.get("userImage")),
    };

    const requiredFields = ["name", "title", "slug", "content"];
    const missingFields = requiredFields.filter((field) => !postData[field]);

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    await connectDB();

    const existingPost = await Post.findOne({ slug: postData.slug }).lean();
    if (existingPost) {
      return NextResponse.json(
        { error: "Slug already exists" },
        { status: 409 }
      );
    }

    const newPost = await Post.create(postData);
    invalidateCache(CACHE_TAGS.POSTS);

    return NextResponse.json(
      {
        post: {
          ...newPost._doc,
          _id: newPost._id.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "Failed to create post",
      },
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

    const posts = await cachedQuery(
      ["posts-list", String(page), String(limit)],
      async () => {
        await connectDB();
        return Post.find()
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select("name userImage title slug excerpt coverImage tags createdAt updatedAt")
          .lean();
      },
      { tags: [CACHE_TAGS.POSTS], revalidate: 300 }
    );
    return NextResponse.json(posts, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}
