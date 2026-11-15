# Agent Context & Codebase Guidelines

File ini dan folder `.agents/skills/` bertujuan agar AI agent tidak perlu membaca seluruh file proyek berulang kali saat menerima tugas.

> Rangkuman arsitektur lengkap dan peta navigasi file ada di:
> [Portofolio/.agents/skills/selective-codebase-analysis/SKILL.md](file:///C:/Project%20pribadi/porto/Portofolio/.agents/skills/selective-codebase-analysis/SKILL.md)

---

## ⚡ Ringkasan Cepat Proyek (Porto Pro Max)
- **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lenis, pnpm.
- **Tujuan Web:** Portofolio personal Alif Ikhwan (Developer & Fotografer/Videografer).

## 📍 Petunjuk File Penting:
1. **Data konten (proyek, galeri, blog):** Langsung ke [src/lib/data/](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/data/) (`dummy.ts`, `blog.ts`).
2. **Komponen section landing page:** [src/components/sections/](file:///C:/Project%20pribadi/porto/Portofolio/src/components/sections/) (`Hero.tsx`, `About.tsx`, `Contact.tsx`).
3. **Komponen UI & Animasi:** [src/components/ui/](file:///C:/Project%20pribadi/porto/Portofolio/src/components/ui/) dan [src/lib/animations.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/animations.ts).
4. **Halaman / Routing:** [src/app/](file:///C:/Project%20pribadi/porto/Portofolio/src/app/).
5. **API Email / Form:** [src/app/api/contact/route.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/app/api/contact/route.ts).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
