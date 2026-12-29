"use client";

import { blogData } from "@/lib/data/dummy";
import Link from "next/link";
import { TextScatter } from "@/components/ui/text-scatter";

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 max-w-4xl py-12 pt-32">
      <TextScatter
        as="h1"
        text="Semua Tulisan"
        className="font-sans font-bold text-4xl tracking-tight text-foreground mb-10"
      />
      <div className="border-t border-b border-border divide-y divide-slate-200">
        {blogData.map((post) => (
          <article
            key={post.slug}
            className="py-7 first:pt-6 last:pb-6"
            style={{
              contentVisibility: "auto",
              containIntrinsicSize: "auto 200px",
            }}
          >
            <Link href={`/blog/${post.slug}`} className="group grid md:grid-cols-12 gap-3 md:gap-6 items-baseline">
              <time className="md:col-span-3 text-xs font-medium text-muted-foreground/80 uppercase tracking-wider">
                {post.date}
              </time>
              <div className="md:col-span-9">
                <h2 className="text-xl font-bold text-foreground group-hover:text-muted-foreground transition-colors leading-snug mb-2">
                  {post.title}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-3">
                  {post.excerpt}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                  <span>Baca selengkapnya</span>
                  <span aria-hidden="true" className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">&rarr;</span>
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
