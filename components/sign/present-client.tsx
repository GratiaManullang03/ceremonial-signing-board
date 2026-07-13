'use client'

import { useEffect, useState } from 'react'
import { getStore } from '@/lib/store'
import type { Official, CeremonyEvent } from '@/lib/types'

type Status = 'loading' | 'invalid' | 'locked' | 'ready' | 'submitting' | 'done'

// Photo-board phone flow (v2): no signature drawing. The official just taps
// once to mark presence; their pre-stored portrait is revealed on the board.
// Reuses signByToken — the portrait doubles as the recorded mark.
export function PresentClient({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>('loading')
  const [official, setOfficial] = useState<Official | null>(null)
  const [event, setEvent] = useState<CeremonyEvent | null>(null)

  useEffect(() => {
    let active = true
    const store = getStore()
    async function load() {
      const [found, state] = await Promise.all([
        store.getOfficialByToken(token),
        store.getState(),
      ])
      if (!active) return
      setEvent(state.event)
      if (!found) return setStatus('invalid')
      setOfficial(found)
      if (state.event.is_locked) setStatus('locked')
      else if (found.is_signed) setStatus('done')
      else setStatus('ready')
    }
    load()
    return () => {
      active = false
    }
  }, [token])

  async function handlePresent() {
    if (!official) return
    setStatus('submitting')
    const result = await getStore().signByToken(token, official.photo_url ?? '')
    if (result.ok || result.reason === 'already-signed') setStatus('done')
    else if (result.reason === 'locked') setStatus('locked')
    else setStatus('invalid')
  }

  if (status === 'loading') {
    return (
      <Shell>
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Memuat...
        </p>
      </Shell>
    )
  }

  if (status === 'invalid') {
    return (
      <Shell>
        <Message
          title="Tautan Tidak Valid"
          body="Tautan ini tidak dikenali. Mohon gunakan tautan resmi yang Anda terima."
        />
      </Shell>
    )
  }

  if (status === 'locked') {
    return (
      <Shell>
        <Message
          title="Sesi Telah Ditutup"
          body="Sesi kehadiran telah dikunci oleh administrator."
        />
      </Shell>
    )
  }

  if (status === 'done') {
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          {official?.photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={encodeURI(official.photo_url)}
              alt={official.official_name}
              className="h-32 w-32 rounded-full object-cover object-top ring-2 ring-accent"
            />
          )}
          <h1 className="mt-6 font-serif text-2xl font-semibold text-foreground">
            Komitmen Terekam
          </h1>
          <p className="mt-3 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Terima kasih, {official?.official_name}. Komitmen Anda telah tercatat
            dan foto Anda kini tampil pada layar.
          </p>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Halaman ini kini bersifat hanya-baca
          </p>
        </div>
      </Shell>
    )
  }

  // ready / submitting
  return (
    <Shell>
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-accent">
          {event?.title}
        </p>
        {official?.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={encodeURI(official.photo_url)}
            alt={official.official_name}
            className="mt-6 h-36 w-36 rounded-full object-cover object-top opacity-40 grayscale ring-1 ring-border"
          />
        )}
        <h1 className="mt-6 text-balance font-serif text-2xl font-semibold leading-tight text-foreground">
          {official?.official_name}
        </h1>
        <p className="mt-1 text-pretty text-sm leading-snug text-muted-foreground">
          {official?.official_position}
        </p>
        <p className="mt-8 text-pretty text-sm leading-relaxed text-muted-foreground">
          Tekan tombol di bawah untuk menyatakan komitmen Anda. Foto resmi Anda
          akan langsung tampil pada layar.
        </p>
        <button
          type="button"
          onClick={handlePresent}
          disabled={status === 'submitting'}
          className="mt-8 h-16 w-full rounded-md bg-primary text-lg font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          {status === 'submitting' ? 'Menyimpan...' : 'Saya Menyatakan Komitmen'}
        </button>
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-background px-5 py-8">
      {children}
    </main>
  )
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="mt-6 font-serif text-2xl font-semibold text-foreground">
        {title}
      </h1>
      <p className="mt-3 max-w-sm text-pretty leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  )
}
