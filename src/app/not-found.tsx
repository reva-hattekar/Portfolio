import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-abyss px-6 text-center text-pearl">
      <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.2em] text-seafoam">
        404 · Uncharted Waters
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-serif)] text-4xl font-light text-pearl sm:text-5xl">
        Nothing rests at these coordinates.
      </h1>
      <p className="mt-4 max-w-md text-sm text-mist">
        Return to the sunlit shoreline or browse the complete portfolio index
        below the surface.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-lantern px-6 py-2.5 text-sm font-semibold text-abyss hover:opacity-90"
        >
          Return to the Shore
        </Link>
        <Link
          href="/#portfolio-index"
          className="rounded-full border border-seafoam/40 px-6 py-2.5 text-sm text-pearl hover:border-lantern"
        >
          Portfolio Index
        </Link>
      </div>
    </main>
  );
}
