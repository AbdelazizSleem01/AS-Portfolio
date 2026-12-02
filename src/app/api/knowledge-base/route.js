import { NextResponse } from "next/server";
import { getCachedKnowledgeBase } from "../../../../lib/knowledgeBase";
import { LONG_PUBLIC_CACHE_HEADERS } from "../../../../lib/cache";

export async function GET() {
  try {
    const knowledgeBase = await getCachedKnowledgeBase();
    return NextResponse.json(knowledgeBase, {
      headers: LONG_PUBLIC_CACHE_HEADERS,
    });
  } catch (error) {
    console.error("Knowledge base error:", error);
    return NextResponse.json(
      { error: "Failed to fetch knowledge base" },
      { status: 500 }
    );
  }
}
