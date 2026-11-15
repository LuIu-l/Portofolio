---
name: selective-codebase-analysis
description: Ringkasan arsitektur codebase dan panduan navigasi cepat agar AI tidak perlu membaca seluruh file project.
---

# Selective Codebase Analysis & Summary

Skill ini berfungsi sebagai peta konteks dan rangkuman cepat codebase proyek **Porto Pro Max** agar agen AI dapat langsung menuju ke file yang relevan tanpa harus memindai seluruh direktori proyek.

---

## 📌 Ringkasan Singkat Proyek
- **Nama Proyek:** Porto Pro Max (Personal Portfolio Alif Ikhwan)
- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Framer Motion, Lenis (smooth scroll), Spline (@splinetool/react-spline)
- **Package Manager:** `pnpm`

---

## 🗺️ Peta Navigasi Cepat (Quick Index)

### 1. Halaman & Routing (`src/app/`)
| Rute / Kebutuhan | File Terkait | Fungsi Utama |
|---|---|---|
| Homepage (`/`) | [page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/page.tsx) & [HomePageClient.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/HomePageClient.tsx) | Menampilkan seksi Hero, About, Galeri, Kontak, dll. |
| Root Layout & CSS | [layout.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/layout.tsx), [globals.css](file:///C:/Project%20pribadi/porto/Portofolio/src/app/globals.css) | Metadata umum, font, styling global. |
| Blog (`/blog`, `/blog/[slug]`) | [src/app/blog/page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/blog/page.tsx), [src/app/blog/[slug]/page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/blog/[slug]/page.tsx) | Daftar artikel dan detail artikel blog. |
| Proyek (`/proyek`, `/proyek/[slug]`) | [src/app/proyek/page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/proyek/page.tsx), [src/app/proyek/[slug]/page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/proyek/[slug]/page.tsx) | Showcase portofolio proyek dan detail proyek. |
| Galeri (`/gallery`) | [src/app/gallery/page.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/app/gallery/page.tsx) | Galeri visual fotografi/videografi. |
| API Kontak | [src/app/api/contact/route.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/app/api/contact/route.ts) | Endpoint pengiriman pesan kontak via Resend. |

---

### 2. Komponen UI & Layout (`src/components/`)
| Kategori | File Kunci | Keterangan |
|---|---|---|
| **Sections** | [About.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/sections/About.tsx), [Contact.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/sections/Contact.tsx), [Hero.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/sections/Hero.tsx) | Section utama pada landing page. |
| **Layout** | [Navbar.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/layout/Navbar.tsx), [Footer.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/layout/Footer.tsx) | Navigasi atas dan footer aplikasi. |
| **Providers** | [SmoothScrollProvider.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/providers/SmoothScrollProvider.tsx) | Wrapper Lenis smooth scroll. |
| **Interactive Blocks** | [scroll-expansion-hero.tsx](file:///C:/Project%20pribadi/porto/Portofolio/src/components/blocks/scroll-expansion-hero.tsx) | Efek hero expansi saat di-scroll. |
| **UI Reusable** | `FadeInSection`, `GlowingCard`, `ImageLightbox`, `MotionLayerScroller`, `TextReveal`, `TiltCard`, `TiltFlow`, `VelocityGallery` (di `src/components/ui/`) | Animasi dan kartu visual berbasis Framer Motion. |

---

### 3. Data & Utilities (`src/lib/`)
| Direktori / File | Fungsi |
|---|---|
| [dummy.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/data/dummy.ts) | Data statis mock untuk galeri, proyek, dsb. |
| [blog.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/data/blog.ts) | Data artikel dan konten postingan blog. |
| [animations.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/animations.ts) | Varian animasi Framer Motion yang dipakai ulang. |
| [github.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/github.ts) | Logika fetch repository/aktivitas dari GitHub API. |
| [utils.ts](file:///C:/Project%20pribadi/porto/Portofolio/src/lib/utils.ts) | Helper fungsi (seperti penggabungan Tailwind `cn()`). |

---

## 🎯 Panduan untuk Agen AI
1. **Jangan baca seluruh codebase secara rekursif:** Cek tabel index di atas untuk langsung membuka file spesifik yang ingin dimodifikasi.
2. **Jika ingin mengubah konten:**
   - Konten blog/proyek/galeri ➔ langsung ke `src/lib/data/blog.ts` atau `dummy.ts`.
   - Tampilan halaman ➔ langsung ke komponen bersangkutan di `src/components/sections/` atau `src/app/`.
3. **Jika ada Next.js breaking changes warning:** Perhatikan aturan Next.js 16 di `Portofolio/AGENTS.md`.
