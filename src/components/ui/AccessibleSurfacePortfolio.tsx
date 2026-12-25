import Link from "next/link";
import { ArrowUpRight, Compass, ExternalLink, Github, Mail } from "lucide-react";
import {
  CITY_BUILDINGS,
  LIBRARY_TIMELINE,
  PORTFOLIO_PROJECTS,
  REVA_PROFILE,
  SKILL_CATEGORIES,
  SOCIAL_CHANNELS,
} from "@/data/portfolio";

interface AccessiblePortfolioProps {
  /** If provided, shows a button to return to the 3D immersive journey */
  onReturnTo3D?: () => void;
  reasonNote?: string;
}

/**
 * Full semantic HTML portfolio for Reva Hattekar.
 * Serves as:
 * 1. Lightweight fallback when WebGL is unavailable or reduced-motion is preferred
 * 2. Instant direct-read Accessible View toggleable from the 3D HUD
 * 3. Server-rendered content ensuring full SEO indexability without WebGL
 */
export function AccessibleSurfacePortfolio({
  onReturnTo3D,
  reasonNote,
}: AccessiblePortfolioProps) {
  return (
    <div className="min-h-screen bg-abyss text-pearl">
      <header className="sticky top-0 z-30 border-b border-seafoam/20 bg-abyss/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <span className="font-[family-name:var(--font-serif)] text-xl font-medium text-pearl">
              {REVA_PROFILE.name}
            </span>
            <span className="ml-2.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] text-seafoam">
              Below the Surface
            </span>
          </div>

          <nav aria-label="Accessible portfolio navigation" className="flex flex-wrap items-center gap-4 text-xs font-medium text-mist">
            <a href="#library-section" className="hover:text-lantern">Library</a>
            <a href="#workshop-section" className="hover:text-lantern">Workshop</a>
            <a href="#innovation-section" className="hover:text-lantern">Innovation</a>
            <a href="#gallery-section" className="hover:text-lantern">Gallery</a>
            <a href="#tower-section" className="hover:text-lantern">Contact</a>
            {onReturnTo3D && (
              <button
                type="button"
                onClick={onReturnTo3D}
                className="inline-flex items-center gap-1.5 rounded-full border border-lantern/60 bg-lantern/15 px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-lantern hover:bg-lantern hover:text-abyss"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Enter 3D Journey</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-20 px-5 py-14 sm:px-8">
        {/* Hero */}
        <section className="space-y-5 border-b border-seafoam/20 pb-14">
          {reasonNote && (
            <p className="inline-block rounded-full border border-seafoam/30 bg-abyss-surface px-4 py-1.5 font-[family-name:var(--font-mono)] text-xs text-seafoam">
              {reasonNote}
            </p>
          )}
          <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.2em] text-lantern">
            hi, i&apos;m
          </p>
          <h1 className="font-[family-name:var(--font-serif)] text-5xl font-light tracking-tight text-pearl sm:text-6xl">
            {REVA_PROFILE.name}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-mist">
            {REVA_PROFILE.heroTagline}
          </p>

          <div className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            {CITY_BUILDINGS.map((b) => (
              <a
                key={b.id}
                href={`#${b.id}-section`}
                className="rounded-xl border border-seafoam/20 bg-abyss-surface/75 p-3.5 transition-colors hover:border-lantern"
              >
                <div className="font-[family-name:var(--font-serif)] text-base font-medium text-pearl">
                  {b.name}
                </div>
                <div className="mt-1 text-xs text-mist">{b.tagline}</div>
              </a>
            ))}
          </div>
        </section>

        {/* The Library */}
        <section id="library-section" className="scroll-mt-24 space-y-8">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-seafoam">
              The Library · About, Education &amp; Skills
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-pearl">
              About {REVA_PROFILE.name}
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            <div className="space-y-4 text-sm leading-relaxed text-mist">
              {REVA_PROFILE.aboutParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <ol className="space-y-5 border-l border-seafoam/30 pl-5">
              {LIBRARY_TIMELINE.map((item) => (
                <li key={item.id}>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-seafoam">
                    {item.period} · {item.kind}
                  </span>
                  <h3 className="font-[family-name:var(--font-serif)] text-lg text-pearl">
                    {item.title}
                  </h3>
                  <p className="text-xs text-mist">{item.organization}</p>
                  <p className="mt-1 text-xs text-mist/90">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SKILL_CATEGORIES.map((cat) => (
              <div key={cat.id} className="rounded-2xl border border-seafoam/20 bg-abyss-surface/70 p-5">
                <h3 className="font-[family-name:var(--font-serif)] text-xl text-lantern">
                  {cat.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {cat.items.map((sk) => (
                    <li key={sk.name}>
                      <strong className="text-pearl">{sk.name}</strong> —{" "}
                      <span className="text-mist">{sk.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Workshop, Innovation Centre & Project Gallery */}
        {(["workshop", "innovation", "gallery"] as const).map((bId) => {
          const b = CITY_BUILDINGS.find((x) => x.id === bId)!;
          const items = PORTFOLIO_PROJECTS.filter((p) => p.building === bId);
          return (
            <section
              key={bId}
              id={`${bId}-section`}
              className="scroll-mt-24 space-y-6 border-t border-seafoam/20 pt-14"
            >
              <div>
                <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-seafoam">
                  {b.district} · {b.tagline}
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-pearl">
                  {b.name}
                </h2>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {items.map((project) => (
                  <article
                    key={project.slug}
                    className="flex flex-col justify-between rounded-2xl border border-seafoam/25 bg-abyss-surface/75 p-5"
                  >
                    <div className="space-y-3">
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-lantern">
                        {project.category} · {project.year}
                      </span>
                      <h3 className="font-[family-name:var(--font-serif)] text-xl text-pearl">
                        <Link href={`/projects/${project.slug}`} className="hover:text-lantern">
                          {project.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-mist">{project.summary}</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {project.stack.map((s) => (
                          <li
                            key={s}
                            className="rounded bg-abyss-panel px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-seafoam"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-seafoam/15 pt-4 text-xs">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-lantern hover:underline"
                      >
                        <span>Project Details</span>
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
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        {/* The Communication Tower */}
        <section
          id="tower-section"
          className="scroll-mt-24 space-y-6 border-t border-seafoam/20 pt-14"
        >
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.16em] text-seafoam">
              The Communication Tower · Contact
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-pearl">
              Get in Touch
            </h2>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {SOCIAL_CHANNELS.map((ch) => (
              <li key={ch.label}>
                <a
                  href={ch.href}
                  target={ch.kind === "email" ? undefined : "_blank"}
                  rel={ch.kind === "email" ? undefined : "noopener noreferrer"}
                  className="flex items-center justify-between rounded-xl border border-seafoam/25 bg-abyss-surface/75 px-4 py-3.5 text-sm text-pearl hover:border-lantern"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-lantern" aria-hidden="true" />
                    <span>{ch.label}</span>
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-mist">
                    {ch.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
