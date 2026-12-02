import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import connectDB from "../../../../../lib/mongodb";
import Certificate from "../../../../../models/Certificate";
import {
  requireAdmin,
  isValidObjectId,
  invalidIdResponse,
  validateImageFile,
} from "../../../../../lib/security";
import {
  CACHE_TAGS,
  LONG_PUBLIC_CACHE_HEADERS,
  invalidateCache,
} from "../../../../../lib/cache";

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("certificate ID");

    await connectDB();
    const certificate = await Certificate.findById(id).lean();
    if (!certificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(certificate, {
      status: 200,
      headers: LONG_PUBLIC_CACHE_HEADERS,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch Certificate" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("certificate ID");

    await connectDB();

    const formData = await req.formData();
    const title = formData.get("title");
    const imageFile = formData.get("image");

    const updateData = { title };

    const existingCertificate = await Certificate.findById(id);
    if (!existingCertificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      );
    }

    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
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

      updateData.imageUrl = imageUrl;

      if (existingCertificate.imageUrl) {
        await del(existingCertificate.imageUrl).catch(() => {});
      }
    }

    const updatedCertificate = await Certificate.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    invalidateCache(CACHE_TAGS.CERTIFICATES);
    return NextResponse.json(
      {
        message: "Certificate updated successfully",
        certificate: updatedCertificate,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update Certificate" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidObjectId(id)) return invalidIdResponse("certificate ID");

    await connectDB();

    const deletedCertificate = await Certificate.findByIdAndDelete(id);

    if (!deletedCertificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404 }
      );
    }

    if (deletedCertificate.imageUrl) {
      await del(deletedCertificate.imageUrl).catch(() => {});
    }

    invalidateCache(CACHE_TAGS.CERTIFICATES);
    return NextResponse.json(
      { message: "Certificate deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete certificate" },
      { status: 500 }
    );
  }
}
