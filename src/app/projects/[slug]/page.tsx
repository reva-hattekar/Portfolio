import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import {
  PORTFOLIO_PROJECTS,
  REVA_PROFILE,
  getBuildingById,
  getProjectBySlug,
} from "@/data/portfolio";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PORTFOLIO_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} — ${REVA_PROFILE.name}`,
      description: project.summary,
      url: `${REVA_PROFILE.siteUrl}/projects/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const building = getBuildingById(project.building);
  const idx = PORTFOLIO_PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PORTFOLIO_PROJECTS[(idx + 1) % PORTFOLIO_PROJECTS.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Below the Surface",
            item: REVA_PROFILE.siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: building?.name || "Sunken City",
            item: `${REVA_PROFILE.siteUrl}/#portfolio-index`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: `${REVA_PROFILE.siteUrl}/projects/${project.slug}`,
          },
        ],
      },
      {
        "@type": "SoftwareSourceCode",
        name: project.title,
        description: project.summary,
        codeRepository: project.githubUrl,
        programmingLanguage: project.stack,
        author: {
          "@type": "Person",
          name: REVA_PROFILE.name,
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-abyss text-pearl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-seafoam/20 bg-abyss/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-seafoam hover:text-lantern"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Below the Surface</span>
          </Link>
          <span className="font-[family-name:var(--font-serif)] text-base text-pearl">
            {REVA_PROFILE.name}
          </span>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-mist">
            <li>
              <Link href="/" className="hover:text-lantern">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/#portfolio-index" className="hover:text-lantern">
                {building?.name || "Sunken City"}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-seafoam">
              {project.category}
            </li>
          </ol>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 font-[family-name:var(--font-mono)] text-xs">
            <span className="text-seafoam">{project.category}</span>
            <span className="text-mist">·</span>
            <span className="text-mist">{project.year}</span>
            {project.isPlaceholder && (
              <span className="rounded-full border border-lantern/40 bg-lantern/10 px-2.5 py-0.5 text-[11px] text-lantern">
                Placeholder Entry
              </span>
            )}
          </div>

          <h1 className="font-[family-name:var(--font-serif)] text-4xl font-light tracking-tight text-pearl sm:text-5xl">
            {project.title}
          </h1>
          <p className="text-lg text-mist">{project.subtitle}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-lantern px-5 py-2.5 text-sm font-semibold text-abyss hover:opacity-90"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>View GitHub Repository</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-seafoam/40 bg-abyss-surface px-5 py-2.5 text-sm font-medium text-pearl hover:border-lantern"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Open Live Demo</span>
              </a>
            )}
          </div>
        </header>

        {/* Tech Stack & Specs */}
        <section className="my-10 rounded-2xl border border-seafoam/25 bg-abyss-surface/75 p-6">
          <h2 className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-seafoam">
            Technology Stack
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-md bg-abyss-panel px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-pearl"
              >
                {tech}
              </li>
            ))}
          </ul>

          {project.specs && (
            <dl className="mt-6 grid gap-4 border-t border-seafoam/15 pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {project.specs.map((sp) => (
                <div key={sp.label}>
                  <dt className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase text-seafoam">
                    {sp.label}
                  </dt>
                  <dd className="mt-1 text-sm text-pearl">{sp.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Narrative & Architecture */}
        <div className="space-y-10">
          <section className="space-y-4">
            <h2 className="font-[family-name:var(--font-serif)] text-2xl text-pearl">
              Overview
            </h2>
            {project.description.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-mist">
                {paragraph}
              </p>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="font-[family-name:var(--font-serif)] text-2xl text-pearl">
              Technical Architecture
            </h2>
            <p className="rounded-2xl border border-seafoam/20 bg-abyss-surface/65 p-5 text-sm leading-relaxed text-mist">
              {project.architecture}
            </p>
          </section>

          {project.results && (
            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-serif)] text-2xl text-pearl">
                Results &amp; Implementation Notes
              </h2>
              <ul className="space-y-2.5 text-sm text-mist">
                {project.results.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lantern" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <nav
          aria-label="Project pagination"
          className="mt-14 flex flex-col justify-between gap-4 border-t border-seafoam/20 pt-8 sm:flex-row sm:items-center"
        >
          <Link
            href="/#portfolio-index"
            className="inline-flex items-center gap-2 text-sm text-mist hover:text-pearl"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Projects</span>
          </Link>
          {nextProject && nextProject.slug !== project.slug && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-lantern hover:underline"
            >
              <span>Next: {nextProject.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
