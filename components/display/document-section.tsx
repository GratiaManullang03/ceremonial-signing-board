import type { CeremonyEvent } from '@/lib/types'

export function DocumentSection({ event }: { event: CeremonyEvent }) {
  const paragraphs = event.document_content
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <section className="mx-auto max-w-[64cqw]">
      {paragraphs.map((paragraph, index) => (
        <p
          key={index}
          className="text-pretty text-center font-serif text-[0.96cqw] leading-[1.5] text-foreground/90 [&:not(:first-child)]:mt-[0.7cqh]"
        >
          {paragraph}
        </p>
      ))}
    </section>
  )
}
