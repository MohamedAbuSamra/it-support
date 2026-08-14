export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="h-4 w-full max-w-lg rounded-lg bg-muted" />
      <div className="h-4 w-2/3 max-w-md rounded-lg bg-muted" />
    </div>
  )
}
