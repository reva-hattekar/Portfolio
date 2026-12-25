"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  Send,
  X,
} from "lucide-react";
import {
  CITY_BUILDINGS,
  LIBRARY_TIMELINE,
  PORTFOLIO_PROJECTS,
  REVA_PROFILE,
  SKILL_CATEGORIES,
  SOCIAL_CHANNELS,
  getBuildingById,
} from "@/data/portfolio";
import type { BuildingId } from "@/types/world";
import { WorkshopWorkbench } from "@/components/ui/WorkshopWorkbench";
import {
  KinematicsDemo,
  VisionKernelDemo,
} from "@/components/experiments/InteractiveDemos";

interface BuildingOverlayProps {
  buildingId: BuildingId;
  onClose: () => void;
  onSwitchBuilding: (id: BuildingId) => void;
}

/**
 * Maritime Telegraph & Wax-Sealed Letter Dispatch inside The Communication Tower.
 */
function CommunicationTowerDispatch() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Collaboration or project",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "Please sign your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 12) {
      errs.message = "Please write a brief message (at least 12 characters).";
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setStatus("error");
        setFeedback(data.message || "Could not dispatch note. Please check fields.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Your dispatch has been logged and validated.");
      setForm({
        name: "",
        email: "",
        topic: "Collaboration or project",
        message: "",
        website: "",
      });
    } catch {
      setStatus("error");
      setFeedback("Unable to reach /api/contact right now. Please write via email directly.");
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(REVA_PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      {/* Left: Engraved Brass Coordinates & Directory Plaque */}
      <div className="space-y-6 rounded-xl border border-[#b4894d]/45 bg-[#fbf5e7] p-6">
        <div className="border-b border-[#b4894d]/35 pb-4">
          <p className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
            East Lantern Point · Signal Directory
          </p>
          <h3 className="mt-1 font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1e2d34]">
            Direct Channels
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#42535b]">
            Send a dispatch across the water regarding creative technology, AI,
            computer vision, robotics, or engineering collaborations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-[#b4894d]/45 bg-[#f2e6ce] px-4 py-3">
          <Mail className="h-4 w-4 text-[#8c5f28]" aria-hidden="true" />
          <a
            href={`mailto:${REVA_PROFILE.email}`}
            className="font-[family-name:var(--font-mono)] text-xs font-medium text-[#1e2d34] underline-offset-4 hover:underline"
          >
            {REVA_PROFILE.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#9d7743] bg-[#fbf5e7] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#2b3c44] hover:bg-[#e8d9bc]"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <ul className="divide-y divide-[#b4894d]/25 border-y border-[#b4894d]/25">
          {SOCIAL_CHANNELS.map((ch) => (
            <li key={ch.label}>
              <a
                href={ch.href}
                target={ch.kind === "email" ? undefined : "_blank"}
                rel={ch.kind === "email" ? undefined : "noopener noreferrer"}
                className="flex items-center justify-between py-3 text-sm font-medium text-[#1e2d34] transition-colors hover:text-[#7c5222]"
              >
                <span className="inline-flex items-center gap-2.5">
                  {ch.kind === "github" && <Github className="h-4 w-4 text-[#7c5c32]" />}
                  {ch.kind === "linkedin" && <Linkedin className="h-4 w-4 text-[#7c5c32]" />}
                  {ch.kind === "email" && <Mail className="h-4 w-4 text-[#7c5c32]" />}
                  {ch.kind === "other" && <ExternalLink className="h-4 w-4 text-[#7c5c32]" />}
                  <span>{ch.label}</span>
                </span>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#54646c]">
                  {ch.handle}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: Sealed Parchment Letter Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-[#b4894d]/45 bg-[#fbf5e7] p-6"
      >
        <div className="flex items-center justify-between border-b border-[#b4894d]/30 pb-3">
          <span className="font-[family-name:var(--font-serif)] text-xl italic text-[#1e2d34]">
            Compose a Lighthouse Dispatch
          </span>
          <span className="rounded border border-[#8e3d32]/40 bg-[#8e3d32]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#8e3d32]">
            Post · Sea Mail
          </span>
        </div>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="tower-website">Website</label>
          <input
            id="tower-website"
            type="text"
            tabIndex={-1}
            value={form.website}
            onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tower-name" className="block font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#54646c]">
              Sender Name
            </label>
            <input
              id="tower-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-lg border border-[#b4894d]/50 bg-[#fffdf8] px-3.5 py-2.5 text-sm text-[#1e2d34] placeholder:text-[#7c8a90] focus:border-[#1e3a48]"
            />
            {errors.name && <p className="mt-1 text-xs text-[#9c3b32]">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="tower-email" className="block font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#54646c]">
              Return Address (Email)
            </label>
            <input
              id="tower-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@domain.com"
              className="mt-1.5 w-full rounded-lg border border-[#b4894d]/50 bg-[#fffdf8] px-3.5 py-2.5 text-sm text-[#1e2d34] placeholder:text-[#7c8a90] focus:border-[#1e3a48]"
            />
            {errors.email && <p className="mt-1 text-xs text-[#9c3b32]">{errors.email}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="tower-message" className="block font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#54646c]">
            Message
          </label>
          <textarea
            id="tower-message"
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            placeholder="Write your note here..."
            className="mt-1.5 w-full rounded-lg border border-[#b4894d]/50 bg-[#fffdf8] px-3.5 py-2.5 text-sm text-[#1e2d34] placeholder:text-[#7c8a90] focus:border-[#1e3a48]"
          />
          {errors.message && <p className="mt-1 text-xs text-[#9c3b32]">{errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-full bg-[#1e3a48] px-6 py-2.5 text-sm font-medium text-[#f5ecda] transition-colors hover:bg-[#122631] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{status === "submitting" ? "Dispatching..." : "Seal & Dispatch"}</span>
        </button>

        <div aria-live="polite">
          {status === "success" && (
            <p className="rounded-lg border border-[#2f7d6e]/40 bg-[#e2f2ee] px-4 py-3 text-xs text-[#194a42]">
              {feedback}
            </p>
          )}
          {status === "error" && (
            <p className="rounded-lg border border-[#9c3b32]/40 bg-[#f9e7e5] px-4 py-3 text-xs text-[#7c2922]">
              {feedback}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

/**
 * Underwater Museum & Ancient Maritime Archive Building Interface.
 * Replaces generic dark modals with aged parchment dossiers, engraved brass plaques,
 * an interactive 3D foundry workbench in The Workshop, and illustrated technical folios.
 */
export function BuildingOverlay({
  buildingId,
  onClose,
  onSwitchBuilding,
}: BuildingOverlayProps) {
  const building = getBuildingById(buildingId);
  const workshopProjects = PORTFOLIO_PROJECTS.filter((p) => p.building === "workshop");
  const innovationProjects = PORTFOLIO_PROJECTS.filter((p) => p.building === "innovation");
  const galleryProjects = PORTFOLIO_PROJECTS.filter((p) => p.building === "gallery");

  const [selectedWorkshopSlug, setSelectedWorkshopSlug] = useState(
    workshopProjects[0]?.slug || ""
  );
  const [selectedGallerySlug, setSelectedGallerySlug] = useState(
    galleryProjects[0]?.slug || ""
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!building) return null;

  const activeWorkshopProject =
    workshopProjects.find((p) => p.slug === selectedWorkshopSlug) || workshopProjects[0];
  const activeGalleryProject =
    galleryProjects.find((p) => p.slug === selectedGallerySlug) || galleryProjects[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="building-dialog-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#04141e]/60 p-3 backdrop-blur-sm sm:p-6"
    >
      {/* Museum Archive Folio Shell — Aged Parchment framed in Oxidized Bronze */}
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-[2.5px] border-[#b4894d] bg-[#f3ead6] text-[#1e2d34] shadow-[0_30px_90px_rgba(2,12,20,0.8)]">
        {/* Engraved Brass Plaque Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#b4894d]/45 bg-gradient-to-b from-[#e8dac0] to-[#f3ead6] px-6 py-4 sm:px-8">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
              Sunken Archive · {building.district} · {building.tagline}
            </p>
            <h2
              id="building-dialog-title"
              className="mt-0.5 font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1b2a31] sm:text-3xl"
            >
              {building.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#9d7743] bg-[#fbf5e7] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[#1e2d34] transition-colors hover:bg-[#e5d5b3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step Outside</span>
            <X className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Engraved Bronze Wing Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#b4894d]/35 bg-[#e9dcc4] px-6 py-2.5 sm:px-8">
          {CITY_BUILDINGS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSwitchBuilding(b.id)}
              className={`shrink-0 rounded-md border px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] transition-colors ${
                b.id === buildingId
                  ? "border-[#1e3a48] bg-[#1e3a48] font-medium text-[#f5ecda]"
                  : "border-[#b4894d]/40 bg-[#f7efde] text-[#3c4d55] hover:border-[#7c5c32] hover:text-[#1b2a31]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>

        {/* Archival Content Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          {/* =================================================================
              1. THE WORKSHOP — 3D Physical Workbench + Parchment Project Dossier
             ================================================================= */}
          {buildingId === "workshop" && activeWorkshopProject && (
            <div className="space-y-6">
              <WorkshopWorkbench
                projects={workshopProjects}
                selectedSlug={activeWorkshopProject.slug}
                onSelectProject={setSelectedWorkshopSlug}
              />

              {/* Selected Artifact's Parchment Engineering Dossier */}
              <article className="rounded-xl border border-[#b4894d]/50 bg-[#fbf6ea] p-6 shadow-inner">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#b4894d]/30 pb-4">
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.18em] text-[#7c5c32]">
                      Engineering Dossier · {activeWorkshopProject.category} · {activeWorkshopProject.year}
                    </span>
                    <h3 className="mt-1 font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1b2a31]">
                      {activeWorkshopProject.title}
                    </h3>
                    <p className="mt-1 text-sm italic text-[#4d5d65]">
                      {activeWorkshopProject.subtitle}
                    </p>
                  </div>

                  {/* Quick exhibit switcher buttons for keyboard accessibility */}
                  <div className="flex gap-1.5">
                    {workshopProjects.map((p, i) => (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => setSelectedWorkshopSlug(p.slug)}
                        className={`rounded border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10.5px] ${
                          p.slug === activeWorkshopProject.slug
                            ? "border-[#1e3a48] bg-[#1e3a48] text-[#f5ecda]"
                            : "border-[#b4894d]/50 bg-[#efe3c9] text-[#2c3c44]"
                        }`}
                      >
                        Exhibit {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                  <div className="space-y-4 text-sm leading-relaxed text-[#384951]">
                    <p>{activeWorkshopProject.summary}</p>
                    {activeWorkshopProject.description.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                    <div className="rounded-lg border border-dashed border-[#b4894d]/60 bg-[#f3ead6] p-3.5 text-xs">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#7c5c32]">
                        System Architecture Note
                      </span>
                      <p className="mt-1 text-[#2f4048]">
                        {activeWorkshopProject.architecture}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {activeWorkshopProject.specs && (
                      <div className="rounded-lg border border-[#b4894d]/45 bg-[#f4ebd8] p-4">
                        <h4 className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.16em] text-[#7c5c32]">
                          Technical Specification Plate
                        </h4>
                        <dl className="mt-3 divide-y divide-[#b4894d]/25 text-xs">
                          {activeWorkshopProject.specs.map((sp) => (
                            <div key={sp.label} className="flex justify-between gap-3 py-2">
                              <dt className="font-[family-name:var(--font-mono)] text-[#5c6c73]">
                                {sp.label}
                              </dt>
                              <dd className="text-right font-medium text-[#1b2a31]">
                                {sp.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    <div>
                      <h4 className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.16em] text-[#7c5c32]">
                        Technology Stack
                      </h4>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {activeWorkshopProject.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded border border-[#b4894d]/40 bg-[#efe3c9] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#24363f]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                      <Link
                        href={`/projects/${activeWorkshopProject.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3a48] px-4 py-2 font-medium text-[#f5ecda] hover:bg-[#122631]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Full Documentation</span>
                      </Link>
                      {activeWorkshopProject.githubUrl && (
                        <a
                          href={activeWorkshopProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#9d7743] bg-[#fbf6ea] px-4 py-2 font-medium text-[#1e2d34] hover:bg-[#ebe0c8]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          )}

          {/* =================================================================
              2. THE INNOVATION CENTRE — Optical & Algorithmic Illustrated Folios
             ================================================================= */}
          {buildingId === "innovation" && (
            <div className="space-y-8">
              <div className="border-b border-[#b4894d]/35 pb-4">
                <p className="font-[family-name:var(--font-serif)] text-lg italic text-[#3c4d55]">
                  Illustrated technical plates and live optical instruments from
                  the Northwest Observatory.
                </p>
              </div>

              <div className="grid gap-8 lg:grid-cols-2">
                {innovationProjects.map((project, idx) => (
                  <article
                    key={project.slug}
                    className="flex flex-col justify-between rounded-xl border border-[#b4894d]/50 bg-[#fbf6ea] p-6"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#b4894d]/25 pb-2.5">
                        <span className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.16em] text-[#7c5c32]">
                          Plate 0{idx + 1} · {project.category}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[10.5px] text-[#5c6c73]">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1b2a31]">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#3c4d55]">{project.summary}</p>

                      {/* Live Technical Instrument framed in brass border */}
                      <div className="rounded-lg border-2 border-[#b4894d]/45 bg-[#f4ebd8] p-3">
                        {project.interactivePreview === "vision-kernel" && (
                          <VisionKernelDemo />
                        )}
                        {project.interactivePreview === "kinematics" && (
                          <KinematicsDemo />
                        )}
                      </div>

                      <div className="rounded-lg border border-[#b4894d]/35 bg-[#f3ead6] p-3.5 text-xs">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#7c5c32]">
                          Technical Architecture
                        </span>
                        <p className="mt-1 leading-relaxed text-[#2d3e46]">
                          {project.architecture}
                        </p>
                      </div>

                      {project.results && (
                        <ul className="space-y-1.5 text-xs text-[#3c4d55]">
                          {project.results.map((r, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8c6430]" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#b4894d]/30 pt-4 text-xs">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1e3a48] px-4 py-1.5 font-medium text-[#f5ecda] hover:bg-[#122631]"
                      >
                        <span>Open Folio</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#3c4d55] hover:text-[#1b2a31]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Repository</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* =================================================================
              3. THE LIBRARY — Illuminated Archival Ledger & Cartographic Timeline
             ================================================================= */}
          {buildingId === "library" && (
            <div className="space-y-8">
              <div className="grid gap-8 rounded-xl border border-[#b4894d]/50 bg-[#fbf6ea] p-6 lg:grid-cols-2">
                <div className="space-y-4 lg:border-r lg:border-[#b4894d]/30 lg:pr-8">
                  <p className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
                    Chronicle Folio · {REVA_PROFILE.name}
                  </p>
                  <h3 className="font-[family-name:var(--font-serif)] text-2xl font-semibold leading-snug text-[#1b2a31]">
                    {REVA_PROFILE.heroTagline}
                  </h3>
                  {REVA_PROFILE.aboutParagraphs.map((p, i) => (
                    <p key={i} className="text-sm leading-relaxed text-[#384951]">
                      {p}
                    </p>
                  ))}
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
                    Education, Milestones &amp; Achievements
                  </h3>
                  <ol className="mt-4 space-y-5 border-l-2 border-[#b4894d]/45 pl-5">
                    {LIBRARY_TIMELINE.map((item) => (
                      <li key={item.id} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-[#fbf6ea] bg-[#8e5f27]"
                        />
                        <div className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase text-[#7c5c32]">
                          {item.period} · {item.kind}
                        </div>
                        <h4 className="mt-0.5 font-[family-name:var(--font-serif)] text-lg font-semibold text-[#1b2a31]">
                          {item.title}
                        </h4>
                        <p className="text-xs font-medium text-[#4d5d65]">
                          {item.organization}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#384951]">
                          {item.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Archival Specimen Index of Technical Skills */}
              <div>
                <h3 className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
                  Catalog of Technical Disciplines
                </h3>
                <div className="mt-4 grid gap-5 md:grid-cols-3">
                  {SKILL_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-[#b4894d]/45 bg-[#fbf6ea] p-5"
                    >
                      <h4 className="border-b border-[#b4894d]/30 pb-2 font-[family-name:var(--font-serif)] text-xl font-semibold text-[#1e3a48]">
                        {cat.title}
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-xs">
                        {cat.items.map((sk) => (
                          <li key={sk.name}>
                            <div className="font-semibold text-[#1b2a31]">{sk.name}</div>
                            <div className="text-[#4a5b63]">{sk.detail}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              4. THE PROJECT GALLERY — Physical Exhibition Plinths & Curatorial Dossier
             ================================================================= */}
          {buildingId === "gallery" && activeGalleryProject && (
            <div className="space-y-6">
              {/* Exhibition Wall Selector */}
              <div className="grid gap-4 sm:grid-cols-2">
                {galleryProjects.map((project, idx) => {
                  const selected = project.slug === activeGalleryProject.slug;
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      onClick={() => setSelectedGallerySlug(project.slug)}
                      className={`group rounded-xl border-2 p-4 text-left transition-all ${
                        selected
                          ? "border-[#1e3a48] bg-[#fbf6ea] shadow-md"
                          : "border-[#b4894d]/45 bg-[#efe3c9]/80 hover:border-[#7c5c32]"
                      }`}
                    >
                      <div className="flex h-28 flex-col justify-between rounded-lg border border-[#b4894d]/40 bg-gradient-to-br from-[#163a4d] via-[#1f5c6e] to-[#2e858f] p-3.5 text-[#f5ecda]">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#f2be72]">
                          Exhibition Plate 0{idx + 1} · {project.category}
                        </span>
                        <span className="font-[family-name:var(--font-serif)] text-lg font-medium leading-tight">
                          {project.title}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs text-[#43545c] line-clamp-2">
                        {project.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Selected Exhibition Curatorial Placard & Dossier */}
              <article className="rounded-xl border border-[#b4894d]/50 bg-[#fbf6ea] p-6">
                <div className="border-b border-[#b4894d]/30 pb-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.18em] text-[#7c5c32]">
                    Curatorial Dossier · {activeGalleryProject.category} · {activeGalleryProject.year}
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1b2a31]">
                    {activeGalleryProject.title}
                  </h3>
                  <p className="mt-1 text-sm italic text-[#4d5d65]">
                    {activeGalleryProject.subtitle}
                  </p>
                </div>

                <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                  <div className="space-y-3 text-sm leading-relaxed text-[#384951]">
                    {activeGalleryProject.description.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.16em] text-[#7c5c32]">
                        Stack &amp; Craft
                      </h4>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {activeGalleryProject.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded border border-[#b4894d]/40 bg-[#efe3c9] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#24363f]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                      <Link
                        href={`/projects/${activeGalleryProject.slug}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1e3a48] px-4 py-2 font-medium text-[#f5ecda] hover:bg-[#122631]"
                      >
                        <span>Full Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      {activeGalleryProject.githubUrl && (
                        <a
                          href={activeGalleryProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#9d7743] px-3.5 py-2 font-medium text-[#1e2d34] hover:bg-[#ebe0c8]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {activeGalleryProject.liveUrl && (
                        <a
                          href={activeGalleryProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#9d7743] px-3.5 py-2 font-medium text-[#1e2d34] hover:bg-[#ebe0c8]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          )}

          {/* =================================================================
              5. THE COMMUNICATION TOWER — Lighthouse Dispatch & Directory
             ================================================================= */}
          {buildingId === "tower" && <CommunicationTowerDispatch />}
        </div>
      </div>
    </div>
  );
}
