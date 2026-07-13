'use client'

import { useEffect, useRef, useState } from 'react'
import { useCeremony } from '@/lib/hooks/use-ceremony'
import type { Official } from '@/lib/types'
import { LogoBar } from './logo-bar'
import { SignatureProgress } from './signature-progress'
import { SignatureAnnouncement } from './signature-announcement'
import { TitleSection } from './title-section'
import { DocumentSection } from './document-section'
import { SignatureGrid } from './signature-grid'
import { AutoFitGrid } from './auto-fit-grid'
import { PhotoBoard } from './photo-board'
import { FitToScreen } from './fit-to-screen'
import { PresentationControl } from './presentation-control'

const ANNOUNCE_MS = 5000

export function CeremonyBoard({ variant = 'signature' }: { variant?: 'signature' | 'photo' }) {
  const isPhoto = variant === 'photo'
  const { state } = useCeremony()

  // Announce fresh signatures. Seed the known-signed set on first load so
  // pre-signed officials don't all flash on refresh. A burst is queued so every
  // signer gets their ~5s moment one after another — never overlapping.
  const knownSigned = useRef<Set<string> | null>(null)
  const [queue, setQueue] = useState<Official[]>([])
  const [announce, setAnnounce] = useState<Official | null>(null)

  useEffect(() => {
    if (!state) return
    const signedNow = new Set(
      state.officials.filter((o) => o.is_signed).map((o) => o.id),
    )
    if (knownSigned.current === null) {
      knownSigned.current = signedNow
      return
    }
    const fresh = state.officials.filter(
      (o) => o.is_signed && !knownSigned.current!.has(o.id),
    )
    knownSigned.current = signedNow
    if (fresh.length > 0) setQueue((q) => [...q, ...fresh])
  }, [state])

  // Pull the next signer when the board is idle.
  useEffect(() => {
    if (announce || queue.length === 0) return
    setAnnounce(queue[0])
    setQueue((q) => q.slice(1))
  }, [announce, queue])

  useEffect(() => {
    if (!announce) return
    const t = setTimeout(() => setAnnounce(null), ANNOUNCE_MS)
    return () => clearTimeout(t)
  }, [announce])

  if (!state) {
    return (
      <main className="flex h-dvh w-screen items-center justify-center bg-background">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Memuat papan seremonial...
        </p>
      </main>
    )
  }

  const manualLayout = state.event.grid_layout && state.event.grid_layout.length > 0

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-background">
      {/* Fixed 1920x1080 design canvas, scaled to fit any screen. */}
      <FitToScreen>
        <div
          className="relative h-full w-full overflow-hidden bg-card text-card-foreground"
          style={{ containerType: 'size' }}
        >
          <div className="flex h-full w-full flex-col px-[3.2cqw] pb-[4cqh] pt-[5cqh]">
            <div className="flex flex-col items-center gap-[1.6cqh]">
              {state.logos.some((l) => l.image_url) && <LogoBar logos={state.logos} />}
              <SignatureProgress officials={state.officials} />
            </div>

            <div className="mt-[2cqh] flex flex-col gap-[1.2cqh]">
              <TitleSection event={state.event} />
              <DocumentSection event={state.event} />
            </div>

            {/* Grid fills the remaining height; AutoFitGrid sizes cells to fit. */}
            <div className="mt-[2cqh] min-h-0 flex-1">
              {isPhoto ? (
                <PhotoBoard officials={state.officials} />
              ) : manualLayout ? (
                <SignatureGrid
                  officials={state.officials}
                  gridLayout={state.event.grid_layout}
                />
              ) : (
                <AutoFitGrid officials={state.officials} cellAspect={1.25} />
              )}
            </div>
          </div>

          {state.event.is_locked && (
            <div className="pointer-events-none absolute bottom-[2.4cqh] left-1/2 -translate-x-1/2 font-mono text-[0.75cqw] uppercase tracking-[0.35em] text-garnet">
              Upacara Telah Selesai
            </div>
          )}

          {/* Formal double-line frame — pure CSS so it tracks the theme colour.
              Outer thick line + inner thin line (::after) with a gap between. */}
          <div className="pointer-events-none absolute inset-[1.4cqw] z-10 border-[0.28cqw] border-primary after:absolute after:inset-[0.7cqw] after:border-[0.1cqw] after:border-primary after:content-['']">
            {/* Diamond ornaments centred on each corner. */}
            {[
              'left-0 top-0 -translate-x-1/2 -translate-y-1/2',
              'right-0 top-0 translate-x-1/2 -translate-y-1/2',
              'left-0 bottom-0 -translate-x-1/2 translate-y-1/2',
              'right-0 bottom-0 translate-x-1/2 translate-y-1/2',
            ].map((pos) => (
              <span
                key={pos}
                className={`absolute h-[0.9cqw] w-[0.9cqw] rotate-45 bg-primary ${pos}`}
              />
            ))}
          </div>

          <SignatureAnnouncement
            official={announce}
            withPhoto={isPhoto}
            label={isPhoto ? 'Telah Menyatakan Komitmen' : undefined}
          />
        </div>
      </FitToScreen>

      <PresentationControl />
    </main>
  )
}
