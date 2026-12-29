# Portofolio — Alif Ikhwan Aulad Alhafidz

Portofolio personal editorial untuk **Alif Ikhwan Aulad Alhafidz** (Developer & Fotografer).

## Tech Stack
- **Framework:** Next.js 16 (App Router) & React 19
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS v4 dengan sistem **2 Tema Light** (`graphite` default & `slate`)
- **Tipografi:** `DM Sans`, `Geist`, dan `Geist Mono` (`next/font/google`)
- **Animasi:** Framer Motion, Lenis Smooth Scroll, dan **GSAP** (`ScrollTrigger` + `@gsap/react`, diisolasi khusus di `/gallery`)
- **Backend / Integrasi:** Upstash Redis (Guestbook), Giscus (GitHub Discussions), Resend (Contact API), GitHub API (Proyek)

## Fitur Utama
- **Sistem 2 Tema & `ThemeCurtain`:** Pergantian tema **Graphite Mono (Light)** ↔ **Slate Minimal (Light)** dengan transisi tirai SVG bergelombang, anti-FOUC inline script, dan dukungan `prefers-reduced-motion`.
- **`LiquidGlassNavbar`:** Floating navbar bergaya *liquid glass* dengan *specular highlight* berbasis pointer di desktop, active state berbasis `usePathname()`, `ThemeSwitcher`, dan drawer mobile responsif (`min-h-[44px]`).
- **Homepage (`/`):**
  - **`PhotoPocketHero`:** Pocket 6 cetakan interaktif dengan modal *darkroom* WebGL 1 (*rub-to-develop* + *3D flip*).
  - **Tentang Saya:** Layout editorial 2 kolom (biodata, organisasi, pencapaian, keahlian, dan foto profil 4:5).
  - **`ProjectShowcase`:** Daftar proyek horizontal dengan *floating image preview* (`lerp` `rAF`) di desktop.
  - **Blog, Friend Links, & Kontak:** Layout editorial lebar, bar friend links horizontal tipis, dan form kontak fungsional.
- **Galeri (`/gallery`):**
  - **`ScrollGallery`:** Intro *strip-mask reveal* berbasis GSAP `ScrollTrigger`.
  - **`MorphGallery`:** Grid foto interaktif WebGL 2 (*duotone* → warna penuh saat hover, morph ke layar penuh, navigasi Prev/Next/keyboard/swipe, fallback lightbox otomatis).
- **Guestbook (`/guestbook`):** Dual-Mode (Tanpa Login via Upstash Redis & Via GitHub Giscus), Mode Pemilik, badge, dan tombol Hapus.
- **Halaman 404:** *Camera Viewfinder* selaras dengan token tema aktif.

## Menjalankan Secara Lokal
```bash
pnpm install
pnpm dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.
