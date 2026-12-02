import { ToastContainer } from "react-toastify";
import "./globals.css";
import "../app/components/AdminStyle.css";
import { ClerkProvider } from '@clerk/nextjs';
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import VisitTracker from "./components/VisitTracker";
import { ThemeProvider } from "next-themes"; 
import { Suspense } from "react";
import 'react-toastify/dist/ReactToastify.css';
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next"
import AIChatWidget from "./components/AIChatWidget";

export const metadata = {
  title: {
    default: "Abdelaziz Sleem | Fullstack Developer | React, Next.js, Node.js Expert",
    template: "%s | Abdelaziz Sleem — Fullstack Developer",
  },
  description: "Abdelaziz Sleem is a Fullstack Developer specializing in Next.js, React, TypeScript, Node.js, and MongoDB. Explore 30+ projects, technical articles, and hire a freelance software engineer.",
  applicationName: "Abdelaziz Sleem Portfolio",
  metadataBase: new URL("https://abdelaziz-sleem.vercel.app"),
  alternates: {
    canonical: "/",
  },
  other: {
    "google-adsense-account": "ca-pub-1270698221637999",
  },
  keywords: [
    "Abdelaziz Sleem",
    "عبد العزيز سليم",
    "Fullstack Developer",
    "Freelance Developer",
    "Next.js Developer",
    "React Developer",
    "Node.js Developer",
    "MongoDB Developer",
    "TypeScript Developer",
    "Frontend Development",
    "Backend Development",
    "Fullstack Developer Egypt",
    "Web Performance Optimization",
  ],
  authors: [{
    name: "Abdelaziz Sleem",
    url: "https://abdelaziz-sleem.vercel.app/"
  }],
  creator: "Abdelaziz Sleem",
  publisher: "Abdelaziz Sleem",
  formatDetection: {
    email: true,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: [
      { url: '/favicon.ico' }
    ],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: "Abdelaziz Sleem | Fullstack Developer | React, Next.js, Node.js Expert",
    description: "Fullstack Developer specializing in Next.js, React, Node.js, and MongoDB. Explore projects, experience, and freelance services.",
    url: "https://abdelaziz-sleem.vercel.app/",
    siteName: "Abdelaziz Sleem Portfolio",
    images: [
      {
        url: "https://abdelaziz-sleem.vercel.app/imgs/my-img.jpg",
        width: 848,
        height: 1024,
        alt: "Abdelaziz Sleem - Fullstack Developer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdelaziz Sleem | Fullstack Developer | React, Next.js, Node.js Expert",
    description: "Fullstack Developer specializing in Next.js, React, Node.js, and MongoDB. Explore projects and freelance services.",
    creator: "@AbdelazizSleem",
    images: ["https://abdelaziz-sleem.vercel.app/imgs/my-img.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  const siteUrl = "https://abdelaziz-sleem.vercel.app";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Abdelaziz Sleem",
        alternateName: "عبد العزيز سليم",
        url: `${siteUrl}/`,
        image: `${siteUrl}/imgs/my-img.jpg`,
        jobTitle: "Fullstack Developer & Software Engineer",
        description:
          "Fullstack Developer with 3+ years of experience building 30+ production web applications using Next.js, React, TypeScript, Node.js, and MongoDB.",
        email: "mailto:abdelazizsleem957@gmail.com",
        telephone: "+201012105407",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Benha",
          addressRegion: "Qalyubia",
          addressCountry: "EG",
        },
        knowsAbout: [
          "Next.js",
          "React",
          "TypeScript",
          "JavaScript",
          "Node.js",
          "Express.js",
          "MongoDB",
          "Tailwind CSS",
          "REST APIs",
          "Web Performance Optimization",
          "Web Security",
        ],
        sameAs: [
          "https://github.com/AbdelazizSleem01",
          "https://www.linkedin.com/in/abdelaziz-sleem-600a1027a/",
          "https://mostaql.com/u/Zezosleen/portfolio",
          "https://www.facebook.com/profile.php?id=100028557526450",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Abdelaziz Sleem Portfolio",
        url: `${siteUrl}/`,
        description:
          "Official portfolio of Abdelaziz Sleem, Fullstack Developer specializing in React, Next.js, Node.js, and MongoDB.",
        publisher: { "@id": `${siteUrl}/#person` },
        inLanguage: "en-US",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        name: "Abdelaziz Sleem — Full-Stack Web Development Services",
        url: `${siteUrl}/My-Service`,
        provider: { "@id": `${siteUrl}/#person` },
        areaServed: "Worldwide",
        serviceType: [
          "Full-Stack Web Development",
          "Frontend Engineering (Next.js & React)",
          "Backend & API Architecture (Node.js & MongoDB)",
          "Performance & Security Optimization",
        ],
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark">
          <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
            <Suspense fallback={
              <div className="flex justify-center items-center h-screen w-screen bg-base-100 text-base-content">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <VisitTracker />
              <Navbar />
              <main id="main-content">{children}</main>
              <ToastContainer />
              <Analytics />
              <SpeedInsights />
              <Footer />
              <AIChatWidget />
            </Suspense>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
