import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import { BelowTheSurfaceExperience } from "@/components/BelowTheSurfaceExperience";
import {
  CITY_BUILDINGS,
  LIBRARY_TIMELINE,
  PORTFOLIO_PROJECTS,
  REVA_PROFILE,
  SKILL_CATEGORIES,
  SOCIAL_CHANNELS,
} from "@/data/portfolio";

export default function HomePage() {
  return (
    <main>
      {/* Continuous Scroll-Driven 3D Journey (Beach -> Ocean -> Reef -> Sunken City) */}
      <BelowTheSurfaceExperience />

      {/* Server-Rendered Semantic Portfolio Index:
          Guarantees 100% SEO indexability, keyboard navigation, and no-JS readability
          for all buildings, projects, skills, and contact details. */}
      <section
        id="portfolio-index"
        aria-labelledby="surface-index-heading"
        className="relative z-20 border-t border-seafoam/25 bg-abyss px-5 py-20 text-pearl sm:px-8"
      >
        <div className="mx-auto max-w-6xl space-y-14">
          <div className="flex flex-col justify-between gap-6 border-b border-seafoam/20 pb-10 md:flex-row md:items-end">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.2em] text-seafoam">
                Below the Surface · Complete Archive
              </p>
              <h1
                id="surface-index-heading"
                className="mt-2 font-[family-name:var(--font-serif)] text-4xl font-light text-pearl sm:text-5xl"
              >
                {REVA_PROFILE.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base text-mist">
                {REVA_PROFILE.heroTagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              {SOCIAL_CHANNELS.map((ch) => (
                <a
                  key={ch.label}
                  href={ch.href}
                  target={ch.kind === "email" ? undefined : "_blank"}
                  rel={ch.kind === "email" ? undefined : "noopener noreferrer"}
                  className="rounded-full border border-seafoam/30 bg-abyss-surface px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-pearl transition-colors hover:border-lantern hover:text-lantern"
                >
                  {ch.label}
                </a>
              ))}
            </div>
          </div>

          {/* Five Sunken City Buildings Overview */}
          <div>
            <h2 className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-lantern">
              The Five Landmarks of the Sunken City
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {CITY_BUILDINGS.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-seafoam/20 bg-abyss-surface/75 p-4"
                >
                  <h3 className="font-[family-name:var(--font-serif)] text-lg font-medium text-pearl">
                    {b.name}
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-[10.5px] text-seafoam">
                    {b.tagline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-mist">
                    {b.shortDescription}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* All Projects Across Workshop, Innovation Centre & Project Gallery */}
          <div>
            <h2 className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-lantern">
              Projects &amp; Case Studies (Placeholders Ready for Content)
            </h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIO_PROJECTS.map((project) => (
                <article
                  key={project.slug}
                  className="flex flex-col justify-between rounded-2xl border border-seafoam/20 bg-abyss-surface/70 p-5"
                >
                  <div className="space-y-2.5">
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-seafoam">
                      {project.category} · {project.year}
                    </span>
                    <h3 className="font-[family-name:var(--font-serif)] text-xl text-pearl">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="hover:text-lantern"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="text-xs leading-relaxed text-mist">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-seafoam/15 pt-3 text-xs">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-lantern hover:underline"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-mist hover:text-pearl"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-mist hover:text-pearl"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Demo</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Education, Skills & Timeline Summary */}
          <div className="grid gap-10 border-t border-seafoam/20 pt-10 lg:grid-cols-2">
            <div>
              <h2 className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-lantern">
                The Library · Education &amp; Timeline
              </h2>
              <ol className="mt-4 space-y-4 border-l border-seafoam/25 pl-4 text-xs">
                {LIBRARY_TIMELINE.map((item) => (
                  <li key={item.id}>
                    <span className="font-[family-name:var(--font-mono)] text-seafoam">
                      {item.period} · {item.kind}
                    </span>
                    <h3 className="font-[family-name:var(--font-serif)] text-base text-pearl">
                      {item.title}
                    </h3>
                    <p className="text-mist">{item.organization}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-lantern">
                Technical Capabilities
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {SKILL_CATEGORIES.map((cat) => (
                  <div key={cat.id}>
                    <h3 className="font-[family-name:var(--font-serif)] text-base text-pearl">
                      {cat.title}
                    </h3>
                    <ul className="mt-2 space-y-1 text-xs text-mist">
                      {cat.items.map((sk) => (
                        <li key={sk.name}>{sk.name}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <footer className="flex flex-col items-start justify-between gap-3 border-t border-seafoam/15 pt-6 text-xs text-mist sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {REVA_PROFILE.name} — Project: Below
              the Surface. Procedural .glb prototypes live in{" "}
              <code className="font-[family-name:var(--font-mono)] text-seafoam">
                public/models/
              </code>{" "}
              and content lives in{" "}
              <code className="font-[family-name:var(--font-mono)] text-seafoam">
                src/data/portfolio.ts
              </code>
              .
            </p>
            <a
              href="#top"
              className="font-[family-name:var(--font-mono)] text-seafoam hover:text-lantern"
            >
              Return to the Beach ↑
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
}
