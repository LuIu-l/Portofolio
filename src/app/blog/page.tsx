"use client";

import { blogData } from "@/lib/data/dummy";
import Link from "next/link";

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 max-w-4xl py-12 pt-32">
      <h1 className="text-4xl font-bold text-slate-900 mb-10">Semua Tulisan</h1>
      <div className="border-t border-b border-slate-200 divide-y divide-slate-200">
        {blogData.map((post) => (
          <article key={post.slug} className="py-7 first:pt-6 last:pb-6">
            <Link href={`/blog/${post.slug}`} className="group grid md:grid-cols-12 gap-3 md:gap-6 items-baseline">
              <time className="md:col-span-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
                {post.date}
              </time>
              <div className="md:col-span-9">
                <h2 className="text-xl font-bold text-slate-900 group-hover:text-slate-600 transition-colors leading-snug mb-2">
                  {post.title}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-3">
                  {post.excerpt}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900">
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
