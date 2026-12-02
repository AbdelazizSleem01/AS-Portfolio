import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminPageRoute = createRouteMatcher([
  "/admin(.*)",
  "/Dashboard(.*)",
  "/addCategory(.*)",
  "/addCertificate(.*)",
  "/addExperience(.*)",
  "/addHeader(.*)",
  "/addProject(.*)",
  "/addSkill(.*)",
  "/allCategories(.*)",
  "/allCertificates(.*)",
  "/allExperiences(.*)",
  "/allFeedbacks(.*)",
  "/allHeaders(.*)",
  "/allProjects(.*)",
  "/allSkills(.*)",
  "/blog/admin-posts(.*)",
  "/blog/create-post-open(.*)",
  "/contacts(.*)",
  "/pending-questions(.*)",
  "/Subscribe-Page(.*)",
  "/updateCategory(.*)",
  "/updateCertificates(.*)",
  "/updateExperience(.*)",
  "/updateHeader(.*)",
  "/updateProject(.*)",
  "/updateSkill(.*)",
  "/visits(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminPageRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|pdf)).*)",
    // Always run for API routes so auth() works in Route Handlers
    "/(api|trpc)(.*)",
  ],
};
