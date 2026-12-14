'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const services = [
  {
    icon: '🏥',
    title: 'Business Dashboards & ERP Systems',
    arabic: 'أنظمة ERP ولوحات تحكم',
    description:
      'Admin panels and operational systems for clinics and businesses: appointments, inventory, orders, invoices, reports, and bilingual Arabic/English interfaces.',
    points: [
      'RBAC, roles, and audit-friendly workflows',
      'Documented REST APIs with Swagger/OpenAPI',
      'MongoDB, PostgreSQL, Prisma, and Supabase',
      'Phased delivery: start with the highest-value workflow',
    ],
  },
  {
    icon: '🌍',
    title: 'Arabic-First Web Applications',
    arabic: 'تطبيقات ويب عربية أولًا',
    description:
      'Next.js and React products designed RTL-first for Arabic-speaking users, with responsive UI, strong SEO, fast loading, and clean component systems.',
    points: [
      'Next.js App Router, React, and TypeScript',
      'Tailwind CSS and shadcn/ui component systems',
      'Arabic search, RTL/LTR layouts, and accessibility',
      'Core Web Vitals and performance optimization',
    ],
  },
  {
    icon: '🤖',
    title: 'AI Integrations for Real Workflows',
    arabic: 'دمج الذكاء الاصطناعي في العمل اليومي',
    description:
      'OpenAI, Gemini, and DeepSeek integrations that support real operations: assistants, smart templates, document workflows, scoring, and automation.',
    points: [
      'Arabic/English AI assistants',
      'Access control tied to user roles',
      'Human review where accuracy matters',
      'Integration into existing dashboards and APIs',
    ],
  },
];

export default function ServicesPage() {
  useEffect(() => {
    document.title = 'Services | Abdelaziz Sleem — Full Stack Developer';
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        'Arabic-first ERP systems, dashboards, clinic platforms, and AI-powered web applications with Next.js, TypeScript, and Node.js.'
      );
    document
      .querySelector('meta[name="keywords"]')
      ?.setAttribute(
        'content',
        'ERP dashboards, clinic management system, Arabic RTL web apps, Next.js developer, AI integration, Node.js, TypeScript'
      );
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
  };

  return (
    <div className="min-h-screen bg-base-100 px-4 py-20 sm:px-8 lg:px-16 mt-8">
      <motion.div
        className="mb-16 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 className="mb-4 text-5xl font-bold text-primary" variants={itemVariants}>
          My Services
        </motion.h1>
        <motion.p className="mx-auto max-w-3xl text-lg leading-relaxed text-neutral" variants={itemVariants}>
          I&apos;m Abdelaziz Sleem, a Full Stack Developer building Arabic-first
          ERP systems, dashboards, clinic platforms, and AI-powered web apps
          with Next.js, TypeScript, and Node.js.
        </motion.p>
        <motion.p
          dir="rtl"
          lang="ar"
          className="mx-auto mt-4 max-w-3xl text-lg leading-loose text-neutral"
          variants={itemVariants}
        >
          أبني أنظمة ERP ولوحات تحكم ومنصات عيادات وتطبيقات ويب مدعومة
          بالذكاء الاصطناعي، بواجهات عربية RTL احترافية.
        </motion.p>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 gap-8 md:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {services.map((service) => (
          <motion.article
            key={service.title}
            className="rounded-2xl border border-base-300 bg-base-100 p-8 shadow-lg transition-all hover:border-primary"
            variants={itemVariants}
            whileHover={{ scale: 1.03, boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.2)' }}
          >
            <div className="mb-4 text-4xl" aria-hidden="true">
              {service.icon}
            </div>
            <h2 className="mb-2 text-2xl font-bold text-primary">{service.title}</h2>
            <p dir="rtl" lang="ar" className="mb-4 text-right font-semibold text-neutral">
              {service.arabic}
            </p>
            <p className="mb-5 leading-relaxed text-neutral">{service.description}</p>
            <ul className="list-inside list-disc space-y-2 text-neutral">
              {service.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </motion.article>
        ))}
      </motion.div>

      <motion.div
        className="mx-auto mt-14 max-w-3xl rounded-3xl border border-primary/20 bg-primary/5 p-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-base-content">
          Start with one workflow, then expand
        </h2>
        <p className="mt-3 leading-relaxed text-neutral">
          Most projects work best in phases: a focused first release, real user
          feedback, then the next module. Tell me the workflow that costs your
          team the most time today.
        </p>
        <Link
          href="/ContactMe"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-7 py-3.5 font-semibold text-white transition hover:opacity-90"
        >
          Start a Project
        </Link>
      </motion.div>
    </div>
  );
}
