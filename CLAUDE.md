# AS-Portfolio Project Guidelines

## Performance profile
- Tier: S (decided 2026-12-02)
- Expected users (6 months): < 1,000 / month
- Biggest growing tables: `Visits`, `ChatMessage`, `Post`, `Contact` (< 10k records/year)
- Freshness needs: Within a minute to an hour is fine (mostly static portfolio & blog)
- Images: Many (projects, certificates, skills, blog covers) — use `next/image`, WebP, and 5MB upload limit
- Infra budget: Free tier only (no paid Redis; use Next.js `unstable_cache` + `revalidateTag` + HTTP `Cache-Control`)
- Always use the `speed-engineer` skill when touching DB queries/schema, lists, data fetching, images or loading states.

## Security conventions
- Every admin write (`POST`/`PUT`/`PATCH`/`DELETE`) and private read (`contact`, `subscribe`, `visits`, `stats`, `pending-questions`) MUST call `requireAdmin()` from `lib/security.js`.
- Always validate MongoDB ObjectIds with `isValidObjectId()` before querying.
- Always invalidate affected cache tags via `invalidateCache(...)` from `lib/cache.js` on writes.
- Never put user/admin private data behind a public `Cache-Control` header — use `PRIVATE_NO_STORE_HEADERS`.
