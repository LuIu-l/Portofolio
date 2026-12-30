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
- **`LiquidGlassNavbar`:** Floating navbar bergaya *liquid glass* dengan *specular highlight* berbasis pointer di desktop, active state berbasis `usePathname()`, `ThemeSwitcher`, dan drawer mobile dengan animasi `AnimatePresence` + *stagger* ringan (`min-h-[44px]`).
- **Navigasi & Pengalaman Mobile:**
  - **`ScrollProgressBar` & `BackToTop`:** Indikator progres baca tipis `2px` di tepi atas layar dan tombol *Back to Top* minimalis (`scrollY > 500`, aman dari `env(safe-area-inset-bottom)`).
  - **Tap Feedback & Aksesibilitas:** Umpan balik sentuh (`active:scale-[0.98]` / `whileTap`), efek tekan *inverted* pada *Friend Links*, dukungan `prefers-reduced-motion`, dan 0 horizontal overflow di `360px`.
- **Homepage (`/`):**
  - **`PhotoPocketHero`:** Pocket 6 cetakan interaktif dengan modal *darkroom* WebGL 1 (*rub-to-develop* + *3D flip*, tombol *safe-area* ramah jempol). Di mobile, rail foto menampilkan efek *scale/opacity* berbasis posisi scroll horizontal dan indikator titik progress.
  - **Tentang Saya (`ProfileScrollStage`):** Di desktop menggunakan 2 kolom *sticky scroll* 3 tahap; di mobile menjadi mode interaktif *tap-to-cycle* / *swipe* dengan kontrol **`01 Awal`**, **`02 Fokus`**, **`03 Studio`** (`clip-path` wipe), biodata grid 2×2 kompak, dan *floating skill badges* dengan *magnetic edge-snap*.
  - **`ProjectShowcase`:** Daftar proyek horizontal dengan *floating image preview* (`lerp` `rAF`) di desktop dan feedback sentuh di mobile.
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
