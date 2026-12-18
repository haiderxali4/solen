import { LogoMark } from '@/components/ui/logo'

export default function StoreLoading() {
  return (
    <div
      className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 bg-solen-off-white"
      role="status"
      aria-label="Loading THRIFTKICKS"
    >
      <div className="tk-pulse-subtle">
        <LogoMark size="lg" variant="dark" />
      </div>
      <span className="font-ui text-[10px] uppercase tracking-[0.26em] text-solen-grey">
        Loading
      </span>
    </div>
  )
}
