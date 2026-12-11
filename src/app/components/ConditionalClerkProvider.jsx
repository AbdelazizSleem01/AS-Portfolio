"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const AUTH_ROUTE_PREFIXES = [
  "/admin",
  "/Dashboard",
  "/addCategory",
  "/addCertificate",
  "/addExperience",
  "/addHeader",
  "/addProject",
  "/addSkill",
  "/allCategories",
  "/allCertificates",
  "/allExperiences",
  "/allFeedbacks",
  "/allHeaders",
  "/allProjects",
  "/allSkills",
  "/blog/admin-posts",
  "/blog/create-post-open",
  "/contacts",
  "/pending-questions",
  "/Subscribe-Page",
  "/updateCategory",
  "/updateCertificates",
  "/updateExperience",
  "/updateHeader",
  "/updateProject",
  "/updateSkill",
  "/visits",
  "/sign-in",
  "/sign-up",
];

const DynamicClerkProvider = dynamic(
  () => import("@clerk/nextjs").then((mod) => mod.ClerkProvider),
  { ssr: true }
);

function isAuthRoute(pathname) {
  if (!pathname) return false;
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
}

export default function ConditionalClerkProvider({ publishableKey, children }) {
  const pathname = usePathname();

  if (!isAuthRoute(pathname)) {
    return children;
  }

  return (
    <DynamicClerkProvider publishableKey={publishableKey}>
      {children}
    </DynamicClerkProvider>
  );
}
