import connectDB from "./mongodb";
import Project from "../models/Project";
import "../models/Category";
import Skill from "../models/Skills";
import Feedback from "../models/Feedback";
import { CACHE_TAGS, cachedQuery } from "./cache";

export async function getHomepageData() {
  const [projects, skills, feedbacks] = await Promise.all([
    cachedQuery(
      ["homepage-projects"],
      async () => {
        try {
          await connectDB();
          return await Project.find({})
            .sort({ order: 1, createdAt: -1 })
            .limit(24)
            .populate("category", "name")
            .lean();
        } catch {
          return [];
        }
      },
      { tags: [CACHE_TAGS.PROJECTS], revalidate: 300 }
    ),
    cachedQuery(
      ["homepage-skills"],
      async () => {
        try {
          await connectDB();
          return await Skill.find({}).limit(100).lean();
        } catch {
          return [];
        }
      },
      { tags: [CACHE_TAGS.SKILLS], revalidate: 300 }
    ),
    cachedQuery(
      ["homepage-feedbacks"],
      async () => {
        try {
          await connectDB();
          return await Feedback.find({}).sort({ createdAt: -1 }).limit(20).lean();
        } catch {
          return [];
        }
      },
      { tags: [CACHE_TAGS.FEEDBACK], revalidate: 300 }
    ),
  ]);

  return { projects, skills, feedbacks };
}
