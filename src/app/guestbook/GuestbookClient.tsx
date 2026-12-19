"use client";

import Giscus from "@giscus/react";

const REPO = (process.env.NEXT_PUBLIC_GISCUS_REPO || "LuIu-l/Portofolio") as `${string}/${string}`;
const REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || "";
const CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || "General";
const CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || "";

export default function GuestbookClient() {
  const isConfigured = Boolean(REPO_ID && CATEGORY_ID);

  if (!isConfigured) {
    return (
      <div className="border border-slate-200 rounded-xl p-6 sm:p-8 bg-white">
        <p className="text-sm font-semibold text-slate-900 mb-2">
          Guestbook sedang menunggu konfigurasi Giscus
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Tambahkan <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_REPO_ID</code> dan{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">NEXT_PUBLIC_GISCUS_CATEGORY_ID</code> pada{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.env.local</code> untuk mengaktifkan komentar berbasis GitHub Discussions.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 pt-8">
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
  );
}
