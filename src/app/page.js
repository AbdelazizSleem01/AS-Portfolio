import dynamic from "next/dynamic";
import HomePage from "./components/HomePage";

const AboutMeComponent = dynamic(() => import("./components/AboutMeComponent"));
const BrandVideoShowcase = dynamic(() => import("./components/BrandVideoShowcase"));
const HomePageExperience = dynamic(() => import("./components/Experience/HomePageExperience"));
const HomePageProjects = dynamic(() => import("./components/Projects/HomePageProjects"));
const HomePageSkills = dynamic(() => import("./components/Skills/HomePageSkills"));
const HomePageCertificates = dynamic(() => import("./components/Certificates/HomePageCertificate"));
const FeedbackSection = dynamic(() => import("./components/Feedback/FeedbackSection"));

export default function Home() {
  return (
    <div>
      <HomePage />
      <BrandVideoShowcase />
      <AboutMeComponent />
      <HomePageExperience />
      <HomePageProjects />
      <HomePageSkills />
      <HomePageCertificates />
      <FeedbackSection />
    </div>
  );
}
