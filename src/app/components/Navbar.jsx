"use client";
import { Menu, PlayCircle, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import { useCurrentTheme } from "@/utils/useCurrentTheme";
import {
  FiBook,
  FiBriefcase,
  FiFolder,
  FiMail,
  FiShield,
} from "react-icons/fi";

const PromoVideoModal = dynamic(() => import("./PromoVideoModal"), {
  ssr: false,
});

function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");
  const [mounted, setMounted] = useState(false);
  const theme = useCurrentTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAdminRoute = (path) => {
    const adminPrefixes = [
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
      "/blog/create-post-open",
      "/blog/admin-posts",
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
    ];
    return adminPrefixes.some(
      (prefix) => path === prefix || path.startsWith(prefix + "/")
    );
  };

  if (!mounted || isAdminRoute(pathname)) {
    return null;
  }

  const linkVariants = {
    hover: { transition: { duration: 0.8 } },
    tap: { scale: 0.95 },
  };

  const underlineVariants = {
    hidden: { scaleX: 0 },
    hover: { scaleX: 1 },
  };

  const navLinks = [
    // {
    //   href: "/about-page",
    //   icon: <FiUser className="w-4 h-4" />,
    //   text: "About Me",
    //   title: "About Abdelaziz Sleem",
    // },
    {
      href: "/projects-page",
      icon: <FiFolder className="w-4 h-4" />,
      text: "Projects",
      title: "View Abdelaziz Sleem's Projects",
    },
    {
      href: "/#experience",
      icon: <FiBriefcase className="w-4 h-4" />,
      text: "Experience",
      title: "View Abdelaziz Sleem's Work Experience",
    },
    {
      href: "/ContactMe",
      icon: <FiMail className="w-4 h-4" />,
      text: "Contact",
      title: "Contact Abdelaziz Sleem",
    },
    {
      href: "/privacy-policy",
      icon: <FiShield className="w-4 h-4" />,
      text: "Privacy Policy",
      title: "Privacy Policy of Abdelaziz Sleem",
    },
    {
      href: "/blog",
      icon: <FiBook className="w-4 h-4" />,
      text: "Blog",
      title: "Read Abdelaziz Sleem's Blog",
    },
    {
      href: "/My-Service",
      icon: <FiBriefcase className="w-4 h-4" />,
      text: "My Service",
      title: "View Abdelaziz Sleem's Services",
    },
  ];

  return (
    <>
    <nav className="fixed top-0 left-0 w-full z-50 bg-base-100 shadow-lg px-4 sm:px-6 py-3 flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <Link
          href="/"
          title="Abdelaziz Sleem Logo"
          className="flex items-center gap-2 text-lg sm:text-xl font-semibold text-primary group"
        >
          <Image
            src={theme === "dark" ? "/new-logo.png" : "/red-logo.png"}
            alt="Abdelaziz Sleem Logo"
            width={64}
            height={42}
            sizes="(max-width: 640px) 40px, 64px"
            quality={65}
            priority
            className="w-10 h-10 sm:w-16 sm:h-16 object-contain filter drop-shadow transition-transform duration-300 group-hover:scale-110"
          />
          <span className="hidden sm:inline whitespace-nowrap">Abdelaziz Sleem</span>
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <motion.button
        className="lg:hidden text-primary"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <span className="sr-only">
          {isOpen ? "Close navigation menu" : "Open navigation menu"}
        </span>
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </motion.button>

      {/* Desktop Navigation Links (Centered) */}
      <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 xl:gap-2">
        {navLinks.map((link) => (
          <motion.div
            key={link.href}
            className="relative group"
            onHoverStart={() => setActiveLink(link.href)}
            onHoverEnd={() => setActiveLink("")}
          >
            <Link
              href={link.href}
              title={link.title}
              className={`
                flex items-center gap-1.5 px-2 xl:px-3 py-2
                text-sm xl:text-base font-medium text-primary 
                hover:bg-primary/10 rounded-md transition-colors whitespace-nowrap
              `}
            >
              {link.icon}
              <span className="relative">
                {link.text}
                <motion.span
                  variants={underlineVariants}
                  initial="hidden"
                  whileHover="hover"
                  className="absolute -bottom-1 left-0 w-full h-[2px] bg-primary origin-left"
                />
              </span>
            </Link>
          </motion.div>
        ))}

        {/* Promo Video Button */}
        <motion.div className="relative group">
          <button
            type="button"
            onClick={() => setIsPromoOpen(true)}
            title="Watch Platform Promo Video"
            className="flex items-center gap-1.5 px-2 xl:px-3 py-2 text-sm xl:text-base font-medium text-primary hover:bg-primary/10 rounded-md transition-colors whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4" aria-hidden="true" />
            <span className="relative">
              Promo
              <motion.span
                variants={underlineVariants}
                initial="hidden"
                whileHover="hover"
                className="absolute -bottom-1 left-0 w-full h-[2px] bg-primary origin-left"
              />
            </span>
          </button>
        </motion.div>
      </div>

      {/* Right side: ThemeToggle */}
      <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
        <ThemeToggle />
      </div>

      {/* Mobile Navigation */}
      <motion.div
        className="lg:hidden absolute top-full left-0 w-full bg-base-100 overflow-hidden shadow-lg"
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        variants={{
          open: { opacity: 1, maxHeight: "1000px" },
          closed: { opacity: 0, maxHeight: 0 },
        }}
      >
        <div className="p-5 space-y-4">
          {navLinks.map((link, index) => (
            <motion.div
              key={link.href}
              variants={{
                open: { y: 0, opacity: 1, transition: { delay: index * 0.08, duration: 0.4 } },
                closed: { y: 20, opacity: 0 },
              }}
            >
              <Link
                href={link.href}
                className="block px-5 py-3 text-base sm:text-lg font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors border-b border-primary/30 last:border-none"
                onClick={() => setIsOpen(false)}
              >
                {link.text}
              </Link>
            </motion.div>
          ))}

          <motion.div
            variants={{
              open: { y: 0, opacity: 1, transition: { delay: navLinks.length * 0.08, duration: 0.4 } },
              closed: { y: 20, opacity: 0 },
            }}
          >
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsPromoOpen(true);
              }}
              className="w-full text-left flex items-center gap-2 px-5 py-3 text-base sm:text-lg font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors border-b border-primary/30"
            >
              <PlayCircle className="w-5 h-5" aria-hidden="true" />
              <span>Promo</span>
            </button>
          </motion.div>

          <motion.div
            variants={{
              open: { opacity: 1, transition: { delay: 0.5 } },
              closed: { opacity: 0 },
            }}
            className="flex justify-center pt-5"
          >
            <ThemeToggle />
          </motion.div>
        </div>
      </motion.div>
    </nav>

    {/* Mobile Floating Promo Button (Bottom-Left, circular matching AIChatWidget) */}
    <button
      type="button"
      onClick={() => setIsPromoOpen(true)}
      aria-label="Watch Promo Video"
      title="Watch Promo Video"
      className="lg:hidden fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 group cursor-pointer"
    >
      <span className="absolute inset-0 bg-primary/20 dark:bg-primary/30 rounded-full blur-xl group-hover:bg-primary/40 transition-all duration-300 scale-125 pointer-events-none" />
      <span className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-base-100/90 dark:bg-base-200/90 backdrop-blur-md shadow-2xl flex items-center justify-center border border-primary/25 group-hover:border-primary/60 group-hover:scale-110 active:scale-95 transition-all duration-300">
        <PlayCircle className="w-6 h-6 sm:w-7 sm:h-7 text-primary" aria-hidden="true" />
      </span>
    </button>

    {/* Lazy-loaded Promo Video Modal (0 KB loaded until opened) */}
    {isPromoOpen && (
      <PromoVideoModal
        isOpen={isPromoOpen}
        onClose={() => setIsPromoOpen(false)}
      />
    )}
    </>
  );
}

export default Navbar;