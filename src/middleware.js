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
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/(api|trpc)(.*)",
  ],
};
