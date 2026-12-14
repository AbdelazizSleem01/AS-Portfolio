"use client";
import React, { useEffect } from "react";
import Image from "next/image";
import { motion, useAnimation, useInView } from "framer-motion";
import Link from "next/link";
import {
  FiCode,
  FiServer,
  FiLayout,
  FiDatabase,
  FiUser,
  FiAward,
  FiMail,
  FiGlobe,
  FiHeart,
  FiPlay,
} from "react-icons/fi";
import {
  RiNextjsFill,
  RiReactjsFill,
  RiNodejsFill
} from "react-icons/ri";
import {
  SiTailwindcss,
  SiMongodb,
  SiTypescript,
  SiJavascript
} from "react-icons/si";

const AboutMeComponent = () => {
  const controls = useAnimation();
  const ref = React.useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
  }, [controls, inView]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 10 }
    },
  };

  const skillIconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: { type: "spring", stiffness: 250, damping: 12 }
    },
  };

  const skills = [
    { icon: RiNextjsFill, name: "Next.js", color: "from-gray-800 to-gray-600" },
    { icon: RiReactjsFill, name: "React", color: "from-cyan-500 to-blue-500" },
    { icon: RiNodejsFill, name: "Node.js", color: "from-green-600 to-emerald-500" },
    { icon: SiTailwindcss, name: "Tailwind", color: "from-sky-500 to-blue-400" },
    { icon: SiMongodb, name: "MongoDB", color: "from-green-700 to-green-500" },
    { icon: SiTypescript, name: "TypeScript", color: "from-blue-600 to-blue-400" },
  ];

  const stats = [
    { number: "4+", label: "Years Experience", icon: FiAward },
    { number: "30+", label: "Production Web Applications", icon: FiGlobe },
    { number: "6", label: "Healthcare Brands Unified", icon: FiHeart }
  ];

  return (
    <div id="about" className="w-full min-h-screen flex items-center justify-center py-20 bg-base-100 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-80 h-80 bg-primary/5 rounded-full -top-40 -left-40"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-secondary/5 rounded-full -bottom-40 -right-40"
          animate={{ scale: [1.3, 1, 1.3], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          ref={ref}
          className="flex flex-col items-center"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
        >
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.div
              className="inline-flex items-center gap-4 mb-6"
              whileHover={{ scale: 1.02 }}
            >
              <div className="p-3 bg-gradient-to-r from-primary to-secondary rounded-2xl">
                <FiUser className="text-3xl text-base-100" />
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                About Me
              </h2>
            </motion.div>
            <p className="text-xl text-base-content/70 max-w-2xl mx-auto mb-6">
              Arabic-first ERP systems, dashboards, and AI-powered web apps
            </p>
            <div className="w-32 h-1.5 bg-gradient-to-r from-primary to-secondary mx-auto rounded-full" />
          </motion.div>

          <div className="w-full max-w-7xl mx-auto">
            <motion.div className="space-y-8" variants={containerVariants}>
              <motion.div
                className="bg-base-200 rounded-3xl p-4 sm:p-8 pb-8 sm:pb-12 shadow-2xl border border-base-300"
                variants={itemVariants}
              >
                <div className="flex flex-col lg:flex-row items-center gap-8 mb-6">
                  <motion.div
                    className="relative flex-shrink-0"
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Image
                      className="w-40 h-40 sm:w-52 sm:h-52 lg:w-64 lg:h-64 object-cover rounded-full shadow-xl border-4 border-primary/20 transition-transform duration-300 hover:scale-105"
                      src="/imgs/my-img.jpg"
                      alt="Abdelaziz Sleem"
                      width={256}
                      height={256}
                      sizes="(max-width: 640px) 160px, (max-width: 1024px) 208px, 256px"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      {skills.map((skill, index) => (
                        <motion.div
                          key={skill.name}
                          className="absolute bg-base-100 p-1 rounded-xl shadow-lg border border-base-300"
                          style={{
                            top: `${(45 + 50 * Math.sin((index * Math.PI) / 3)).toFixed(3)}%`,
                            left: `${(45 + 50 * Math.cos((index * Math.PI) / 3)).toFixed(3)}%`,
                            transform: "translate(-50%, -50%)",
                          }}
                          variants={skillIconVariants}
                          whileHover={{ scale: 1.4, rotate: 360 }}
                          animate={{ y: [0, -10, 0], rotate: [0, 3, 0] }}
                          transition={{
                            duration: 4,
                            repeat: Infinity,
                            delay: index * 0.2,
                          }}
                        >
                          <div className={`p-1.5 sm:p-2 rounded-lg bg-gradient-to-br ${skill.color}`}>
                            <skill.icon className="text-xs sm:text-sm text-base-100" aria-hidden="true" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  <div className="flex-1 text-center lg:text-left space-y-4 w-full">
                    <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
                      <div className="p-2 bg-gradient-to-r from-primary to-secondary rounded-lg">
                        <FiAward className="text-xl text-base-100" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-base-content">Full Stack Developer</h3>
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-base-content/80">
                      I'm <span className="font-bold text-primary">Abdelaziz Sleem</span>, a{" "}
                      <span className="font-bold text-primary">Full Stack Developer</span> specializing in Next.js, React, TypeScript, Node.js, and MongoDB.
                      I build production business systems — medical platforms, ERP dashboards, e-learning products, and e-commerce workflows — with Arabic-first/RTL experiences, role-based access, documented REST APIs, and strong performance.
                    </p>

                    <div className="grid gap-3 mt-5">
                      <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 bg-base-100 rounded-2xl border border-base-300/60 shadow-sm transition-all hover:border-primary/30">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0 mt-0.5 sm:mt-0 flex items-center justify-center">
                          <FiCode className="text-xl sm:text-2xl" />
                        </div>
                        <div className="flex-1 text-sm sm:text-base text-left">
                          <span className="font-bold text-base-content block sm:inline sm:mr-2">Frontend:</span>
                          <span className="text-base-content/75">Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, RTL/LTR</span>
                        </div>
                      </div>
                      <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 bg-base-100 rounded-2xl border border-base-300/60 shadow-sm transition-all hover:border-primary/30">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0 mt-0.5 sm:mt-0 flex items-center justify-center">
                          <FiServer className="text-xl sm:text-2xl" />
                        </div>
                        <div className="flex-1 text-sm sm:text-base text-left">
                          <span className="font-bold text-base-content block sm:inline sm:mr-2">Backend:</span>
                          <span className="text-base-content/75">Node.js, Express, REST APIs, Swagger/OpenAPI, JWT, RBAC, Stripe</span>
                        </div>
                      </div>
                      <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 bg-base-100 rounded-2xl border border-base-300/60 shadow-sm transition-all hover:border-primary/30">
                        <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0 mt-0.5 sm:mt-0 flex items-center justify-center">
                          <FiLayout className="text-xl sm:text-2xl" />
                        </div>
                        <div className="flex-1 text-sm sm:text-base text-left">
                          <span className="font-bold text-base-content block sm:inline sm:mr-2">Data & Tools:</span>
                          <span className="text-base-content/75">MongoDB, PostgreSQL, Prisma, Supabase, Git, Postman</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-6">
                  {stats.map((stat, index) => {
                    const IconComponent = stat.icon;
                    return (
                      <motion.div
                        key={stat.label}
                        variants={itemVariants}
                        whileHover={{ scale: 1.05, y: -2 }}
                        className="bg-base-100 rounded-2xl p-2.5 sm:p-4 text-center border border-base-300/80 min-w-0 flex flex-col items-center justify-between shadow-sm"
                      >
                        <div className="flex justify-center mb-1 sm:mb-2">
                          <div className="p-2 sm:p-2.5 bg-primary/10 rounded-xl text-primary flex items-center justify-center">
                            <IconComponent className="text-lg sm:text-xl" />
                          </div>
                        </div>
                        <div className="text-lg sm:text-2xl font-extrabold text-primary mb-0.5 sm:mb-1 leading-tight">
                          {stat.number}
                        </div>
                        <div className="text-[11px] sm:text-xs text-base-content/80 font-semibold leading-tight text-center break-words w-full px-0.5">
                          {stat.label}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div
                className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl p-5 sm:p-6 border border-primary/20"
                variants={itemVariants}
              >
                <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <FiUser className="text-primary text-xl" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-base-content">How I Work</h3>
                </div>
                <p className="text-sm sm:text-base text-base-content/80 leading-relaxed">
                  I care about shipping <span className="font-bold text-primary">maintainable software that solves a real operational problem</span>, not just adding features.
                  Recent work includes MAHER, an AI-powered clinical assistant, and a multi-brand healthcare portal with a custom CMS, granular permissions, and documented APIs.
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/ContactMe" title="Contact Me">
                  <motion.button
                    className="group relative bg-gradient-to-r from-primary to-secondary text-base-100 font-semibold text-base sm:text-lg px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl shadow-lg overflow-hidden"
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 20px 40px rgba(163, 29, 29, 0.4)"
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="relative z-10 flex items-center gap-3">
                      <FiMail className="text-xl" />
                      <span>Let's Work Together</span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-secondary to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </motion.button>
                </Link>

                <a href="#brand-video" title="Watch AS Brand Intro" className="hidden md:inline-block">
                  <motion.button
                    className="group relative bg-base-200 border border-primary/30 text-base-content font-semibold text-base sm:text-lg px-7 py-4 rounded-2xl shadow-lg overflow-hidden flex items-center gap-3 hover:border-primary"
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 10px 30px rgba(6, 182, 212, 0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FiPlay className="text-xl text-primary animate-pulse" />
                    <span>Watch Brand Intro Video</span>
                  </motion.button>
                </a>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutMeComponent;