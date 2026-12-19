export function CardSkeleton({ dark = false, tall = false }) {
  const shimmer = dark ? 'skeleton-shimmer-dark' : 'skeleton-shimmer';
  return (
    <div
      className={`overflow-hidden rounded-3xl border ${
        dark ? 'border-white/10 bg-obsidian-300' : 'border-obsidian/8 bg-white'
      }`}
      aria-hidden="true"
    >
      <div className={`${tall ? 'h-80' : 'h-56'} w-full ${shimmer}`} />
      <div className="space-y-3 p-6">
        <div className={`h-3 w-24 rounded-full ${shimmer}`} />
        <div className={`h-6 w-3/4 rounded-full ${shimmer}`} />
        <div className={`h-3 w-full rounded-full ${shimmer}`} />
        <div className={`h-3 w-5/6 rounded-full ${shimmer}`} />
      </div>
    </div>
  );
}

export function PackageSkeleton() {
  return (
    <div
      className="space-y-5 rounded-3xl border border-obsidian/10 bg-white p-8"
      aria-hidden="true"
    >
      <div className="skeleton-shimmer h-5 w-24 rounded-full" />
      <div className="skeleton-shimmer h-8 w-2/3 rounded-full" />
      <div className="skeleton-shimmer h-4 w-full rounded-full" />
      <div className="skeleton-shimmer h-12 w-1/2 rounded-xl" />
      <div className="space-y-3 pt-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton-shimmer h-3.5 w-full rounded-full" />
        ))}
      </div>
      <div className="skeleton-shimmer mt-6 h-12 w-full rounded-full" />
    </div>
  );
}

export function MasonrySkeleton() {
  const heights = ['h-64', 'h-96', 'h-72', 'h-80', 'h-60', 'h-88'];
  return (
    <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3" aria-hidden="true">
      {heights.map((h, i) => (
        <div key={i} className={`break-inside-avoid overflow-hidden rounded-2xl ${h} skeleton-shimmer`} />
      ))}
    </div>
  );
}
