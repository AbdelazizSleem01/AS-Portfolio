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
    template: "Abdelaziz Sleem | %s | Fullstack Developer",
  },
  description: "Abdelaziz Sleem: Fullstack Developer specializing in React, Next.js, and Node.js. Discover my portfolio and hire a freelance developer today!",
  applicationName: "Abdelaziz Sleem Portfolio",
  metadataBase: new URL("https://as-portfolio-ten.vercel.app/"),
  alternates: {
    canonical: "https://as-portfolio-ten.vercel.app/",
  },
  other: {
    "google-adsense-account": "ca-pub-1270698221637999",
  },
  keywords: [
    "Fullstack Developer",
    "Freelance Developer",
    "Frontend Development",
    "React Developer",
    "Next.js Developer",
    "Node.js Developer",
    "MongoDB Developer",
    "JavaScript Developer",
    "Tailwind CSS",
    "Web Development",
    "Freelance Developer Egypt",
    "Responsive Web Design",
  ],
  authors: [{
    name: "Abdelaziz Sleem",
    url: "https://as-portfolio-ten.vercel.app/"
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
    description: "Passionate Fullstack Developer specializing in React, Next.js, Node.js, and MongoDB. Hire a freelance developer for your next project!",
    url: "https://as-portfolio-ten.vercel.app/",
    siteName: "Abdelaziz Sleem Portfolio",
    images: [
      {
        url: "https://as-portfolio-ten.vercel.app/imgs/my-img.jpg",
        width: 1200,
        height: 630,
        alt: "Abdelaziz Sleem - Fullstack Developer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdelaziz Sleem | Fullstack Developer | React, Next.js, Node.js Expert",
    description: "Passionate Fullstack Developer specializing in React, Next.js, Node.js, and MongoDB. Hire a freelance developer for your next project!",
    creator: "@AbdelazizSleem",
    images: ["https://as-portfolio-ten.vercel.app/imgs/my-img.jpg"],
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
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Abdelaziz Sleem",
    url: "https://as-portfolio-ten.vercel.app/",
    jobTitle: "Fullstack Developer",
    description:
      "Passionate Fullstack Developer specializing in React, Next.js, Node.js, and MongoDB. Freelance Developer creating responsive, user-friendly websites.",
    skills: [
      "React",
      "Next.js",
      "Node.js",
      "MongoDB",
      "JavaScript",
      "Tailwind CSS",
      "Web Development",
    ],
    sameAs: [
      "https://github.com/AbdelazizSleem01",
      "https://www.linkedin.com/in/abdelaziz-sleem-600a1027a/",
    ],
    image: "https://as-portfolio-ten.vercel.app/imgs/my-img.jpg",
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Abdelaziz Sleem Portfolio",
    url: "https://as-portfolio-ten.vercel.app/",
    description:
      "Portfolio of Abdelaziz Sleem, a Fullstack Developer specializing in React, Next.js, Node.js, and MongoDB.",
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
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
