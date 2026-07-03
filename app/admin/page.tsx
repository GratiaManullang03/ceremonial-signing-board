'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { getStore } from '@/lib/store'
import type { CeremonyLogo, CeremonyState, Official } from '@/lib/types'

type Tab = 'officials' | 'logos' | 'frame'

export default function AdminPage() {
  const [state, setState] = useState<CeremonyState | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('officials')

  useEffect(() => {
    return getStore().subscribe(setState)
  }, [])

  if (!state) {
    return (
      <main className="flex h-dvh items-center justify-center bg-background">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted-foreground">Memuat...</p>
      </main>
    )
  }

  const signedCount = state.officials.filter((o) => o.is_signed).length

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Papan Upacara
          </Link>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">Panel Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">{state.event.title}</p>
        </div>

        {/* Status Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm">
              <span className="font-semibold text-foreground">{signedCount}</span>
              <span className="text-muted-foreground"> / {state.officials.length} sudah menandatangani</span>
            </span>
            {state.event.is_locked && (
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-garnet">Dikunci</span>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => getStore().setLocked(!state.event.is_locked)}
              className="rounded border border-border px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:bg-muted"
            >
              {state.event.is_locked ? 'Buka Kunci' : 'Kunci Upacara'}
            </button>
            <button
              onClick={async () => {
                if (!confirm('Reset semua tanda tangan? Tindakan ini tidak dapat dibatalkan.')) return
                await getStore().resetAllSignatures()
              }}
              className="rounded border border-destructive/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-destructive transition-colors hover:bg-destructive/10"
            >
              Reset Semua TTD
            </button>
            <button
              onClick={async () => {
                if (!confirm('Inisialisasi ulang semua data ke default? Semua data pejabat, logo, dan tanda tangan akan dihapus dan diganti data bawaan.')) return
                await getStore().seedDatabase()
              }}
              className="rounded border border-destructive/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-destructive transition-colors hover:bg-destructive/10"
            >
              Inisialisasi Data Default
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 border-b border-border">
          {(['officials', 'logos', 'frame'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                activeTab === tab
                  ? 'border-b-2 border-accent text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab === 'officials'
                ? `Pejabat (${state.officials.length})`
                : tab === 'logos'
                ? `Logo (${state.logos.length})`
                : 'Bingkai'}
            </button>
          ))}
        </div>

        {activeTab === 'officials' && (
          <OfficialsTab state={state} />
        )}
        {activeTab === 'logos' && (
          <LogosTab logos={state.logos} />
        )}
        {activeTab === 'frame' && (
          <FrameTab frameUrl={state.event.frame_url ?? null} />
        )}
      </div>
    </main>
  )
}

/* ─── Officials Tab ──────────────────────────────────────────────────── */

function OfficialsTab({ state }: { state: CeremonyState }) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editPosition, setEditPosition] = useState('')
  const [addingNew, setAddingNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPosition, setNewPosition] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showLayoutEditor, setShowLayoutEditor] = useState(false)
  const [layoutRows, setLayoutRows] = useState<number[]>([])
  // Which board the copied link points to: /sign (tanda tangan) or /hadir (foto).
  const [linkMode, setLinkMode] = useState<'sign' | 'hadir'>('hadir')

  const sorted = [...state.officials].sort((a, b) => a.order_number - b.order_number)

  function startEdit(official: Official) {
    setEditingId(official.id)
    setEditName(official.official_name)
    setEditPosition(official.official_position)
    setDeletingId(null)
  }

  async function saveEdit() {
    if (!editingId || !editName.trim()) return
    setBusy(true)
    await getStore().updateOfficial(editingId, {
      official_name: editName.trim(),
      official_position: editPosition.trim(),
    })
    setEditingId(null)
    setBusy(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setBusy(true)
    await getStore().addOfficial({ name: newName.trim(), position: newPosition.trim() })
    setNewName('')
    setNewPosition('')
    setAddingNew(false)
    setBusy(false)
  }

  async function handleDelete(id: string) {
    setBusy(true)
    await getStore().removeOfficial(id)
    setDeletingId(null)
    setBusy(false)
  }

  function copySignUrl(official: Official) {
    const url = `${window.location.origin}/${linkMode}/${official.signing_token}`
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(official.id)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  function openLayoutEditor() {
    const current = state.event.grid_layout
    if (current && current.length > 0) {
      setLayoutRows([...current])
    } else {
      // Build default from current count
      const total = state.officials.length
      const cols = total <= 20 ? 5 : 6
      const rows: number[] = []
      let remaining = total
      while (remaining > 0) {
        const take = Math.min(cols, remaining)
        rows.push(take)
        remaining -= take
      }
      setLayoutRows(rows)
    }
    setShowLayoutEditor(true)
  }

  async function saveLayout() {
    const total = layoutRows.reduce((s, n) => s + n, 0)
    if (total !== state.officials.length) {
      alert(`Total pejabat dalam layout (${total}) harus sama dengan jumlah pejabat (${state.officials.length}).`)
      return
    }
    await getStore().setGridLayout(layoutRows)
    setShowLayoutEditor(false)
  }

  async function resetLayout() {
    await getStore().setGridLayout(null)
    setShowLayoutEditor(false)
  }

  return (
    <div>
      {/* Grid Layout Editor */}
      <div className="mb-6 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Tata Letak Grid</p>
            <p className="mt-0.5 text-sm text-foreground">
              {state.event.grid_layout && state.event.grid_layout.length > 0
                ? `Kustom: ${state.event.grid_layout.join(' · ')} pejabat per baris`
                : 'Otomatis (berdasarkan jumlah pejabat)'}
            </p>
          </div>
          <button
            onClick={openLayoutEditor}
            className="rounded border border-border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors hover:bg-muted"
          >
            {showLayoutEditor ? 'Tutup' : 'Atur'}
          </button>
        </div>

        {showLayoutEditor && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-3 text-xs text-muted-foreground">
              Tentukan jumlah pejabat per baris. Total harus tepat{' '}
              <strong>{state.officials.length}</strong> pejabat.{' '}
              <span className={layoutRows.reduce((s, n) => s + n, 0) === state.officials.length ? 'text-accent' : 'text-destructive'}>
                (saat ini: {layoutRows.reduce((s, n) => s + n, 0)})
              </span>
            </p>
            <div className="space-y-2">
              {layoutRows.map((count, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">Baris {i + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setLayoutRows(r => r.map((v, j) => j === i ? Math.max(1, v - 1) : v))}
                      className="flex h-7 w-7 items-center justify-center rounded border border-border text-sm hover:bg-muted"
                    >−</button>
                    <span className="w-8 text-center text-sm font-medium">{count}</span>
                    <button
                      onClick={() => setLayoutRows(r => r.map((v, j) => j === i ? v + 1 : v))}
                      className="flex h-7 w-7 items-center justify-center rounded border border-border text-sm hover:bg-muted"
                    >+</button>
                  </div>
                  <span className="text-xs text-muted-foreground">pejabat</span>
                  <button
                    onClick={() => setLayoutRows(r => r.filter((_, j) => j !== i))}
                    className="ml-auto text-xs text-destructive hover:underline"
                  >
                    Hapus baris
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => setLayoutRows(r => [...r, 1])}
              className="mt-3 text-xs text-accent hover:underline"
            >
              + Tambah baris
            </button>
            <div className="mt-4 flex gap-3">
              <button
                onClick={saveLayout}
                className="rounded bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-80"
              >
                Simpan Layout
              </button>
              <button
                onClick={resetLayout}
                className="rounded border border-border px-4 py-2 text-xs text-muted-foreground hover:bg-muted"
              >
                Reset ke Otomatis
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Link mode: which board the copied per-official URL opens */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Tautan "Salin URL"</p>
          <p className="mt-0.5 text-sm text-foreground">
            {linkMode === 'hadir'
              ? 'Board Foto — pejabat menekan tombol "Hadir" (/hadir)'
              : 'Board Tanda Tangan — pejabat membubuhkan TTD (/sign)'}
          </p>
        </div>
        <div className="flex gap-1 rounded border border-border p-1">
          {([['hadir', 'Foto'], ['sign', 'Tanda Tangan']] as const).map(([mode, label]) => (
            <button
              key={mode}
              onClick={() => setLinkMode(mode)}
              className={`rounded px-3 py-1.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
                linkMode === mode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Officials List */}
      <div className="mb-4 space-y-2">
        {sorted.map((official, idx) => (
          <div
            key={official.id}
            className={`rounded-lg border p-4 transition-colors ${
              official.is_signed ? 'border-accent/40 bg-accent/5' : 'border-border bg-card'
            }`}
          >
            {editingId === official.id ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">
                  {official.order_number}
                </span>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Nama Pejabat"
                  className="min-w-0 flex-1 rounded border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring"
                />
                <input
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  placeholder="Jabatan"
                  className="min-w-0 flex-1 rounded border border-input bg-background px-3 py-1.5 text-sm outline-none focus:border-ring"
                />
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={saveEdit}
                    disabled={busy || !editName.trim()}
                    className="rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-80 disabled:opacity-40"
                  >
                    Simpan
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : deletingId === official.id ? (
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex-1 text-sm text-foreground">
                  Hapus <strong>{official.official_name}</strong>? Tindakan ini tidak dapat dibatalkan.
                </span>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => handleDelete(official.id)}
                    disabled={busy}
                    className="rounded bg-destructive px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-80 disabled:opacity-40"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                {/* Reorder buttons */}
                <div className="flex shrink-0 flex-col gap-0.5">
                  <button
                    onClick={() => getStore().reorderOfficial(official.id, 'up')}
                    disabled={idx === 0}
                    className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted disabled:opacity-20"
                    title="Naik"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => getStore().reorderOfficial(official.id, 'down')}
                    disabled={idx === sorted.length - 1}
                    className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted disabled:opacity-20"
                    title="Turun"
                  >
                    ▼
                  </button>
                </div>
                <span className="w-5 shrink-0 text-center font-mono text-xs text-muted-foreground">
                  {official.order_number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-sm font-semibold text-foreground">
                    {official.official_name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{official.official_position}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <span
                    className={`font-mono text-[0.65rem] uppercase tracking-[0.2em] ${
                      official.is_signed ? 'text-accent' : 'text-muted-foreground'
                    }`}
                  >
                    {official.is_signed ? 'Sudah ✓' : 'Belum'}
                  </span>
                  <button
                    onClick={() => copySignUrl(official)}
                    className="rounded border border-border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] transition-colors hover:bg-muted"
                  >
                    {copiedId === official.id ? 'Tersalin!' : 'Salin URL'}
                  </button>
                  <button
                    onClick={() => startEdit(official)}
                    className="rounded border border-border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] transition-colors hover:bg-muted"
                  >
                    Edit
                  </button>
                  {official.is_signed && (
                    <button
                      onClick={() => getStore().resetSignature(official.id)}
                      className="rounded border border-destructive/40 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-destructive transition-colors hover:bg-destructive/10"
                    >
                      Reset TTD
                    </button>
                  )}
                  <button
                    onClick={() => { setDeletingId(official.id); setEditingId(null) }}
                    className="rounded border border-destructive/40 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-destructive transition-colors hover:bg-destructive/10"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Official */}
      {addingNew ? (
        <form
          onSubmit={handleAdd}
          className="rounded-lg border border-dashed border-accent/50 bg-accent/5 p-4"
        >
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent">Tambah Pejabat Baru</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1" style={{ minWidth: '180px' }}>
              <label className="mb-1 block text-xs text-muted-foreground">Nama Lengkap</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Dr. Nama Lengkap, M.M."
                required
                className="w-full rounded border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
              />
            </div>
            <div className="flex-1" style={{ minWidth: '180px' }}>
              <label className="mb-1 block text-xs text-muted-foreground">Jabatan</label>
              <input
                value={newPosition}
                onChange={(e) => setNewPosition(e.target.value)}
                placeholder="Direktur Jenderal ..."
                className="w-full rounded border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
              />
            </div>
            <div className="flex shrink-0 gap-2 pb-0.5">
              <button
                type="submit"
                disabled={busy || !newName.trim()}
                className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-80 disabled:opacity-40"
              >
                Tambah
              </button>
              <button
                type="button"
                onClick={() => { setAddingNew(false); setNewName(''); setNewPosition('') }}
                className="rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
              >
                Batal
              </button>
            </div>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setAddingNew(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
        >
          <span className="text-base leading-none">+</span>
          Tambah Pejabat
        </button>
      )}
    </div>
  )
}

/* ─── Frame Tab ─────────────────────────────────────────────────────── */

function FrameTab({ frameUrl }: { frameUrl: string | null }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    const reader = new FileReader()
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string
      await getStore().updateEvent({ frame_url: dataUrl })
      setLoading(false)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-card p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Bingkai Dekoratif</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload PNG transparan 1920×1080px dari Canva. Bingkai akan ditampilkan di atas seluruh konten papan.
        </p>

        <div className="mt-4 space-y-3">
          {/* Preview — always shows something (custom or built-in) */}
          <div
            className="relative overflow-hidden rounded-lg border border-border"
            style={{ aspectRatio: '16/9', background: 'repeating-conic-gradient(#d0d0d0 0% 25%, #f0f0f0 0% 50%) 0 0 / 16px 16px' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frameUrl ?? '/frame.svg'}
              alt="Frame preview"
              className="h-full w-full object-fill"
            />
            {!frameUrl && (
              <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-white">
                Bawaan
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="rounded border border-border px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] transition-colors hover:bg-muted disabled:opacity-40"
            >
              {loading ? 'Mengunggah...' : frameUrl ? 'Ganti Bingkai' : 'Upload Bingkai Kustom'}
            </button>
            {frameUrl && (
              <button
                onClick={async () => {
                  if (!confirm('Kembalikan ke bingkai bawaan?')) return
                  await getStore().updateEvent({ frame_url: null })
                }}
                className="rounded border border-destructive/40 px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] text-destructive transition-colors hover:bg-destructive/10"
              >
                Kembalikan ke Bawaan
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}

/* ─── Logos Tab ──────────────────────────────────────────────────────── */

function LogosTab({ logos }: { logos: CeremonyLogo[] }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const sorted = [...logos].sort((a, b) => a.display_order - b.display_order)

  function triggerUpload(id: string) {
    setUploadingId(id)
    fileInputRef.current?.click()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !uploadingId) return
    const reader = new FileReader()
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string
      await getStore().updateLogoImage(uploadingId, dataUrl)
      setUploadingId(null)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {sorted.map((logo, idx) => (
          <div
            key={logo.id}
            className={`rounded-lg border p-3 ${deletingId === logo.id ? 'border-destructive/50 bg-destructive/5' : 'border-border bg-card'}`}
          >
            {/* Image preview */}
            <div
              className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded bg-muted cursor-pointer"
              onClick={() => triggerUpload(logo.id)}
              title="Klik untuk upload gambar"
            >
              {logo.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logo.image_url}
                  alt={logo.label}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <span className="font-mono text-xs text-muted-foreground/50">
                  {logo.display_order}
                </span>
              )}
            </div>

            {deletingId === logo.id ? (
              <div className="space-y-1.5">
                <p className="text-center text-xs text-destructive">Hapus logo ini?</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={async () => { await getStore().removeLogo(logo.id); setDeletingId(null) }}
                    className="flex-1 rounded bg-destructive py-1 text-xs font-medium text-primary-foreground hover:opacity-80"
                  >
                    Ya
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="flex-1 rounded border border-border py-1 text-xs text-muted-foreground hover:bg-muted"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <button
                  onClick={() => triggerUpload(logo.id)}
                  className="w-full rounded border border-border py-1 text-xs transition-colors hover:bg-muted"
                >
                  {logo.image_url ? 'Ganti' : 'Upload'}
                </button>
                {logo.image_url && (
                  <button
                    onClick={() => getStore().updateLogoImage(logo.id, null)}
                    className="w-full rounded border border-destructive/30 py-1 text-xs text-destructive/70 transition-colors hover:bg-destructive/10"
                  >
                    Hapus Gambar
                  </button>
                )}
                <div className="flex gap-1">
                  <button
                    onClick={() => getStore().reorderLogo(logo.id, 'up')}
                    disabled={idx === 0}
                    className="flex h-6 flex-1 items-center justify-center rounded border border-border text-xs transition-colors hover:bg-muted disabled:opacity-20"
                    title="Geser kiri"
                  >
                    ◀
                  </button>
                  <button
                    onClick={() => getStore().reorderLogo(logo.id, 'down')}
                    disabled={idx === sorted.length - 1}
                    className="flex h-6 flex-1 items-center justify-center rounded border border-border text-xs transition-colors hover:bg-muted disabled:opacity-20"
                    title="Geser kanan"
                  >
                    ▶
                  </button>
                  <button
                    onClick={() => setDeletingId(logo.id)}
                    className="flex h-6 w-7 items-center justify-center rounded border border-destructive/30 text-xs text-destructive transition-colors hover:bg-destructive/10"
                    title="Hapus slot"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={() => getStore().addLogo()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
      >
        <span className="text-base leading-none">+</span>
        Tambah Slot Logo
      </button>
    </div>
  )
}
