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
import { PhotoBlock } from './photo-block'
import { FitToScreen } from './fit-to-screen'
import { PresentationControl } from './presentation-control'

const ANNOUNCE_MS = 5000

export function CeremonyBoard({ variant = 'signature' }: { variant?: 'signature' | 'photo' }) {
  const isPhoto = variant === 'photo'
  const { state } = useCeremony()

  // Announce a fresh signature. Seed the known-signed set on first load so
  // pre-signed officials don't all flash on refresh. ponytail: no queue —
  // a burst just shows the latest signer.
  const knownSigned = useRef<Set<string> | null>(null)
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
    if (fresh.length > 0) setAnnounce(fresh[fresh.length - 1])
  }, [state])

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
              {manualLayout ? (
                <SignatureGrid
                  officials={state.officials}
                  gridLayout={state.event.grid_layout}
                  block={isPhoto ? PhotoBlock : undefined}
                />
              ) : (
                <AutoFitGrid
                  officials={state.officials}
                  block={isPhoto ? PhotoBlock : undefined}
                  cellAspect={isPhoto ? 0.82 : 1.25}
                />
              )}
            </div>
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

          <SignatureAnnouncement
            official={announce}
            withPhoto={isPhoto}
            label={isPhoto ? 'Telah Hadir' : undefined}
          />
        </div>
      </FitToScreen>

      <PresentationControl />
    </main>
  )
}
