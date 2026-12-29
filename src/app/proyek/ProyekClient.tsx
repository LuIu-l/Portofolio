"use client";

import { useState } from "react";
import Link from "next/link";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { TextScatter } from "@/components/ui/text-scatter";
import { TiltCard } from "@/components/ui/TiltCard";
import { motion } from "framer-motion";
import { staggerItem } from "@/lib/animations";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { GithubProject } from "@/lib/github";

export default function ProyekClient({ projects }: { projects: GithubProject[] }) {
  const [selectedLang, setSelectedLang] = useState<string>("Semua");

  if (!projects || projects.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-muted-foreground mb-4">Data proyek sedang tidak dapat dimuat.</p>
        <a href="https://github.com/LuIu-l" target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary transition-colors">
          Kunjungi GitHub Saya
        </a>
      </div>
    );
  }

  const languages = ["Semua", ...Array.from(new Set(projects.map((p) => p.language).filter(Boolean) as string[]))];
  const filteredProjects = selectedLang === "Semua"
    ? projects
    : projects.filter((p) => p.language === selectedLang);

  return (
    <FadeInSection stagger>
      <motion.div variants={staggerItem} className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <TextScatter
          text="Semua Proyek"
          as="h1"
          className="text-4xl font-bold text-foreground"
        />
        {languages.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bahasa pemrograman">
            {languages.map((lang) => (
              <motion.button
                key={lang}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedLang(lang)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedLang === lang
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {lang}
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>
      <div className="grid md:grid-cols-3 gap-6 group/list">
        {filteredProjects.map((proyek) => (
          <motion.div
            key={proyek.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="transition-opacity duration-200 [@media(hover:hover)]:group-hover/list:opacity-55 [@media(hover:hover)]:hover:!opacity-100"
          >
            <TiltCard className="h-full">
              <Link
                href={`/proyek/${proyek.name}`}
                className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl group"
              >
                <SpotlightCard showViewfinder className="flex flex-col h-full">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{proyek.language || "GitHub Repo"}</span>
                  {proyek.fork && (
                    <span className="px-2 py-0.5 bg-muted text-muted-foreground text-[10px] font-semibold rounded-full uppercase tracking-wider">
                      Fork
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-foreground mb-2 truncate">{proyek.name}</h3>
                <p className="text-muted-foreground text-sm mb-5 flex-grow line-clamp-3 leading-relaxed">
                  {proyek.description || ""}
                </p>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                  <div className="flex gap-1.5 items-center text-muted-foreground text-xs font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    {proyek.stargazers_count}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground group-hover:text-muted-foreground transition-colors">
                      <span>Detail Proyek</span>
                      <span aria-hidden="true" className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">&rarr;</span>
                    </span>
                  </div>
                </div>
                </SpotlightCard>
              </Link>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </FadeInSection>
  );
}
