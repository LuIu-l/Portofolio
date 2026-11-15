"use client";

import { FadeInSection } from "@/components/ui/FadeInSection";
import { motion } from "framer-motion";
import { staggerItem } from "@/lib/animations";
import { blogData } from "@/lib/data/dummy";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import Link from "next/link";

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 max-w-6xl py-12 pt-32">
      <FadeInSection stagger>
        <motion.h1 variants={staggerItem} className="text-4xl font-bold text-slate-900 mb-8">Semua Tulisan</motion.h1>
        <div className="grid md:grid-cols-3 gap-6">
          {blogData.map((post) => (
            <motion.div key={post.slug} variants={staggerItem}>
              <SpotlightCard showViewfinder className="h-full flex flex-col">
                <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wider">{post.date}</div>
                <h3 className="text-base font-bold text-slate-900 mb-3 leading-snug">{post.title}</h3>
                <p className="text-slate-600 text-sm mb-5 flex-grow line-clamp-3 leading-relaxed">{post.excerpt}</p>
                <Link href={`/blog/${post.slug}`} className="inline-flex items-center text-xs font-semibold text-slate-900 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded transition-colors group-hover:translate-x-1 duration-200 mt-auto">
                  Baca selengkapnya &rarr;
                </Link>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </FadeInSection>
    </div>
  );
}
