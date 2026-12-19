"use client";

import { useState, useEffect } from "react";
import Giscus from "@giscus/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

const REPO = (process.env.NEXT_PUBLIC_GISCUS_REPO || "LuIu-l/Portofolio") as `${string}/${string}`;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || "";
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || "";

function formatDateId(iso: string) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function GuestbookClient() {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<"custom" | "github">("custom");

  // Custom Redis Guestbook state
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isGiscusConfigured = Boolean(REPO_ID && CATEGORY_ID);

  useEffect(() => {
    let cancelled = false;
    async function loadEntries() {
      try {
        const res = await fetch("/api/guestbook");
        const data = await res.json();
        if (!cancelled) {
          setConfigured(Boolean(data.configured));
          setEntries(Array.isArray(data.entries) ? data.entries : []);
        }
      } catch {
        if (!cancelled) {
          setConfigured(false);
        }
      }
    }
    loadEntries();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setFeedback({ type: "error", text: "Nama harus terdiri dari 2 hingga 50 karakter." });
      return;
    }
    if (trimmedMessage.length < 3 || trimmedMessage.length > 300) {
      setFeedback({ type: "error", text: "Pesan harus terdiri dari 3 hingga 300 karakter." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          message: trimmedMessage,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || "Gagal mengirim pesan." });
        return;
      }

      if (data.entry) {
        setEntries((prev) => [data.entry, ...prev]);
      }
      setName("");
      setMessage("");
      setFeedback({ type: "success", text: "Terima kasih! Pesan Anda sudah ditambahkan." });
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan. Coba lagi nanti." });
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: { id: "custom" | "github"; label: string }[] = [
    { id: "custom", label: "Tanpa Login" },
    { id: "github", label: "Via GitHub" },
  ];

  return (
    <div>
      {/* Editorial Tab Switcher */}
      <div
        role="tablist"
        aria-label="Pilih mode guestbook"
        className="flex border-b border-slate-200 mb-8 gap-6"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-sm font-semibold transition-colors cursor-pointer focus:outline-none ${
                isActive ? "text-slate-900" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : "guestbook-tab-indicator"}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-900"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "custom" ? (
          <motion.div
            key="custom-tab"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {configured === null ? (
              <div className="py-8 text-sm text-slate-400">Memuat buku tamu...</div>
            ) : !configured ? (
              <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-white">
                <p className="text-sm font-semibold text-slate-900 mb-2">
                  Guestbook Tanpa Login belum dikonfigurasi
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Hubungkan database Upstash Redis dengan menambahkan{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_URL</code> dan{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_TOKEN</code> pada{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.env.local</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {/* Minimalist Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Hidden Honeypot */}
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div>
                    <label htmlFor="gb-name" className="block text-xs font-medium text-slate-600 mb-1.5">
                      Nama
                    </label>
                    <input
                      id="gb-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={50}
                      placeholder="Nama Anda"
                      required
                      className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors text-sm"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="gb-message" className="block text-xs font-medium text-slate-600">
                        Pesan
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {message.length}/300
                      </span>
                    </div>
                    <textarea
                      id="gb-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={300}
                      placeholder="Tulis sapaan, masukan, atau jejak..."
                      required
                      className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors text-sm"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                      className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        submitting
                          ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {submitting ? "Mengirim..." : "Kirim Pesan"}
                    </motion.button>

                    <div aria-live="polite" className="text-xs">
                      {feedback && (
                        <p className={feedback.type === "success" ? "text-emerald-700 font-medium" : "text-rose-600"}>
                          {feedback.text}
                        </p>
                      )}
                    </div>
                  </div>
                </form>

                {/* Editorial Message List */}
                <div className="border-t border-slate-200 divide-y divide-slate-200">
                  {entries.length === 0 ? (
                    <p className="py-8 text-sm text-slate-500 text-center">
                      Belum ada pesan. Jadilah yang pertama menulis di buku tamu!
                    </p>
                  ) : (
                    entries.map((entry) => (
                      <article key={entry.id} className="py-5">
                        <div className="flex items-baseline justify-between gap-4 mb-1.5">
                          <h3 className="text-sm font-bold text-slate-900">{entry.name}</h3>
                          <time className="text-[11px] font-mono text-slate-400 shrink-0">
                            {formatDateId(entry.createdAt)}
                          </time>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {entry.message}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="github-tab"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {!isGiscusConfigured ? (
              <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-white">
                <p className="text-sm font-semibold text-slate-900 mb-2">
                  Guestbook GitHub sedang menunggu konfigurasi Giscus
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tambahkan <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_REPO_ID</code> dan{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_CATEGORY_ID</code> pada{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.env.local</code> untuk mengaktifkan komentar berbasis GitHub Discussions.
                </p>
              </div>
            ) : (
              <Giscus
                id="guestbook-comments"
                repo={REPO}
                repoId={REPO_ID}
                category={CATEGORY}
                categoryId={CATEGORY_ID}
                mapping="pathname"
                strict="0"
                reactionsEnabled="1"
                emitMetadata="0"
                inputPosition="top"
                theme="light"
                lang="id"
                loading="lazy"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
