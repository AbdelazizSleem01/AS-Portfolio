import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import connectDB from "../../../../../lib/mongodb";
import Header from "../../../../../models/Header";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
  sanitizeRichHtml,
  validateImageFile,
} from "../../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  invalidateCache,
} from "../../../../../lib/cache";

export async function GET(req, { params }) {
  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse("header ID");

  try {
    await connectDB();

    const header = await Header.findById(id).lean();

    if (!header) {
      return NextResponse.json({ error: "Header not found" }, { status: 404 });
    }

    return NextResponse.json(header, {
      status: 200,
      headers: LONG_PUBLIC_CACHE_HEADERS,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch header" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse("header ID");

  try {
    const formData = await req.formData();
    const title = formData.get("title");
    const rawDescription = formData.get("description");
    const linkedInLink = formData.get("linkedInLink");
    const githubLink = formData.get("githubLink");
    const imageFile = formData.get("image");

    const description = sanitizeRichHtml(rawDescription);

    await connectDB();

    const existingHeader = await Header.findById(id);
    if (!existingHeader) {
      return NextResponse.json({ error: "Header not found." }, { status: 404 });
    }

    let imageUrl = existingHeader.imageUrl;

    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const check = validateImageFile(imageFile);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }

      const { url } = await put(
        `HeadersImages/${Date.now()}-${imageFile.name}`,
        Buffer.from(await imageFile.arrayBuffer()),
        {
          access: "public",
          contentType: imageFile.type,
        }
      );

      imageUrl = url;

      if (existingHeader.imageUrl) {
        await del(existingHeader.imageUrl).catch(() => {});
      }
    }

    const updatedHeader = await Header.findByIdAndUpdate(
      id,
      {
        title,
        description,
        linkedInLink,
        githubLink,
        imageUrl,
      },
      { new: true }
    );

    invalidateCache(CACHE_TAGS.HEADERS);
    return NextResponse.json(
      { message: "Header Updated Successfully", Header: updatedHeader },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to update Header" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse("header ID");

  try {
    await connectDB();

    const deletedHeader = await Header.findByIdAndDelete(id);

    if (!deletedHeader) {
      return NextResponse.json({ error: "Header not found" }, { status: 404 });
    }

    if (deletedHeader.imageUrl) {
      await del(deletedHeader.imageUrl).catch(() => {});
    }

    invalidateCache(CACHE_TAGS.HEADERS);
    return NextResponse.json(
      { message: "Header deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete Header" },
      { status: 500 }
    );
  }
}
