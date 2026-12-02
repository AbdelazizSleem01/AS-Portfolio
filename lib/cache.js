import { unstable_cache, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  PROJECTS: "projects",
  POSTS: "posts",
  SKILLS: "skills",
  CERTIFICATES: "certificates",
  EXPERIENCES: "experiences",
  CATEGORIES: "categories",
  HEADERS: "headers",
  FEEDBACK: "feedback",
  KNOWLEDGE_BASE: "knowledge-base",
};

export const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
};

export const LONG_PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=600, stale-while-revalidate=120",
};

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

/**
 * Smart server-side cache wrapper using Next.js Data Cache (unstable_cache)
 * with tag-based revalidation. Zero external cost (no Redis needed for Tier S).
 */
export function cachedQuery(keyParts, fetcher, { tags = [], revalidate = 300 } = {}) {
  const cachedFn = unstable_cache(
    async () => {
      const data = await fetcher();
      // Ensure JSON-serializable plain objects for Next.js cache
      return JSON.parse(JSON.stringify(data));
    },
    keyParts,
    { tags, revalidate }
  );
  return cachedFn();
}

/**
 * Invalidates one or more cache tags immediately after a write (POST/PUT/PATCH/DELETE).
 * Automatically invalidates the AI knowledge-base cache when portfolio data changes.
 */
export function invalidateCache(...tags) {
  const uniqueTags = new Set(tags.filter(Boolean));
  const portfolioTags = [
    CACHE_TAGS.PROJECTS,
    CACHE_TAGS.POSTS,
    CACHE_TAGS.SKILLS,
    CACHE_TAGS.CERTIFICATES,
    CACHE_TAGS.EXPERIENCES,
    CACHE_TAGS.CATEGORIES,
    CACHE_TAGS.HEADERS,
  ];

  if (tags.some((t) => portfolioTags.includes(t))) {
    uniqueTags.add(CACHE_TAGS.KNOWLEDGE_BASE);
  }

  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag);
    } catch (err) {
      console.error(`Failed to revalidate tag "${tag}":`, err);
    }
  }
}
