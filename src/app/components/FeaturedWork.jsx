import Link from "next/link";

const featuredProjects = [
  {
    title: "MAHER AI",
    subtitle: "AI-powered clinical assistant",
    type: "Production healthcare platform",
    description:
      "Arabic/English AI assistance, patient risk scoring, smart templates, prescriptions, and secure clinical workflows in one platform.",
    role: "Full Stack development, product workflows, API integration, RBAC/security",
    stack: ["Next.js", "TypeScript", "Node.js", "MongoDB", "OpenAI", "Gemini", "DeepSeek"],
    href: "https://mahermed.app/",
  },
  {
    title: "Marvel Healthcare Group",
    subtitle: "Multi-brand portal & CMS",
    type: "Production corporate ecosystem",
    description:
      "One bilingual portal unifying six healthcare brands, with a custom CMS and documented REST APIs for non-technical publishing teams.",
    role: "Full Stack development, CMS, RBAC, documented REST APIs",
    stack: ["Next.js 16", "React 19", "TypeScript", "Node.js", "MongoDB", "Swagger/OpenAPI"],
    href: "https://group.marvelwall.com/",
  },
  {
    title: "Ibn Al-Jarrah",
    subtitle: "Publishing & bookstore platform",
    type: "Production e-commerce/catalog platform",
    description:
      "Grid/table catalog, multi-currency pricing, Arabic-normalized search, advanced filtering, and bulk Excel/CSV import.",
    role: "Full Stack development, Arabic search, import tooling, catalog workflows",
    stack: ["Next.js", "React", "TypeScript", "Node.js", "MongoDB", "Tailwind CSS"],
    href: "https://al-jarrah.vercel.app/",
  },
  {
    title: "CyberGuard",
    subtitle: "Attack-surface monitoring",
    type: "Security product demo",
    description:
      "Port scanning, SSL checks, subdomain discovery, breach monitoring, risk scoring, and bilingual audit reports in one dashboard.",
    role: "Full Stack development of scanning workflows, reporting, and monitoring UI",
    stack: ["Next.js", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    href: "https://cyb-gau.vercel.app/en",
  },
  {
    title: "STEM Academy",
    subtitle: "E-learning platform",
    type: "Production education platform",
    description:
      "Role-based learning platform with protected course content, management dashboards, and offline PWA support.",
    role: "Full Stack development, auth/RBAC, dashboards, PWA",
    stack: ["Next.js", "React", "TypeScript", "MongoDB", "JWT", "Cloudinary", "PWA"],
    href: "https://stem-v2.vercel.app/",
  },
  {
    title: "Feen — فين حطيتها؟",
    subtitle: "Smart lost-and-found organizer",
    type: "Bilingual product",
    description:
      "Organize belongings by place, search instantly, and recall where everything is with QR codes and favorites.",
    role: "Full Stack development, bilingual RTL/LTR dashboard",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "RTL"],
    href: "",
  },
];

const services = [
  {
    title: "Business Dashboards & ERP Systems",
    arabic: "أنظمة ERP ولوحات تحكم",
    description:
      "Admin panels, inventory and order workflows, RBAC, reports, documented REST APIs, and bilingual Arabic/English interfaces.",
  },
  {
    title: "Arabic-First Web Applications",
    arabic: "تطبيقات ويب عربية أولًا",
    description:
      "Next.js and React products designed RTL-first, with responsive UI, strong SEO, fast loading, and clean component systems.",
  },
  {
    title: "AI Integrations for Real Workflows",
    arabic: "دمج الذكاء الاصطناعي في العمل اليومي",
    description:
      "OpenAI, Gemini, and DeepSeek integrations for assistants, document workflows, smart templates, scoring, and operational automation.",
  },
];

const skillGroups = [
  {
    title: "Frontend",
    items: ["Next.js App Router", "React", "TypeScript", "Tailwind CSS", "shadcn/ui", "Redux Toolkit", "Zustand", "SSR/SSG", "RTL/LTR"],
  },
  {
    title: "Backend",
    items: ["Node.js", "Express", "REST APIs", "Swagger/OpenAPI", "JWT", "RBAC", "Stripe"],
  },
  {
    title: "Data",
    items: ["MongoDB", "PostgreSQL", "Prisma", "Supabase"],
  },
  {
    title: "Product",
    items: ["ERP dashboards", "Clinic systems", "CMS", "E-commerce", "E-learning", "Healthcare platforms", "AI integrations", "PWA", "Electron"],
  },
];

export default function FeaturedWork() {
  return (
    <section id="projects" className="bg-gradient-to-b from-base-100 to-base-200 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-primary">
            Featured Work
          </p>
          <h2 className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-4xl font-bold text-transparent lg:text-5xl">
            Systems built for real operations
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-base-content/70">
            Healthcare platforms, ERP dashboards, Arabic-first products, and AI
            integrations — presented with my exact role in each project.
          </p>
          <p dir="rtl" lang="ar" className="mx-auto mt-4 max-w-3xl text-lg leading-loose text-base-content/80">
            أبني أنظمة ERP ولوحات تحكم وتطبيقات ويب مدعومة بالذكاء الاصطناعي،
            بواجهات عربية RTL احترافية باستخدام Next.js وTypeScript وNode.js.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {featuredProjects.map((project) => (
            <article
              key={project.title}
              className="flex h-full flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="bg-gradient-to-br from-primary to-secondary p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">
                  {project.type}
                </p>
                <h3 className="mt-3 text-2xl font-bold">{project.title}</h3>
                <p className="mt-1 text-white/85">{project.subtitle}</p>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="leading-relaxed text-base-content/75">
                  {project.description}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-base-content/65">
                  <span className="font-bold text-base-content">My role:</span>{" "}
                  {project.role}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.title} technologies`}>
                  {project.stack.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-base-200 px-3 py-1 text-xs font-semibold text-base-content/75"
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-7">
                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-5 py-3 font-semibold text-white transition hover:opacity-90"
                    >
                      View Live Project
                    </a>
                  ) : (
                    <span className="inline-flex w-full items-center justify-center rounded-xl bg-base-200 px-5 py-3 font-semibold text-base-content/60">
                      Case study available on request
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-base-content lg:text-4xl">
              What I can build for you
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base-content/70">
              Three focused offers, scoped in phases so you can start with the
              highest-value workflow first.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.title}
                className="rounded-3xl border border-base-300 bg-base-100 p-7 shadow-lg"
              >
                <h3 className="text-xl font-bold text-primary">{service.title}</h3>
                <p dir="rtl" lang="ar" className="mt-2 text-right font-semibold text-base-content/70">
                  {service.arabic}
                </p>
                <p className="mt-4 leading-relaxed text-base-content/75">
                  {service.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20 rounded-3xl border border-base-300 bg-base-100 p-7 shadow-lg sm:p-10">
          <h2 className="text-center text-3xl font-bold text-base-content">
            Core Skills
          </h2>
          <div className="mt-9 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {skillGroups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 font-bold text-primary">{group.title}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-base-200 px-3 py-1.5 text-sm font-medium text-base-content/75"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/ContactMe"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-7 py-3.5 font-semibold text-white transition hover:opacity-90"
            >
              Start a Project
            </Link>
            <Link
              href="/projects-page"
              className="inline-flex items-center justify-center rounded-xl border border-primary/40 px-7 py-3.5 font-semibold text-primary transition hover:bg-primary/10"
            >
              View All Projects
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
