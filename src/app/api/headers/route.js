import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import connectDB from "../../../../lib/mongodb";
import Header from "../../../../models/Header";
import {
  requireAdmin,
  sanitizeRichHtml,
  validateImageFile,
} from "../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  cachedQuery,
  invalidateCache,
} from "../../../../lib/cache";

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const title = formData.get("title");
    const rawDescription = formData.get("description");
    const linkedInLink = formData.get("linkedInLink");
    const githubLink = formData.get("githubLink");
    const imageFile = formData.get("image");

    const check = validateImageFile(imageFile);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const description = sanitizeRichHtml(rawDescription);

    const { url: imageUrl } = await put(
      `HeadersImages/${Date.now()}-${imageFile.name}`,
      Buffer.from(await imageFile.arrayBuffer()),
      {
        access: "public",
        contentType: imageFile.type,
      }
    );

    await connectDB();
    const newHeader = await Header.create({
      title,
      description,
      linkedInLink,
      githubLink,
      imageUrl,
    });

    invalidateCache(CACHE_TAGS.HEADERS);
    return NextResponse.json(
      { message: "Header Created Successfully", Header: newHeader },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to create Header" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const headers = await cachedQuery(
      ["headers-list"],
      async () => {
        await connectDB();
        return Header.find({}).limit(50).lean();
      },
      { tags: [CACHE_TAGS.HEADERS], revalidate: 600 }
    );

    return NextResponse.json(
      { headers },
      { headers: LONG_PUBLIC_CACHE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch headers" },
      { status: 500 }
    );
  }
}
