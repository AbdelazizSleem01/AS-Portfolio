'use client';
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';


export default function ServicesPage() {


    useEffect(() => {
        document.title = `My Service | ${process.env.NEXT_PUBLIC_META_TITLE}`;
        document
            .querySelector('meta[name="description"]')
            ?.setAttribute(
                'content',
                `Discover my services at ${process.env.NEXT_PUBLIC_META_TITLE}`
            );
        // kaywords
        document.querySelector('meta[name="keywords"]')
            ?.setAttribute(
                'content',
                'web development, software development, graphic design, digital marketing, business development'
            );
    }, []);



    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2, delayChildren: 0.3 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
    };

    const hoverVariants = {
        hover: { scale: 1.05, boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.2)' }
    };

    return (
        <div className="min-h-screen bg-base-100 py-20 px-4 sm:px-8 lg:px-16 mt-8">
            {/* Header Section */}
            <motion.div
                className="text-center mb-16"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.h1
                    className="text-5xl font-bold text-primary mb-4"
                    variants={itemVariants}
                >
                    My Services
                </motion.h1>
                <motion.p
                    className="text-lg text-neutral max-w-2xl mx-auto"
                    variants={itemVariants}
                >
                    Full Stack Developer building Arabic-first ERP systems, RBAC dashboards, and AI-powered web applications with Next.js, TypeScript, and Node.js.
                </motion.p>
            </motion.div>

            {/* Services Grid */}
            <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Service Card 1: Business Dashboards & ERP Systems */}
                <motion.div
                    className="bg-base-100 p-8 rounded-lg shadow-lg border border-base-300 hover:border-primary transition-all"
                    variants={itemVariants}
                    whileHover="hover"
                >
                    <motion.p
                        className="text-4xl text-primary mb-4 hover:cursor-pointer"
                        whileHover={{ translateX: 10, transition: { duration: 0.5 } }}
                    >
                        🛠️
                    </motion.p>
                    <h2 className="text-2xl font-bold text-primary mb-4">Business Dashboards &amp; ERP Systems</h2>
                    <p className="text-neutral mb-4">
                        Admin panels, inventory and order workflows, RBAC, reports, documented REST APIs, and bilingual Arabic/English interfaces.
                    </p>
                    <ul className="list-disc list-inside text-neutral space-y-1">
                        <li>Role-Based Access Control (RBAC)</li>
                        <li>Documented REST APIs (OpenAPI)</li>
                        <li>Bilingual Arabic / English Workflows</li>
                    </ul>
                </motion.div>

                {/* Service Card 2: Arabic-First Web Applications */}
                <motion.div
                    className="bg-base-100 p-8 rounded-lg shadow-lg border border-base-300 hover:border-primary transition-all"
                    variants={itemVariants}
                    whileHover="hover"
                >
                    <motion.div
                        className="text-4xl text-primary mb-4 hover:cursor-pointer"
                        whileHover={{ translateX: 10, transition: { duration: 0.5 } }}
                    >
                        💻
                    </motion.div>
                    <h2 className="text-2xl font-bold text-primary mb-4">Arabic-First Web Applications</h2>
                    <p className="text-neutral mb-4">
                        <strong>Next.js</strong> and <strong>React</strong> products designed RTL-first, with responsive UI, strong SEO, fast loading, and clean component systems.
                    </p>
                    <ul className="list-disc list-inside text-neutral space-y-1">
                        <li>RTL-First Responsive UI (Tailwind &amp; shadcn/ui)</li>
                        <li>SSR / SSG &amp; Core Web Vitals</li>
                        <li>E-commerce, PWA &amp; Electron Packaging</li>
                    </ul>
                </motion.div>

                {/* Service Card 3: AI Integrations for Real Workflows */}
                <motion.div
                    className="bg-base-100 p-8 rounded-lg shadow-lg border border-base-300 hover:border-primary transition-all"
                    variants={itemVariants}
                    whileHover="hover"
                >
                    <motion.div
                        className="text-4xl text-primary mb-4 hover:cursor-pointer"
                        whileHover={{ translateX: 10, transition: { duration: 0.5 } }}
                    >
                        🤖
                    </motion.div>
                    <h2 className="text-2xl font-bold text-primary mb-4">AI Integrations for Real Workflows</h2>
                    <p className="text-neutral mb-4">
                        OpenAI, Gemini, and DeepSeek integrations for assistants, document workflows, smart templates, scoring, and operational automation.
                    </p>
                    <ul className="list-disc list-inside text-neutral space-y-1">
                        <li>Domain-Specific AI Assistants</li>
                        <li>Document &amp; Template Automation</li>
                        <li>Access Control &amp; Audit-Friendly Design</li>
                    </ul>
                </motion.div>
            </motion.div>
        </div>
    );
}