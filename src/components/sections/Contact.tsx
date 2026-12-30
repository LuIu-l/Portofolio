"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { TextScatter } from "@/components/ui/text-scatter";
import { Toast } from "@/components/ui/Toast";
import { iconCrossfadeVariant } from "@/lib/animations";

const GlobeWireframe = dynamic(
  () =>
    import("@/components/ui/globe-wireframe").then(
      (mod) => mod.GlobeWireframe
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full rounded-[var(--radius)] bg-card/40" />
    ),
  }
);

function FormDots() {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className="my-5 h-px w-full border-t border-dotted border-border"
    />
  );
}

export default function Contact() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("alifikhwanauladalhafidz@gmail.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage("Nama, email, dan pesan wajib diisi.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    const fullMessage = company.trim()
      ? `[Perusahaan / Instansi: ${company.trim()}]\n\n${message.trim()}`
      : message.trim();

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: fullMessage,
          honeypot,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("success");
        setShowToast(true);
        setName("");
        setCompany("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
        setErrorMessage(data.message || "Gagal mengirim pesan.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Terjadi kesalahan jaringan, coba lagi nanti.");
    }
  };

  const inputClass =
    "w-full bg-input border border-border rounded-[var(--radius)] px-4 py-2.5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring transition-colors text-base sm:text-sm";

  return (
    <section
      id="contact"
      className="container mx-auto max-w-6xl px-4 scroll-mt-24 overflow-x-clip"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">
        {/* Left Column: Contact Info + Wireframe Globe */}
        <div className="flex flex-col min-w-0">
          <div className="space-y-3">
            <TextScatter
              as="h2"
              text="Get in Touch"
              className="font-sans font-bold text-3xl sm:text-4xl tracking-tight text-foreground"
            />
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-muted-foreground">
              Terbuka untuk kolaborasi proyek web, diskusi teknis, maupun dokumentasi visual.
            </p>
          </div>

          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <a
                href="mailto:alifikhwanauladalhafidz@gmail.com"
                className="group inline-flex items-center gap-3 text-foreground hover:text-muted-foreground transition-colors min-w-0 break-words"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-border bg-card text-foreground">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <span className="font-medium break-all sm:break-words">
                  alifikhwanauladalhafidz@gmail.com
                </span>
              </a>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleCopyEmail}
                aria-label={copiedEmail ? "Email tersalin" : "Salin alamat email"}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 sm:px-2.5 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-[var(--radius)] text-xs font-medium bg-card border border-border hover:bg-accent text-foreground transition-colors active:scale-[0.97] cursor-pointer ${
                  copiedEmail ? "animate-pulse-confirm border-primary/50" : ""
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copiedEmail ? (
                    <motion.span
                      key="copied"
                      variants={iconCrossfadeVariant}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="inline-flex items-center gap-1"
                    >
                      Tersalin
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      variants={iconCrossfadeVariant}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="inline-flex items-center gap-1"
                    >
                      Salin
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </li>

            <li>
              <a
                href="https://wa.me/6283822481575"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-foreground hover:text-muted-foreground transition-colors"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-border bg-card text-foreground">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                <span className="font-medium">WhatsApp</span>
              </a>
            </li>

            <li>
              <a
                href="https://github.com/LuIu-l"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-foreground hover:text-muted-foreground transition-colors"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-border bg-card text-foreground">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                </span>
                <span className="font-medium">GitHub · LuIu-l</span>
              </a>
            </li>

            <li>
              <a
                href="https://www.instagram.com/lulu.__1_/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-foreground hover:text-muted-foreground transition-colors"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-border bg-card text-foreground">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </span>
                <span className="font-medium">@lulu.__1_</span>
              </a>
            </li>

            <li className="inline-flex items-center gap-3 text-muted-foreground">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-border bg-card text-foreground">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <span>Bandung, Indonesia</span>
            </li>
          </ul>

          {/* Wireframe Globe */}
          <div className="relative mt-8 h-52 w-full overflow-hidden rounded-[var(--radius)] border border-border bg-background">
            <GlobeWireframe
              variant="wireframesolid"
              autoRotate
              autoRotateSpeed={0.45}
              strokeWidth={0.6}
              graticuleOpacity={0.12}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent"
            />
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="rounded-[var(--radius)] border border-border bg-card p-6 sm:p-8 shadow-theme min-w-0">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground">
              Kirim Pesan
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Isi formulir di bawah ini, saya akan membalas secepatnya.
            </p>
          </div>

          <FormDots />

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden Honeypot */}
            <input
              type="text"
              name="honeypot"
              className="hidden"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                Nama Lengkap
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Nama Anda"
                required
              />
            </div>

            <div>
              <label
                htmlFor="contact-company"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                Perusahaan / Instansi (Opsional)
              </label>
              <input
                id="contact-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={inputClass}
                placeholder="Nama perusahaan atau komunitas"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="nama@email.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                Pesan
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={inputClass}
                placeholder="Ceritakan proyek atau ide yang ingin didiskusikan..."
                required
              />
            </div>

            <motion.button
              type="submit"
              disabled={status === "loading"}
              whileTap={{ scale: 0.97 }}
              className={`w-full rounded-[var(--radius)] px-5 py-3 text-sm font-semibold transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                status === "loading"
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              }`}
            >
              {status === "loading" ? "Mengirim..." : "Kirim Pesan"}
            </motion.button>

            <div aria-live="polite" className="text-center text-sm">
              {status === "success" && (
                <p className="font-medium text-foreground">
                  Pesan berhasil dikirim!
                </p>
              )}
              {status === "error" && (
                <p className="text-destructive">{errorMessage}</p>
              )}
            </div>
          </form>
        </div>
      </div>

      <Toast
        isOpen={showToast}
        message="Pesan Anda berhasil dikirim! Alif akan segera membalas."
        type="success"
        onClose={() => setShowToast(false)}
      />
    </section>
  );
}
