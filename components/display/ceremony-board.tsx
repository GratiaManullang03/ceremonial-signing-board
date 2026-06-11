'use client'

import { useCeremony } from '@/lib/hooks/use-ceremony'
import { LogoBar } from './logo-bar'
import { TitleSection } from './title-section'
import { DocumentSection } from './document-section'
import { SignatureGrid } from './signature-grid'
import { PresentationControl } from './presentation-control'

export function CeremonyBoard() {
  const { state } = useCeremony()

  if (!state) {
    return (
      <main className="flex h-dvh w-screen items-center justify-center bg-background">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Memuat papan seremonial...
        </p>
      </main>
    )
  }

  return (
    <main
      className="relative h-dvh w-screen overflow-hidden bg-card text-card-foreground"
      style={{ containerType: 'size' }}
    >
      <div className="flex h-full w-full flex-col justify-between px-[3.2cqw] pb-[10cqh] pt-[7cqh]">
        <LogoBar logos={state.logos} />

        <div className="flex flex-col gap-[1.2cqh]">
          <TitleSection event={state.event} />
          <DocumentSection event={state.event} />
        </div>

        <SignatureGrid officials={state.officials} gridLayout={state.event.grid_layout} />
      </div>

      {state.event.is_locked && (
        <div className="pointer-events-none absolute bottom-[2.4cqh] left-1/2 -translate-x-1/2 font-mono text-[0.75cqw] uppercase tracking-[0.35em] text-garnet">
          Upacara Telah Selesai
        </div>
      )}

      {/* Decorative frame overlay — custom upload or built-in /frame.svg */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={state.event.frame_url ?? '/frame.svg'}
        alt=""
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        style={{ objectFit: 'fill' }}
      />

      <PresentationControl />
    </main>
  )
}
