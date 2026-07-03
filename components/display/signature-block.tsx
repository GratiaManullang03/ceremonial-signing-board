import type { Official } from '@/lib/types'

export function SignatureBlock({ official }: { official: Official }) {
  // Sizes are cell-relative: cqw = 1% of the cell width (cell is a container).
  return (
    <div className="flex flex-col items-center justify-end">
      {/* Signature area */}
      <div className="relative flex h-[42cqw] w-full items-end justify-center">
        {official.is_signed && official.signature_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={official.signature_url || '/placeholder.svg'}
            alt={`Tanda tangan ${official.official_name}`}
            crossOrigin="anonymous"
            className="max-h-[42cqw] w-auto max-w-[90%] object-contain pb-[2cqw] [animation:fadeInSig_700ms_ease-out]"
          />
        ) : null}
      </div>
      {/* Signature line */}
      <div className="h-px w-[88%] bg-foreground/55" />
      {/* Position */}
      <p className="mt-[4cqw] line-clamp-2 max-w-full text-center font-serif text-[9.5cqw] font-semibold leading-tight text-foreground">
        {official.official_position}
      </p>
      {/* Name */}
      <p className="mt-[1.5cqw] line-clamp-1 max-w-full text-center font-mono text-[7cqw] uppercase tracking-[0.06em] text-muted-foreground">
        {official.official_name}
      </p>
    </div>
  )
}
