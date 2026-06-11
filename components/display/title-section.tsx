import type { CeremonyEvent } from '@/lib/types'

function formatDate(iso: string): string {
  try {
    const date = new Date(iso + 'T00:00:00')
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return iso
  }
}

export function TitleSection({ event }: { event: CeremonyEvent }) {
  return (
    <header className="flex flex-col items-center text-center">
      <p className="font-mono text-[0.78cqw] uppercase tracking-[0.42em] text-accent">
        Republik Indonesia
      </p>
      <h1 className="mt-[1.4cqh] max-w-[72cqw] text-balance font-serif text-[2.9cqw] font-semibold leading-[1.08] tracking-tight text-foreground">
        {event.title}
      </h1>
      <p className="mt-[1cqh] max-w-[58cqw] text-pretty font-serif text-[1.18cqw] italic leading-snug text-muted-foreground">
        {event.subtitle}
      </p>
      <div className="mt-[1.4cqh] flex items-center gap-[2cqw] font-mono text-[0.82cqw] uppercase tracking-[0.22em] text-foreground/80">
        <span>{formatDate(event.ceremony_date)}</span>
        <span aria-hidden className="text-accent">
          &#9670;
        </span>
        <span>{event.ceremony_location}</span>
      </div>
    </header>
  )
}
