type SkeletonProps = {
  className: string
}

export function SkeletonBlock({ className }: SkeletonProps) {
  return <div className={`animate-pulse rounded-[1.75rem] bg-heading/10 ${className}`} />
}

export function BasePageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <main className="site-shell flex min-h-screen flex-col">
      <div
        aria-hidden
        className="site-grid-overlay pointer-events-none fixed inset-0 -z-10 opacity-40"
      />
      <div className="relative z-10">
        <header className="px-4 pt-4 sm:px-6 lg:px-10 xl:px-12">
          <SkeletonBlock className="mx-auto h-16 w-full site-width rounded-[2rem]" />
        </header>
        {children}
        <footer className="px-4 pb-8 pt-10 sm:px-6 lg:px-10 xl:px-12">
          <SkeletonBlock className="mx-auto h-52 w-full site-width rounded-[2rem]" />
        </footer>
      </div>
    </main>
  )
}
