"use client";

import { useState, useEffect } from "react";
import Giscus from "@giscus/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface GuestbookReply {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  isAuthor?: boolean;
}

interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  isAuthor?: boolean;
  replies?: GuestbookReply[];
}

const REPO = (process.env.NEXT_PUBLIC_GISCUS_REPO || "LuIu-l/Portofolio") as `${string}/${string}`;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || "";
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || "";
const ADMIN_STORAGE_KEY = "guestbook_admin_key";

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

function AuthorBadge() {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase bg-amber-100 text-amber-900 border border-amber-300/80">
      Raja Jawa
    </span>
  );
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

  // Owner Mode ("Raja Jawa") state
  const [showOwnerInput, setShowOwnerInput] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [ownerActive, setOwnerActive] = useState(false);

  // 1-Level Reply state
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyName, setReplyName] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [replyWebsite, setReplyWebsite] = useState(""); // honeypot
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);

  // Owner Delete state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isGiscusConfigured = Boolean(REPO_ID && CATEGORY_ID);
  const effectiveAdminKey = adminKey.trim();
  const isOwnerMode = ownerActive || effectiveAdminKey.length > 0;

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedKey = sessionStorage.getItem(ADMIN_STORAGE_KEY);
        if (savedKey) {
          setAdminKey(savedKey);
          setOwnerActive(true);
        }
      } catch {
        // sessionStorage unavailable
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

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

  const handleSaveAdminKey = () => {
    const trimmed = adminKey.trim();
    if (!trimmed) return;
    try {
      sessionStorage.setItem(ADMIN_STORAGE_KEY, trimmed);
    } catch {
      // ignore
    }
    setOwnerActive(true);
    setShowOwnerInput(false);
  };

  const handleClearAdminKey = () => {
    try {
      sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setAdminKey("");
    setOwnerActive(false);
    setShowOwnerInput(false);
  };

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
          ...(ownerActive && adminKey ? { adminKey } : {}),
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

  const handleReplySubmit = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    setReplyFeedback(null);

    const trimmedName = replyName.trim();
    const trimmedMessage = replyMessage.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setReplyFeedback("Nama harus terdiri dari 2 hingga 50 karakter.");
      return;
    }
    if (trimmedMessage.length < 3 || trimmedMessage.length > 300) {
      setReplyFeedback("Balasan harus terdiri dari 3 hingga 300 karakter.");
      return;
    }

    setReplySubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          message: trimmedMessage,
          website: replyWebsite,
          parentId,
          ...(ownerActive && adminKey ? { adminKey } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setReplyFeedback(data.message || "Gagal mengirim balasan.");
        return;
      }

      if (data.reply) {
        setEntries((prev) =>
          prev.map((item) =>
            item.id === parentId
              ? { ...item, replies: [...(item.replies || []), data.reply] }
              : item
          )
        );
      }
      setReplyName("");
      setReplyMessage("");
      setReplyWebsite("");
      setReplyingTo(null);
    } catch {
      setReplyFeedback("Terjadi kesalahan jaringan. Coba lagi nanti.");
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleDelete = async (id: string, parentId?: string) => {
    if (!effectiveAdminKey) return;
    setDeletingId(id);
    setFeedback(null);

    try {
      const params = new URLSearchParams({ id });
      if (parentId) params.set("parentId", parentId);

      const res = await fetch(`/api/guestbook?${params.toString()}`, {
        method: "DELETE",
        headers: {
          "x-admin-key": effectiveAdminKey,
        },
      });
      const data = await res.json();

      if (res.status === 401) {
        setFeedback({ type: "error", text: data.message || "Kunci Mode Pemilik salah." });
        setConfirmDeleteId(null);
        return;
      }

      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.message || "Gagal menghapus pesan." });
        return;
      }

      if (parentId) {
        setEntries((prev) =>
          prev.map((item) =>
            item.id === parentId
              ? { ...item, replies: (item.replies || []).filter((r) => r.id !== id) }
              : item
          )
        );
      } else {
        setEntries((prev) => prev.filter((item) => item.id !== id));
      }
      setConfirmDeleteId(null);
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat menghapus." });
    } finally {
      setDeletingId(null);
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
        className="flex border-b border-border mb-8 gap-6"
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
                isActive ? "text-foreground" : "text-muted-foreground/80 hover:text-foreground/80"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : "guestbook-tab-indicator"}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-primary"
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
              <div className="py-8 text-sm text-muted-foreground/80">Memuat buku tamu...</div>
            ) : !configured ? (
              <div className="border border-border rounded-xl p-6 sm:p-8 bg-card">
                <p className="text-sm font-semibold text-foreground mb-2">
                  Guestbook Tanpa Login belum dikonfigurasi
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Hubungkan database Upstash Redis dengan menambahkan{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_URL</code> dan{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_TOKEN</code> pada{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">.env.local</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {/* Minimalist Main Form */}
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
                    <label htmlFor="gb-name" className="block text-xs font-medium text-muted-foreground mb-1.5">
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
                      className="w-full bg-card border border-border rounded-lg px-4 py-2.5 text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-ring transition-colors text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="gb-message" className="block text-xs font-medium text-muted-foreground">
                        Pesan
                      </label>
                      <span className="text-[11px] font-mono text-muted-foreground/80">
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
                      className="w-full bg-card border border-border rounded-lg px-4 py-2.5 text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-ring transition-colors text-base sm:text-sm"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                        className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          submitting
                            ? "bg-slate-300 text-muted-foreground cursor-not-allowed"
                            : "bg-primary hover:bg-primary text-white"
                        }`}
                      >
                        {submitting ? "Mengirim..." : "Kirim Pesan"}
                      </motion.button>

                      {/* Subtle Owner Mode Trigger */}
                      {ownerActive ? (
                        <div className="inline-flex items-center gap-2 text-[11px] text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded">
                          <span className="font-medium">Mode Pemilik aktif</span>
                          <button
                            type="button"
                            onClick={handleClearAdminKey}
                            className="underline hover:text-foreground cursor-pointer"
                          >
                            Keluar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowOwnerInput((prev) => !prev)}
                          className="text-[11px] text-muted-foreground/80 hover:text-muted-foreground transition-colors cursor-pointer"
                        >
                          Mode Pemilik
                        </button>
                      )}
                    </div>

                    <div aria-live="polite" className="text-xs">
                      {feedback && (
                        <p className={feedback.type === "success" ? "text-emerald-700 font-medium" : "text-rose-600"}>
                          {feedback.text}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Hidden-by-default Owner Key Input */}
                  {showOwnerInput && !ownerActive && (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="password"
                        value={adminKey}
                        onChange={(e) => setAdminKey(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveAdminKey();
                          }
                        }}
                        placeholder="Masukkan kunci pemilik..."
                        aria-label="Kunci Mode Pemilik"
                        className="w-full max-w-xs bg-card border border-border rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:border-slate-900"
                      />
                      <button
                        type="button"
                        onClick={handleSaveAdminKey}
                        className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary cursor-pointer"
                      >
                        Aktifkan
                      </button>
                    </div>
                  )}
                </form>

                {/* Editorial Message List */}
                <div className="border-t border-border divide-y divide-slate-200">
                  {entries.length === 0 ? (
                    <p className="py-8 text-sm text-muted-foreground text-center">
                      Belum ada pesan. Jadilah yang pertama menulis di buku tamu!
                    </p>
                  ) : (
                    entries.map((entry) => {
                      const replies = entry.replies || [];
                      const isReplying = replyingTo === entry.id;

                      return (
                        <article key={entry.id} className="py-5 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <h3 className="text-sm font-bold text-foreground break-words">{entry.name}</h3>
                              {entry.isAuthor && <AuthorBadge />}
                            </div>
                            <time className="text-[11px] font-mono text-muted-foreground/80 shrink-0">
                              {formatDateId(entry.createdAt)}
                            </time>
                          </div>

                          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                            {entry.message}
                          </p>

                          <div className="mt-2.5 flex items-center gap-4 flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyFeedback(null);
                                setReplyingTo(isReplying ? null : entry.id);
                              }}
                              className="text-xs font-medium text-muted-foreground/80 hover:text-foreground transition-colors cursor-pointer"
                            >
                              {isReplying
                                ? "Batal"
                                : replies.length > 0
                                  ? `Balas (${replies.length})`
                                  : "Balas"}
                            </button>

                            {isOwnerMode && (
                              confirmDeleteId === entry.id ? (
                                <span className="inline-flex items-center gap-2 text-xs">
                                  <span className="text-muted-foreground">Yakin?</span>
                                  <button
                                    type="button"
                                    disabled={deletingId === entry.id}
                                    onClick={() => handleDelete(entry.id)}
                                    className="font-semibold text-rose-600 hover:text-rose-700 cursor-pointer disabled:opacity-50"
                                  >
                                    {deletingId === entry.id ? "..." : "Ya"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(entry.id)}
                                  className="text-xs font-medium text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                                >
                                  Hapus
                                </button>
                              )
                            )}
                          </div>

                          {/* Inline 1-Level Reply Form */}
                          {isReplying && (
                            <form
                              onSubmit={(e) => handleReplySubmit(e, entry.id)}
                              className="mt-4 pl-3 sm:pl-4 border-l-2 border-border space-y-3"
                            >
                              <input
                                type="text"
                                name="website"
                                value={replyWebsite}
                                onChange={(e) => setReplyWebsite(e.target.value)}
                                tabIndex={-1}
                                autoComplete="off"
                                aria-hidden="true"
                                className="hidden"
                              />
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  value={replyName}
                                  onChange={(e) => setReplyName(e.target.value)}
                                  maxLength={50}
                                  placeholder="Nama Anda"
                                  required
                                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-base sm:text-xs text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:border-slate-900"
                                />
                              </div>
                              <div>
                                <textarea
                                  rows={2}
                                  value={replyMessage}
                                  onChange={(e) => setReplyMessage(e.target.value)}
                                  maxLength={300}
                                  placeholder="Tulis balasan..."
                                  required
                                  className="w-full bg-card border border-border rounded-lg px-3 py-2 text-base sm:text-xs text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:border-slate-900"
                                />
                                <div className="flex items-center justify-between mt-2 gap-2">
                                  <div className="flex items-center gap-2">
                                    <motion.button
                                      type="submit"
                                      disabled={replySubmitting}
                                      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                                      className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary text-white text-xs font-semibold transition-colors cursor-pointer disabled:bg-slate-300"
                                    >
                                      {replySubmitting ? "Mengirim..." : "Kirim Balasan"}
                                    </motion.button>
                                    <button
                                      type="button"
                                      onClick={() => setReplyingTo(null)}
                                      className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                  <span className="text-[11px] font-mono text-muted-foreground/80">
                                    {replyMessage.length}/300
                                  </span>
                                </div>
                                {replyFeedback && (
                                  <p className="text-xs text-rose-600 mt-1.5">{replyFeedback}</p>
                                )}
                              </div>
                            </form>
                          )}

                          {/* 1-Level Replies List */}
                          {replies.length > 0 && (
                            <div className="mt-4 pl-3 sm:pl-4 border-l border-border space-y-3">
                              {replies.map((reply) => (
                                <div key={reply.id} className="pt-1 min-w-0">
                                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1">
                                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                                      <span className="text-xs font-bold text-foreground break-words">
                                        {reply.name}
                                      </span>
                                      {reply.isAuthor && <AuthorBadge />}
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                      {isOwnerMode && (
                                        confirmDeleteId === reply.id ? (
                                          <span className="inline-flex items-center gap-1.5 text-[11px]">
                                            <span className="text-muted-foreground">Yakin?</span>
                                            <button
                                              type="button"
                                              disabled={deletingId === reply.id}
                                              onClick={() => handleDelete(reply.id, entry.id)}
                                              className="font-semibold text-rose-600 hover:text-rose-700 cursor-pointer disabled:opacity-50"
                                            >
                                              {deletingId === reply.id ? "..." : "Ya"}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setConfirmDeleteId(null)}
                                              className="text-muted-foreground hover:text-foreground cursor-pointer"
                                            >
                                              Batal
                                            </button>
                                          </span>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteId(reply.id)}
                                            className="text-[11px] font-medium text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                                          >
                                            Hapus
                                          </button>
                                        )
                                      )}
                                      <time className="text-[10px] font-mono text-muted-foreground/80">
                                        {formatDateId(reply.createdAt)}
                                      </time>
                                    </div>
                                  </div>
                                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                                    {reply.message}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </article>
                      );
                    })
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
              <div className="border border-border rounded-xl p-6 sm:p-8 bg-card">
                <p className="text-sm font-semibold text-foreground mb-2">
                  Guestbook GitHub sedang menunggu konfigurasi Giscus
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Tambahkan <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_REPO_ID</code> dan{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_CATEGORY_ID</code> pada{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">.env.local</code> untuk mengaktifkan komentar berbasis GitHub Discussions.
                </p>
              </div>
            ) : (
              <div data-lenis-prevent className="relative z-10 touch-auto overflow-x-auto">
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
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
