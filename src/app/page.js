import dynamic from "next/dynamic";
import HomePage from "./components/HomePage";
import FeaturedWork from "./components/FeaturedWork";

const AboutMeComponent = dynamic(() => import("./components/AboutMeComponent"));
const BrandVideoShowcase = dynamic(() => import("./components/BrandVideoShowcase"));
const HomePageExperience = dynamic(() => import("./components/Experience/HomePageExperience"));
const HomePageCertificates = dynamic(() => import("./components/Certificates/HomePageCertificate"));

export default function Home() {
  return (
    <div>
      <HomePage />
      <BrandVideoShowcase />
      <AboutMeComponent />
      <HomePageExperience />
      <FeaturedWork />
      <HomePageCertificates />
    </div>
  );
}
