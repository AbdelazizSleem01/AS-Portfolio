import connectDB from "../../../../lib/mongodb";
import Skill from "../../../../models/Skills";
import Subscription from "../../../../models/Subscription";
import Project from "../../../../models/Project";
import Certificate from "../../../../models/Certificate";
import Feedback from "../../../../models/Feedback";
import Post from "../../../../models/Post";
import Contact from "../../../../models/Contact";
import ChatMessage from "../../../../models/ChatMessage";
import Experience from "../../../../models/Experience";
import { requireAdmin } from "../../../../lib/security";
import { PRIVATE_NO_STORE_HEADERS } from "../../../../lib/cache";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await connectDB();

    // Get counts for all collections
    const [
      skillsCount,
      subscriptionsCount,
      projectsCount,
      certificatesCount,
      feedbacksCount,
      postCount,
      contactCount,
      pendingQuestionsCount,
      experiencesCount,
    ] = await Promise.all([
      Skill.countDocuments(),
      Subscription.countDocuments(),
      Project.countDocuments(),
      Certificate.countDocuments(),
      Feedback.countDocuments(),
      Post.countDocuments(),
      Contact.countDocuments(),
      ChatMessage.countDocuments({ isQuestion: true, status: 'pending' }),
      Experience.countDocuments(),
    ]);

    // Helper function to group data by 5-day intervals
    const getGrowthData = async (Model) => {
      return Model.aggregate([
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: {
                  $subtract: [
                    "$createdAt",
                    {
                      $mod: [
                        { $toLong: "$createdAt" },
                        5 * 24 * 60 * 60 * 1000, // 5 days in milliseconds
                      ],
                    },
                  ],
                },
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    };

    const [
      skillsDistribution,
      subscriptionGrowth,
      feedbackGrowth,
      projectGrowth,
      certificatesGrowth,
      postGrowth,
      contactGrowth,
      experienceGrowth,
    ] = await Promise.all([
      getGrowthData(Skill),
      getGrowthData(Subscription),
      getGrowthData(Feedback),
      getGrowthData(Project),
      getGrowthData(Certificate),
      getGrowthData(Post),
      getGrowthData(Contact),
      getGrowthData(Experience),
    ]);

    return new Response(
      JSON.stringify({
        counts: {
          skills: skillsCount,
          subscriptions: subscriptionsCount,
          projects: projectsCount,
          certificates: certificatesCount,
          feedbacks: feedbacksCount,
          posts: postCount,
          contacts: contactCount,
          pendingQuestions: pendingQuestionsCount,
          experiences: experiencesCount,
        },
        growthData: {
          skillsDistribution,
          subscriptionGrowth,
          feedbackGrowth,
          projectGrowth,
          certificatesGrowth,
          postGrowth,
          contactGrowth,
          experienceGrowth,
        },
      }),
      {
        headers: { "Content-Type": "application/json", ...PRIVATE_NO_STORE_HEADERS },
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to fetch stats" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
