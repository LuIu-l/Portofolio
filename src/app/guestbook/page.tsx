import type { Metadata } from "next";
import GuestbookClient from "./GuestbookClient";
import { TextScatter } from "@/components/ui/text-scatter";
import { SlideUpText } from "@/components/ui/slide-up-text";

export const metadata: Metadata = {
  title: "Guestbook",
  description: "Tinggalkan jejak, masukan, atau sekadar menyapa di buku tamu digital Alif Ikhwan.",
};

export default function GuestbookPage() {
  return (
    <div className="container mx-auto px-4 max-w-3xl py-12 pt-32 pb-24">
      <header className="mb-10">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground/80 mb-3">
          <SlideUpText inView once={false} split="words" stagger={0.03}>
            Buku Tamu Digital
          </SlideUpText>
        </p>
        <TextScatter
          as="h1"
          text="Guestbook"
          className="text-4xl font-bold text-foreground tracking-tight mb-4"
        />
        <p className="text-muted-foreground text-base leading-relaxed">
          <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.08}>
            Tinggalkan jejak, masukan, atau sekadar menyapa — langsung tanpa login atau menggunakan akun GitHub.
          </SlideUpText>
        </p>
        <p className="text-xs text-muted-foreground/80 mt-2">
          <SlideUpText inView once={false} split="words" stagger={0.03} delay={0.12}>
            Catatan: Daftar pesan untuk mode Tanpa Login dan Via GitHub tersimpan secara terpisah.
          </SlideUpText>
        </p>
      </header>

      <GuestbookClient />
    </div>
  );
}
