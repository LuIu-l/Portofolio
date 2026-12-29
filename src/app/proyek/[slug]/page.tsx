import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getGithubProject } from "@/lib/github";
import { TextScatter } from "@/components/ui/text-scatter";
import { ProjectComments } from "@/components/blocks/ProjectComments";

/**
 * Override opsional untuk screenshot lokal (mis. "/images/projects/sppg-sistem.webp")
 * dan daftar tech stack tambahan jika data dari GitHub API kurang lengkap.
 */
const PROJECT_SCREENSHOTS: Record<string, string> = {
  "Sppg-sistem": "/images/projects/sppg.webp",
  "Pantau-dana": "/images/projects/pantau dana.webp",
  komunitasai: "/images/projects/komunitas.webp",
};

const PROJECT_TECH_OVERRIDES: Record<string, string[]> = {
  "Sppg-sistem": ["Blade", "PHP", "CSS", "JavaScript"],
  "Pantau-dana": ["Vue", "JavaScript", "CSS", "HTML"],
  komunitasai: [
    "TypeScript",
    "PLpgSQL",
    "Batchfile",
    "CSS",
    "HTML",
    "JavaScript",
    "Dockerfile",
  ],
};

export async function generateStaticParams() {
  return [
    { slug: "Sppg-sistem" },
    { slug: "Pantau-dana" },
    { slug: "komunitasai" },
  ];
}

export default async function ProyekDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const project = await getGithubProject(resolvedParams.slug);

  if (!project) {
    notFound();
  }

  const slug = resolvedParams.slug;
  const screenshot = PROJECT_SCREENSHOTS[slug] ?? null;

  const techSet = new Set<string>();
  const overrides = PROJECT_TECH_OVERRIDES[slug];
  if (overrides && overrides.length > 0) {
    overrides.forEach((t) => techSet.add(t));
  } else {
    if (project.language) techSet.add(project.language);
    project.topics.forEach((topic) => techSet.add(topic));
  }
  const techStack = Array.from(techSet);

  const formattedTitle = project.name.replace(/-/g, " ");

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 pt-28 sm:pt-32">
      {/* 1. Navigasi Kembali */}
      <Link
        href="/proyek"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke Proyek</span>
      </Link>

      {/* 2. Header Proyek */}
      <header className="mb-8">
        <TextScatter
          as="h1"
          text={formattedTitle}
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground break-words"
        />
        {techStack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
            {techStack.map((tech) => (
              <li
                key={tech}
                className="bg-secondary text-secondary-foreground border border-border text-xs font-mono px-3 py-1 rounded-[calc(var(--radius)-2px)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* 3. Screenshot Web (Full Width) */}
      <div className="w-full aspect-[16/9] sm:aspect-[16/10] overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-theme relative">
        {screenshot ? (
          <Image
            src={screenshot}
            alt={`Preview screenshot ${formattedTitle}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-card p-6 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Preview Proyek
            </span>
            <p className="text-lg sm:text-xl font-semibold text-foreground break-words max-w-md">
              {formattedTitle}
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Screenshot belum ditambahkan untuk proyek ini.
            </p>
          </div>
        )}
      </div>

      {/* 4. Grid 2 Kolom: Deskripsi (~70%) & Tombol Aksi (~30%) */}
      <section className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8 items-start mt-8">
        <div className="text-foreground/90 leading-relaxed space-y-4 break-words min-w-0">
          <p className="text-base sm:text-lg leading-relaxed">
            {project.description}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Repositori ini memuat kode sumber dan dokumentasi pengembangan proyek{" "}
            <strong className="font-semibold text-foreground">{project.name}</strong>.
          </p>
        </div>

        <aside className="flex flex-col gap-3 md:sticky md:top-24">
          {project.homepage ? (
            <a
              href={project.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Live demo</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <path d="M7 7h10v10" />
                <path d="M7 17 17 7" />
              </svg>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center rounded-[var(--radius)] bg-muted text-muted-foreground border border-border px-5 py-3 text-sm font-semibold cursor-not-allowed"
            >
              Demo belum tersedia
            </button>
          )}

          <a
            href={project.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-card text-foreground border border-border px-5 py-3 text-sm font-semibold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Repo</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
        </aside>
      </section>

      {/* 5. Section Komentar */}
      <section className="mt-14 pt-10 border-t border-border">
        <TextScatter
          as="h2"
          text="Komentar"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-6"
        />
        <ProjectComments slug={slug} />
      </section>
    </div>
  );
}
