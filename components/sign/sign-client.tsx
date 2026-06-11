'use client'

import { useEffect, useRef, useState } from 'react'
import { getStore } from '@/lib/store'
import type { Official, CeremonyEvent } from '@/lib/types'
import {
  SignatureCanvas,
  type SignatureCanvasHandle,
} from './signature-canvas'

type Status =
  | 'loading'
  | 'invalid'
  | 'ready'
  | 'submitting'
  | 'done'
  | 'already'
  | 'locked'

export function SignClient({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>('loading')
  const [official, setOfficial] = useState<Official | null>(null)
  const [event, setEvent] = useState<CeremonyEvent | null>(null)
  const [hasInk, setHasInk] = useState(false)
  const canvasRef = useRef<SignatureCanvasHandle>(null)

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
      if (!found) {
        setStatus('invalid')
        return
      }
      setOfficial(found)
      if (state.event.is_locked) setStatus('locked')
      else if (found.is_signed) setStatus('already')
      else setStatus('ready')
    }
    load()
    return () => {
      active = false
    }
  }, [token])

  async function handleSubmit() {
    if (!canvasRef.current || canvasRef.current.isEmpty()) return
    setStatus('submitting')
    const dataUrl = canvasRef.current.toDataURL()
    const result = await getStore().signByToken(token, dataUrl)
    if (result.ok) {
      setStatus('done')
    } else if (result.reason === 'already-signed') {
      setStatus('already')
    } else if (result.reason === 'locked') {
      setStatus('locked')
    } else {
      setStatus('invalid')
    }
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
          body="Tautan penandatanganan ini tidak dikenali. Mohon gunakan tautan resmi yang Anda terima."
        />
      </Shell>
    )
  }

  if (status === 'locked') {
    return (
      <Shell>
        <Message
          title="Upacara Telah Selesai"
          body="Sesi penandatanganan telah dikunci oleh administrator. Tidak ada perubahan yang dapat dilakukan."
        />
      </Shell>
    )
  }

  if (status === 'already' || status === 'done') {
    return (
      <Shell>
        <div className="flex flex-col items-center text-center">
          <CheckSeal />
          <h1 className="mt-6 font-serif text-2xl font-semibold text-foreground">
            Tanda Tangan Berhasil Direkam
          </h1>
          <p className="mt-3 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Terima kasih, {official?.official_name}. Tanda tangan Anda telah
            tercatat secara resmi dan tampil pada layar upacara.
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
      <div className="flex w-full max-w-md flex-1 flex-col">
        <header className="text-center">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-accent">
            {event?.title}
          </p>
          <h1 className="mt-4 text-balance font-serif text-2xl font-semibold leading-tight text-foreground">
            {official?.official_name}
          </h1>
          <p className="mt-1 text-pretty text-sm leading-snug text-muted-foreground">
            {official?.official_position}
          </p>
        </header>

        <div className="mt-6 flex flex-1 flex-col">
          <p className="mb-2 text-center font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
            Bubuhkan tanda tangan di bawah ini
          </p>
          <div className="relative min-h-[40vh] flex-1 rounded-lg border border-border bg-card">
            <SignatureCanvas ref={canvasRef} onChange={setHasInk} />
            <div className="pointer-events-none absolute inset-x-8 bottom-10 border-b border-foreground/30" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={() => {
              canvasRef.current?.clear()
            }}
            className="h-14 rounded-md border border-border bg-secondary text-base font-medium text-secondary-foreground transition-colors active:bg-muted"
          >
            Hapus
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!hasInk || status === 'submitting'}
            className="h-14 rounded-md bg-primary text-base font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
          >
            {status === 'submitting' ? 'Menyimpan...' : 'Kirim'}
          </button>
        </div>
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

function CheckSeal() {
  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-accent text-accent">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        className="h-10 w-10"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 13l4 4L19 7"
        />
      </svg>
    </div>
  )
}
