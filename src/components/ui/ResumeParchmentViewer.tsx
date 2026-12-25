"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Download, FileText, Upload, X } from "lucide-react";
import { REVA_PROFILE } from "@/data/portfolio";

interface ResumeParchmentViewerProps {
  onClose: () => void;
}

/**
 * Antique Unrolled Parchment Letter Resume Viewer.
 * Displays Reva's actual uploaded PDF at REVA_PROFILE.resumePdfPath
 * (public/resume/reva-hattekar-resume.pdf) without fabricating resume details.
 * Also supports local PDF preview if the file has not yet been placed in public/resume/.
 */
export function ResumeParchmentViewer({ onClose }: ResumeParchmentViewerProps) {
  const [pdfStatus, setPdfStatus] = useState<"checking" | "available" | "missing">(
    "checking"
  );
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [localFileName, setLocalFileName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(REVA_PROFILE.resumePdfPath, { method: "HEAD" })
      .then((res) => {
        if (!active) return;
        const isPdf =
          res.ok &&
          (res.headers.get("content-type")?.includes("pdf") ?? true);
        setPdfStatus(isPdf ? "available" : "missing");
      })
      .catch(() => {
        if (active) setPdfStatus("missing");
      });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const handleLocalFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(URL.createObjectURL(file));
    setLocalFileName(file.name);
  };

  const activePdfUrl = localPreviewUrl || (pdfStatus === "available" ? REVA_PROFILE.resumePdfPath : null);
  const downloadFileName = localFileName || "Reva-Hattekar-Resume.pdf";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parchment-resume-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#061824]/70 p-3 backdrop-blur-sm sm:p-6"
    >
      {/* Unrolled Antique Parchment Scroll Container */}
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-[3px] border-[#b4894d] bg-[#f5ecda] text-[#1f2c33] shadow-[0_30px_90px_rgba(4,16,26,0.75)]">
        {/* Top Parchment Rolled Scroll Edge & Wax Seal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#b4894d]/40 bg-gradient-to-b from-[#ebe0c6] to-[#f5ecda] px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3.5">
            {/* Wax Seal Crest */}
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#c88d7c] bg-[#8e3d32] font-[family-name:var(--font-serif)] text-sm font-semibold italic text-[#f7ebd4] shadow-inner"
            >
              RH
            </div>
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-[0.2em] text-[#7c5c32]">
                Recovered from the Sunken City · Original Curriculum Vitae
              </p>
              <h2
                id="parchment-resume-title"
                className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1e2c34]"
              >
                {REVA_PROFILE.name} — Resume
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activePdfUrl && (
              <a
                href={activePdfUrl}
                download={downloadFileName}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3a48] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[#f5ecda] transition-colors hover:bg-[#132934]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Original PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#9d7743] bg-[#efe3c9] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[#2c383e] transition-colors hover:bg-[#e5d5b3]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reseal Bottle</span>
            </button>
          </div>
        </div>

        {/* Letter Interior Frame */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="rounded-xl border border-[#b4894d]/45 bg-[#fbf6ea] p-3 shadow-inner sm:p-4">
            {pdfStatus === "checking" && !localPreviewUrl && (
              <div className="flex h-[62vh] flex-col items-center justify-center text-center">
                <FileText className="h-8 w-8 text-[#8f6c3c]" aria-hidden="true" />
                <p className="mt-3 font-[family-name:var(--font-serif)] text-lg italic text-[#425259]">
                  Unrolling parchment letter…
                </p>
              </div>
            )}

            {activePdfUrl ? (
              <div className="space-y-3">
                <iframe
                  src={`${activePdfUrl}#view=FitH`}
                  title={`${REVA_PROFILE.name} — Original Resume PDF`}
                  className="h-[66vh] w-full rounded-lg border border-[#c7b08a] bg-white"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4b5a61]">
                  <span>
                    Viewing original PDF directly inside the antique letter frame.
                  </span>
                  <a
                    href={activePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#1e4a5b] underline underline-offset-4"
                  >
                    Open PDF in a full browser tab ↗
                  </a>
                </div>
              </div>
            ) : (
              pdfStatus === "missing" && (
                <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#b4894d]/50 bg-[#efe3c9] text-[#7c5c32]">
                    <FileText className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-serif)] text-2xl font-medium text-[#1e2c34]">
                    Ready for Your Original Resume PDF
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#425259]">
                    No fabricated resume text is shown here. Place your actual PDF
                    file at{" "}
                    <code className="rounded bg-[#e8dac0] px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs text-[#1e2c34]">
                      public/resume/reva-hattekar-resume.pdf
                    </code>{" "}
                    and this parchment letter will automatically embed and serve it
                    for viewing and download.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1e3a48] px-5 py-2.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[#f5ecda] transition-colors hover:bg-[#132934]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview Your Local PDF Now</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleLocalFile}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
