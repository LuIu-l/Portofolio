export default function Footer() {
  return (
    <footer className="relative bg-white py-12 mt-20 overflow-hidden">
      {/* Animated separator line that expands horizontally on load */}
      <div 
        className="animate-expand-line absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-slate-300 to-transparent" 
        aria-hidden="true"
      />
      <div className="container mx-auto px-4 max-w-6xl text-center">
        <div className="flex flex-wrap items-center justify-center gap-6 mb-4 text-xs font-medium text-slate-500">
          <a href="/proyek" className="hover:text-slate-900 transition-colors">Proyek</a>
          <a href="/blog" className="hover:text-slate-900 transition-colors">Blog</a>
          <a href="/gallery" className="hover:text-slate-900 transition-colors">Gallery</a>
          <a href="/guestbook" className="hover:text-slate-900 transition-colors">Guestbook</a>
        </div>
        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} Alif Ikhwan Aulad Alhafidz. All rights reserved.
        </p>
        <p className="text-slate-400 text-xs mt-2">
          Developer yang juga punya mata fotografer.
        </p>
      </div>
    </footer>
  );
}
