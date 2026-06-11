import type { CeremonyLogo } from '@/lib/types'

export function LogoBar({ logos }: { logos: CeremonyLogo[] }) {
  return (
    <div className="flex w-full items-center justify-center gap-[1.4cqw] px-[4cqw]">
      {logos.map((logo) =>
        logo.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={logo.id}
            src={logo.image_url}
            alt={logo.label}
            title={logo.label}
            className="h-[3.8cqw] w-[3.8cqw] object-contain"
            crossOrigin="anonymous"
          />
        ) : (
          <div
            key={logo.id}
            className="flex h-[3.8cqw] w-[3.8cqw] items-center justify-center rounded-full border border-foreground/15"
            title={logo.label}
          >
            <span className="font-mono text-[0.55cqw] text-foreground/20">
              {logo.display_order}
            </span>
          </div>
        ),
      )}
    </div>
  )
}
