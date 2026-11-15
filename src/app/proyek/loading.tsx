export default function Loading() {
  return (
    <div className="container mx-auto px-4 max-w-6xl py-12 pt-32">
      <div>
        <div className="h-10 bg-slate-200 rounded w-64 mb-8 animate-shimmer"></div>
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-60 bg-slate-200/80 rounded-2xl animate-shimmer p-6 flex flex-col justify-end space-y-3">
              <div className="h-5 bg-slate-300/60 rounded w-3/4"></div>
              <div className="h-4 bg-slate-300/40 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
