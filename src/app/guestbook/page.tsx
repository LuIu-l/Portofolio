import type { Metadata } from "next";
import GuestbookClient from "./GuestbookClient";

export const metadata: Metadata = {
  title: "Guestbook",
  description: "Tinggalkan jejak, masukan, atau sekadar menyapa di buku tamu digital Alif Ikhwan.",
};

export default function GuestbookPage() {
  return (
    <div className="container mx-auto px-4 max-w-3xl py-12 pt-32 pb-24">
      <header className="mb-10">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-slate-400 mb-3">
          Buku Tamu Digital
        </p>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-4">
          Guestbook
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Tinggalkan jejak, masukan, atau sekadar menyapa — langsung tanpa login atau menggunakan akun GitHub.
        </p>
        <p className="text-xs text-slate-400 mt-2">
          Catatan: Daftar pesan untuk mode Tanpa Login dan Via GitHub tersimpan secara terpisah.
        </p>
      </header>

      <GuestbookClient />
    </div>
  );
}
