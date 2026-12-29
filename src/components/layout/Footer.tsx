import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative bg-card py-12 mt-20 overflow-hidden border-t border-border">
      {/* Animated separator line that expands horizontally on load */}
      <div
        className="animate-expand-line absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-border to-transparent"
        aria-hidden="true"
      />
      <div className="container mx-auto px-4 max-w-6xl text-center">
        <div className="flex flex-wrap items-center justify-center gap-6 mb-4 text-xs font-medium text-muted-foreground">
          <Link href="/proyek" className="hover:text-foreground transition-colors">Proyek</Link>
          <Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link>
          <Link href="/gallery" className="hover:text-foreground transition-colors">Gallery</Link>
          <Link href="/guestbook" className="hover:text-foreground transition-colors">Guestbook</Link>
        </div>
        <p className="text-muted-foreground text-sm">
          &copy; {new Date().getFullYear()} Alif Ikhwan Aulad Alhafidz. All rights reserved.
        </p>
        <p className="text-muted-foreground/80 text-xs mt-2">
          Developer yang juga punya mata fotografer.
        </p>
      </div>
    </footer>
  );
}
