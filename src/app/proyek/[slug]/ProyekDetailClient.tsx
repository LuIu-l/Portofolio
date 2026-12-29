"use client";

import Link from "next/link";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { GithubProject } from "@/lib/github";
import { GlowingCard } from "@/components/ui/GlowingCard";

export default function ProyekDetailClient({ project }: { project: GithubProject }) {
  const formattedDate = new Date(project.updated_at).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <FadeInSection>
      <div className="mb-8">
        <Link href="/proyek" className="text-muted-foreground hover:text-foreground text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm mb-4 inline-block">
          &larr; Kembali ke Proyek
        </Link>
        <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 break-words">{project.name}</h1>
        <div className="flex flex-wrap gap-3 mb-6">
          {project.language && (
            <span className="px-3 py-1 bg-primary text-white text-xs font-semibold rounded-full">
              {project.language}
            </span>
          )}
          {project.fork && (
            <span className="px-3 py-1 bg-muted text-foreground/80 text-xs font-semibold rounded-full flex items-center gap-1 uppercase tracking-wider">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
              Fork
            </span>
          )}
          <span className="px-3 py-1 bg-muted text-foreground/80 text-xs font-semibold rounded-full flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            {project.stargazers_count} Stars
          </span>
          <span className="px-3 py-1 bg-muted text-muted-foreground text-xs font-semibold rounded-full">
            Diperbarui: {formattedDate}
          </span>
        </div>
        
        {project.topics && project.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {project.topics.map((topic) => (
              <span key={topic} className="px-2 py-1 border border-border text-muted-foreground text-xs rounded-md uppercase tracking-wider">
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      <GlowingCard className="p-5 sm:p-8 mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4">Deskripsi</h2>
        <p className="text-muted-foreground leading-relaxed mb-6 whitespace-pre-wrap break-words">{project.description}</p>
        
        <div className="flex flex-wrap gap-4 mt-8 pt-6 border-t border-border">
          <a
            href={project.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Lihat Repository GitHub
          </a>
          {project.homepage && (
            <a
              href={project.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-card text-foreground border border-border text-sm font-medium rounded-lg hover:bg-background hover:border-border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Live Demo
            </a>
          )}
        </div>
      </GlowingCard>
    </FadeInSection>
  );
}
