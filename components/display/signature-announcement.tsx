import type { Official } from '@/lib/types'

// Full-board flash shown for a few seconds when an official signs / is revealed,
// so the moment reads from across the room. Rendered above content, below the
// frame. Non-interactive — never blocks the board. The photo board passes
// withPhoto to show the portrait and a "Telah Hadir" label.
export function SignatureAnnouncement({
  official,
  withPhoto = false,
  label = 'Baru Menandatangani',
}: {
  official: Official | null
  withPhoto?: boolean
  label?: string
}) {
  if (!official) return null

  return (
    <div
      key={official.id}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-card/70 backdrop-blur-[2px] [animation:announceIn_500ms_ease-out]"
    >
      <div className="flex flex-col items-center px-[6cqw] text-center">
        {withPhoto && official.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={encodeURI(official.photo_url)}
            alt=""
            crossOrigin="anonymous"
            className="mb-[2cqh] h-[26cqh] w-[26cqh] rounded-full object-cover object-top ring-[0.3cqw] ring-gold shadow-[0_0_2.4cqw_var(--gold)]"
          />
        )}
        <p className="font-mono text-[0.9cqw] uppercase tracking-[0.42em] text-gold">
          {label}
        </p>
        <h2 className="mt-[1.6cqh] text-balance font-serif text-[3.4cqw] font-semibold leading-[1.05] text-foreground drop-shadow-[0_0_1.2cqw_var(--gold)]">
          {official.official_name}
        </h2>
        <div className="my-[1.4cqh] h-px w-[16cqw] bg-gold/60" />
        <p className="max-w-[56cqw] text-pretty font-serif text-[1.3cqw] italic leading-snug text-muted-foreground">
          {official.official_position}
        </p>
      </div>
    </div>
  )
}
