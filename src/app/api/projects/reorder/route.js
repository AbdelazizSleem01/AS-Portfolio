import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/mongodb";
import Project from "../../../../../models/Project";
import { requireAdmin, isValidObjectId } from "../../../../../lib/security";
import { CACHE_TAGS, invalidateCache } from "../../../../../lib/cache";

export async function PUT(req) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { projects } = await req.json();

    if (!Array.isArray(projects) || projects.length > 200) {
      return NextResponse.json({ error: "Invalid projects data" }, { status: 400 });
    }

    await connectDB();

    const ops = projects
      .filter((p) => p && isValidObjectId(p._id))
      .map((project, index) => ({
        updateOne: {
          filter: { _id: project._id },
          update: { $set: { order: index } },
        },
      }));

    if (ops.length > 0) {
      await Project.bulkWrite(ops);
    }

    invalidateCache(CACHE_TAGS.PROJECTS);
    return NextResponse.json({ message: "Projects reordered successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to reorder projects" },
      { status: 500 }
    );
  }
}
