function SkeletonPage() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse p-4">
      <div className="mb-4 h-8 w-1/3 rounded bg-brand-100" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-40 rounded-xl bg-brand-100" />
        ))}
      </div>
    </div>
  )
}

export default SkeletonPage
