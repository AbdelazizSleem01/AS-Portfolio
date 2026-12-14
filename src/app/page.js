import dynamic from "next/dynamic";
import HomePage from "./components/HomePage";
import { getHomepageData } from "../../lib/homepageData";

export const revalidate = 300;

const AboutMeComponent = dynamic(() => import("./components/AboutMeComponent"));
const BrandVideoShowcase = dynamic(() => import("./components/BrandVideoShowcase"));
const HomePageExperience = dynamic(() => import("./components/Experience/HomePageExperience"));
const HomePageProjects = dynamic(() => import("./components/Projects/HomePageProjects"));
const HomePageSkills = dynamic(() => import("./components/Skills/HomePageSkills"));
const HomePageCertificates = dynamic(() => import("./components/Certificates/HomePageCertificate"));
const FeedbackSection = dynamic(() => import("./components/Feedback/FeedbackSection"));

export default async function Home() {
  const { projects, skills, feedbacks } = await getHomepageData();

  return (
    <div>
      <HomePage />
      <BrandVideoShowcase />
      <AboutMeComponent />
      <HomePageExperience />
      <HomePageProjects initialProjects={projects} />
      <HomePageSkills initialSkills={skills} />
      <HomePageCertificates />
      <FeedbackSection initialFeedbacks={feedbacks} />
    </div>
  );
}
