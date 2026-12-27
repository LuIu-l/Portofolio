"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Toast } from "@/components/ui/Toast";
import { iconCrossfadeVariant } from "@/lib/animations";

export default function Contact() {
  const [name, setName] = useState("");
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
    if (!name || !email || !message) {
      setErrorMessage("Semua field wajib diisi.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, honeypot }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("success");
        setShowToast(true);
        setName(""); setEmail(""); setMessage("");
      } else {
        setStatus("error");
        setErrorMessage(data.message || "Gagal mengirim pesan.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Terjadi kesalahan jaringan, coba lagi nanti.");
    }
  };

  const inputClass = "w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors text-base sm:text-sm";

  return (
    <FadeInSection id="contact" className="container mx-auto px-4 max-w-4xl scroll-mt-24">
      <div className="bg-white rounded-2xl p-5 sm:p-8 md:p-12 border border-slate-200 shadow-sm">
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-3">Punya Proyek atau Ide?</h2>
          <p className="text-slate-500">
            Yuk kolaborasi! Saya selalu terbuka untuk kesempatan baru, baik di bidang development maupun dokumentasi visual.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 text-left">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900 mb-5">Kirim Pesan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot */}
              <input type="text" name="honeypot" style={{ display: "none" }} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
              
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-slate-600 mb-1.5">Nama</label>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="John Doe" required />
              </div>
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-slate-600 mb-1.5">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="john@example.com" required />
              </div>
              <div>
                <label htmlFor="message" className="block text-xs font-medium text-slate-600 mb-1.5">Pesan</label>
                <textarea id="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} placeholder="Halo Alif..." required />
              </div>
              <motion.div whileTap={{ scale: 0.97 }}>
                <MagneticButton
                  type="submit"
                  disabled={status === "loading"}
                  className={`w-full font-medium py-3 rounded-xl text-sm shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                    status === "loading"
                      ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {status === "loading" ? "Mengirim..." : "Kirim Pesan"}
                </MagneticButton>
              </motion.div>
              
              <div aria-live="polite">
                {status === "success" && (
                  <p className="text-emerald-600 text-sm text-center font-medium">✓ Pesan berhasil dikirim!</p>
                )}
                {status === "error" && (
                  <p className="text-rose-500 text-sm text-center">{errorMessage}</p>
                )}
              </div>
            </form>
          </div>
          
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900 mb-5">Kontak Langsung</h3>
            <ul className="space-y-4">
              <li>
                <div className="flex items-center justify-between gap-2">
                  <a
                    href="mailto:alifikhwanauladalhafidz@gmail.com"
                    aria-label="Hubungi via alifikhwanauladalhafidz@gmail.com"
                    className="flex items-center gap-3 text-slate-600 hover:text-slate-900 hover:translate-x-1.5 transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-lg p-1 -ml-1 min-w-0"
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center text-base transition-all duration-200 shadow-xs shrink-0">
                      📧
                    </div>
                    <span className="text-sm font-medium truncate">alifikhwanauladalhafidz@gmail.com</span>
                  </a>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyEmail}
                    aria-label={copiedEmail ? "Email tersalin" : "Salin alamat email"}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedEmail ? (
                        <motion.span
                          key="copied"
                          variants={iconCrossfadeVariant}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="inline-flex items-center gap-1 text-emerald-700"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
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
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
                          Salin
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </li>
              {[
                { icon: "💬", label: "WhatsApp", href: "https://wa.me/6283822481575", external: true },
                { icon: "💻", label: "GitHub", href: "https://github.com/LuIu-l", external: true },
                { icon: "📷", label: "Instagram", href: "https://www.instagram.com/lulu.__1_/", external: true },
              ].map((item, idx) => (
                <li key={item.label}>
                  <a 
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    aria-label={`Hubungi via ${item.label}`}
                    style={{ transitionDelay: `${idx * 40}ms` }}
                    className="flex items-center gap-3 text-slate-600 hover:text-slate-900 hover:translate-x-1.5 transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-lg p-1 -ml-1"
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-slate-900 group-hover:text-white group-hover:rotate-6 flex items-center justify-center text-base transition-all duration-200 shadow-xs">
                      {item.icon}
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Floating Success Toast */}
      <Toast
        isOpen={showToast}
        message="Pesan Anda berhasil dikirim! Alif akan segera membalas."
        type="success"
        onClose={() => setShowToast(false)}
      />
    </FadeInSection>
  );
}
