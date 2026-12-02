import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import connectDB from "../../../../lib/mongodb";
import Certificate from "../../../../models/Certificate";
import { requireAdmin, validateImageFile } from "../../../../lib/security";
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
    const imageFile = formData.get("image");

    const check = validateImageFile(imageFile);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const { url: imageUrl } = await put(
      `CertificatesImages/${Date.now()}-${imageFile.name}`,
      Buffer.from(await imageFile.arrayBuffer()),
      {
        access: "public",
        contentType: imageFile.type,
      }
    );

    await connectDB();
    const newCertificate = await Certificate.create({
      title,
      imageUrl,
    });

    invalidateCache(CACHE_TAGS.CERTIFICATES);
    return NextResponse.json(
      {
        message: "Certificate Created Successfully",
        Certificate: newCertificate,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to create Certificate" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const certificates = await cachedQuery(
      ["certificates-list"],
      async () => {
        await connectDB();
        return Certificate.find({}).sort({ createdAt: -1 }).limit(100).lean();
      },
      { tags: [CACHE_TAGS.CERTIFICATES], revalidate: 600 }
    );

    return NextResponse.json(certificates, {
      headers: LONG_PUBLIC_CACHE_HEADERS,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch certificates" },
      { status: 500 }
    );
  }
}
