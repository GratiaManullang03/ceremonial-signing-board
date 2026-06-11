import type { Official } from '@/lib/types'

export function SignatureBlock({ official }: { official: Official }) {
  return (
    <div className="flex flex-col items-center justify-end">
      {/* Signature area */}
      <div className="relative flex h-[2.8cqh] w-full items-end justify-center">
        {official.is_signed && official.signature_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={official.signature_url || '/placeholder.svg'}
            alt={`Tanda tangan ${official.official_name}`}
            crossOrigin="anonymous"
            className="max-h-[2.8cqh] w-auto max-w-[90%] object-contain pb-[0.2cqh] [animation:fadeInSig_700ms_ease-out]"
          />
        ) : null}
      </div>
      {/* Signature line */}
      <div className="h-px w-[88%] bg-foreground/55" />
      {/* Position */}
      <p className="mt-[0.4cqh] line-clamp-2 max-w-full px-[0.3cqw] text-center font-serif text-[0.7cqw] font-semibold leading-tight text-foreground">
        {official.official_position}
      </p>
      {/* Name */}
      <p className="mt-[0.08cqh] line-clamp-1 max-w-full px-[0.3cqw] text-center font-mono text-[0.58cqw] uppercase tracking-[0.1em] text-muted-foreground">
        {official.official_name}
      </p>
    </div>
  )
}
