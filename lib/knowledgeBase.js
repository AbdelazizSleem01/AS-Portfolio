import connectDB from "./mongodb";
import Project from "../models/Project";
import Skill from "../models/Skills";
import Certificate from "../models/Certificate";
import Category from "../models/Category";
import Header from "../models/Header";
import Post from "../models/Post";
import Experience from "../models/Experience";
import { CACHE_TAGS, cachedQuery } from "./cache";

export async function getCachedKnowledgeBase() {
  return cachedQuery(
    ["portfolio-knowledge-base"],
    async () => {
      await connectDB();

      const [projects, skills, certificates, posts, categories, headers, experiences] =
        await Promise.all([
          Project.find({}).sort({ order: 1, createdAt: -1 }).limit(50).populate("category", "name").select("title description category liveLink githubLink videoLink imageUrl").lean(),
          Skill.find({}).limit(100).select("name imageUrl").lean(),
          Certificate.find({}).limit(50).select("title imageUrl").lean(),
          Post.find({}).sort({ createdAt: -1 }).limit(30).select("title excerpt tags slug").lean(),
          Category.find({}).limit(50).select("name").lean(),
          Header.find({}).limit(20).select("title subtitle description").lean(),
          Experience.find({}).sort({ order: 1 }).limit(50).select("company role from to current description").lean(),
        ]);

      return {
        owner: {
          name: "Abdelaziz Sleem",
          nameArabic: "عبد العزيز سليم",
          title: "Full Stack Developer / Software Engineer",
          experienceYears: "4+ years",
          location: "Benha, Qalyubia, Egypt",
          phone: "+20 101 210 5407",
          email: "abdelazizsleem957@gmail.com",
          github: "https://github.com/AbdelazizSleem01",
          linkedin: "https://www.linkedin.com/in/abdelaziz-sleem-7ab4593b1/",
          facebook: "https://www.facebook.com/profile.php?id=100028557526450",
          bio: "Full Stack Developer with 4+ years of experience building 30+ production web applications — specializing in Arabic-first ERP systems, RBAC dashboards, documented APIs, and AI-powered web apps with Next.js, TypeScript, Node.js, and MongoDB.",
          services: [
            "Business Dashboards & ERP Systems (Admin panels, inventory/order workflows, RBAC, documented REST APIs, bilingual Arabic/English interfaces)",
            "Arabic-First Web Applications (Next.js & React products designed RTL-first with responsive UI, strong SEO, and shadcn/ui)",
            "AI Integrations for Real Workflows (OpenAI, Gemini, and DeepSeek assistants, document workflows, smart templates, and operational automation)",
          ],
          siteLinks: {
            home: "/",
            about: "/aboutMe",
            projects: "/projects-page",
            services: "/My-Service",
            blog: "/blog",
            contact: "/ContactMe",
          },
        },
        projects: projects.map((p) => ({
          title: p.title,
          description: p.description,
          category: p.category?.name || "General",
          liveLink: p.liveLink,
          githubLink: p.githubLink,
          videoLink: p.videoLink,
          imageUrl: p.imageUrl,
        })),
        skills: skills.map((s) => ({
          name: s.name,
          imageUrl: s.imageUrl,
        })),
        certificates: certificates.map((c) => ({
          title: c.title,
          imageUrl: c.imageUrl,
        })),
        experiences: experiences.map((e) => ({
          company: e.company,
          role: e.role,
          from: e.from,
          to: e.to,
          current: e.current,
          description: e.description,
        })),
        blog: posts.map((p) => ({
          title: p.title,
          excerpt: p.excerpt,
          tags: p.tags,
        })),
        categories: categories.map((c) => c.name),
        headers: headers.map((h) => ({
          title: h.title,
          subtitle: h.subtitle,
          description: h.description,
        })),
      };
    },
    {
      tags: [
        CACHE_TAGS.KNOWLEDGE_BASE,
        CACHE_TAGS.PROJECTS,
        CACHE_TAGS.SKILLS,
        CACHE_TAGS.CERTIFICATES,
        CACHE_TAGS.EXPERIENCES,
        CACHE_TAGS.POSTS,
        CACHE_TAGS.CATEGORIES,
        CACHE_TAGS.HEADERS,
      ],
      revalidate: 600,
    }
  );
}
