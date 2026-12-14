import "./globals.css";
import ConditionalClerkProvider from "./components/ConditionalClerkProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import VisitTracker from "./components/VisitTracker";
import { ThemeProvider } from "next-themes"; 
import { Suspense } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next"
import ClientOverlays from "./components/ClientOverlays";

export const metadata = {
  title: {
    default: "Abdelaziz Sleem | Full Stack Developer — Next.js, TypeScript, Node.js",
    template: "%s | Abdelaziz Sleem — Full Stack Developer",
  },
  description: "Full Stack Developer building Arabic-first ERP systems, dashboards, and AI-powered web apps with Next.js, TypeScript, and Node.js. 4+ years, 30+ production web applications.",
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
    "Full Stack Developer",
    "Arabic-first ERP",
    "Freelance Developer",
    "Next.js Developer",
    "React Developer",
    "Node.js Developer",
    "MongoDB Developer",
    "TypeScript Developer",
    "Frontend Development",
    "Backend Development",
    "Full Stack Developer Egypt",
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
    title: "Abdelaziz Sleem — Arabic-first ERP, dashboards & AI web apps",
    description: "Next.js, React, TypeScript, and Node.js developer for bilingual business systems, RBAC dashboards, documented APIs, and AI integrations.",
    url: "https://abdelaziz-sleem.vercel.app/",
    siteName: "Abdelaziz Sleem",
    images: [
      {
        url: "https://abdelaziz-sleem.vercel.app/imgs/my-img.jpg",
        width: 848,
        height: 1024,
        alt: "Abdelaziz Sleem - Full Stack Developer",
      },
    ],
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdelaziz Sleem — Arabic-first ERP, dashboards & AI web apps",
    description: "Full Stack Developer building Arabic-first ERP systems, dashboards, and AI-powered web apps with Next.js, TypeScript, and Node.js.",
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
        jobTitle: "Full Stack Developer & Software Engineer",
        description:
          "Full Stack Developer with 4+ years of experience building 30+ production web applications, Arabic-first ERP systems, RBAC dashboards, and AI-powered web apps using Next.js, React, TypeScript, Node.js, and MongoDB.",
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
          "https://www.linkedin.com/in/abdelaziz-sleem-7ab4593b1/",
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
          <ConditionalClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
            <Suspense fallback={
              <div className="flex justify-center items-center h-screen w-screen bg-base-100 text-base-content">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <VisitTracker />
              <Navbar />
              <main id="main-content">{children}</main>
              <ClientOverlays />
              <Analytics />
              <SpeedInsights />
              <Footer />
            </Suspense>
          </ConditionalClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
