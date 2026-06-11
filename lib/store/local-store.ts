'use client'

import type { CeremonyState, Official, AuditLog } from '../types'
import { createSeedState } from '../seed-data'
import type { CeremonyStore, SignResult } from './types'

const STORAGE_KEY = 'ceremonial-board-state-v1'
const CHANNEL = 'ceremonial-board-channel-v1'

function loadState(): CeremonyState {
  if (typeof window === 'undefined') return createSeedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as CeremonyState
  } catch {
    // ignore corrupt state
  }
  const seed = createSeedState()
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  } catch {
    // ignore
  }
  return seed
}

function persist(state: CeremonyState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
}

function makeAudit(
  action: string,
  actor: string,
  metadata: Record<string, unknown> = {},
): AuditLog {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    actor,
    created_at: Date.now(),
    metadata,
  }
}

/**
 * Local realtime store backed by localStorage + BroadcastChannel.
 * Synchronizes across tabs/windows on the same browser instantly,
 * so the LED display and the signing page stay in sync in the preview.
 */
export function createLocalStore(): CeremonyStore {
  const channel =
    typeof window !== 'undefined' && 'BroadcastChannel' in window
      ? new BroadcastChannel(CHANNEL)
      : null

  const listeners = new Set<(state: CeremonyState) => void>()
  let state = loadState()

  function emit() {
    persist(state)
    for (const cb of listeners) cb(state)
  }

  function broadcast() {
    channel?.postMessage({ type: 'state', state })
  }

  if (channel) {
    channel.onmessage = (e) => {
      if (e.data?.type === 'state') {
        state = e.data.state as CeremonyState
        for (const cb of listeners) cb(state)
      } else if (e.data?.type === 'request') {
        channel.postMessage({ type: 'state', state })
      }
    }
  }

  // Cross-tab storage event as a resilience fallback.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          state = JSON.parse(e.newValue) as CeremonyState
          for (const cb of listeners) cb(state)
        } catch {
          // ignore
        }
      }
    })
  }

  return {
    subscribe(callback) {
      listeners.add(callback)
      callback(state)
      return () => listeners.delete(callback)
    },
    async getState() {
      return state
    },
    async getOfficialByToken(token) {
      return (
        state.officials.find((o) => o.signing_token === token) ?? null
      )
    },
    async signByToken(token, signatureDataUrl): Promise<SignResult> {
      if (state.event.is_locked) return { ok: false, reason: 'locked' }
      const official = state.officials.find((o) => o.signing_token === token)
      if (!official) return { ok: false, reason: 'not-found' }
      if (official.is_signed) return { ok: false, reason: 'already-signed' }
      state = {
        ...state,
        officials: state.officials.map((o) =>
          o.signing_token === token
            ? {
                ...o,
                is_signed: true,
                signature_url: signatureDataUrl,
                signed_at: Date.now(),
              }
            : o,
        ),
        audit_logs: [
          makeAudit('signature.submitted', official.official_name, {
            official_id: official.id,
            order_number: official.order_number,
          }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
      return { ok: true }
    },
    async updateEvent(patch) {
      state = { ...state, event: { ...state.event, ...patch } }
      state.audit_logs = [
        makeAudit('event.updated', 'admin', { fields: Object.keys(patch) }),
        ...state.audit_logs,
      ].slice(0, 200)
      emit()
      broadcast()
    },
    async updateOfficial(id, patch) {
      state = {
        ...state,
        officials: state.officials.map((o) =>
          o.id === id ? { ...o, ...patch } : o,
        ),
        audit_logs: [
          makeAudit('official.updated', 'admin', { official_id: id }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async resetSignature(id) {
      state = {
        ...state,
        officials: state.officials.map((o) =>
          o.id === id
            ? { ...o, is_signed: false, signature_url: null, signed_at: null }
            : o,
        ),
        audit_logs: [
          makeAudit('signature.reset', 'admin', { official_id: id }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async resetAllSignatures() {
      state = {
        ...state,
        officials: state.officials.map((o) => ({
          ...o,
          is_signed: false,
          signature_url: null,
          signed_at: null,
        })),
        audit_logs: [
          makeAudit('signature.reset_all', 'admin', {}),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async setLocked(locked) {
      state = {
        ...state,
        event: { ...state.event, is_locked: locked },
        audit_logs: [
          makeAudit(locked ? 'ceremony.locked' : 'ceremony.unlocked', 'admin'),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async addOfficial({ name, position }) {
      const maxOrder = state.officials.reduce((m, o) => Math.max(m, o.order_number), 0)
      const token =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
      const newOfficial = {
        id: `official-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        order_number: maxOrder + 1,
        official_name: name,
        official_position: position,
        signing_token: token,
        signature_url: null,
        is_signed: false,
        signed_at: null,
      }
      state = {
        ...state,
        officials: [...state.officials, newOfficial],
        audit_logs: [
          makeAudit('official.added', 'admin', { official_id: newOfficial.id }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
      return newOfficial
    },
    async removeOfficial(id) {
      state = {
        ...state,
        officials: state.officials
          .filter((o) => o.id !== id)
          .map((o, i) => ({ ...o, order_number: i + 1 })),
        audit_logs: [
          makeAudit('official.removed', 'admin', { official_id: id }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async reorderOfficial(id, direction) {
      const sorted = [...state.officials].sort((a, b) => a.order_number - b.order_number)
      const idx = sorted.findIndex((o) => o.id === id)
      if (idx === -1) return
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= sorted.length) return
      const aOrder = sorted[idx].order_number
      const bOrder = sorted[targetIdx].order_number
      state = {
        ...state,
        officials: state.officials.map((o) => {
          if (o.id === sorted[idx].id) return { ...o, order_number: bOrder }
          if (o.id === sorted[targetIdx].id) return { ...o, order_number: aOrder }
          return o
        }),
      }
      emit()
      broadcast()
    },
    async setGridLayout(layout) {
      state = {
        ...state,
        event: { ...state.event, grid_layout: layout },
        audit_logs: [
          makeAudit('grid_layout.updated', 'admin', { layout }),
          ...state.audit_logs,
        ].slice(0, 200),
      }
      emit()
      broadcast()
    },
    async updateLogoImage(id, imageDataUrl) {
      state = {
        ...state,
        logos: state.logos.map((l) => (l.id === id ? { ...l, image_url: imageDataUrl } : l)),
      }
      emit()
      broadcast()
    },
    async reorderLogo(id, direction) {
      const sorted = [...state.logos].sort((a, b) => a.display_order - b.display_order)
      const idx = sorted.findIndex((l) => l.id === id)
      if (idx === -1) return
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= sorted.length) return
      const aOrder = sorted[idx].display_order
      const bOrder = sorted[targetIdx].display_order
      state = {
        ...state,
        logos: state.logos.map((l) => {
          if (l.id === sorted[idx].id) return { ...l, display_order: bOrder }
          if (l.id === sorted[targetIdx].id) return { ...l, display_order: aOrder }
          return l
        }),
      }
      emit()
      broadcast()
    },
    async addLogo() {
      const maxOrder = state.logos.reduce((m, l) => Math.max(m, l.display_order), 0)
      const newLogo = {
        id: `logo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        display_order: maxOrder + 1,
        image_url: null,
        label: `Logo ${maxOrder + 1}`,
      }
      state = { ...state, logos: [...state.logos, newLogo] }
      emit()
      broadcast()
      return newLogo
    },
    async removeLogo(id) {
      state = {
        ...state,
        logos: state.logos
          .filter((l) => l.id !== id)
          .map((l, i) => ({ ...l, display_order: i + 1 })),
      }
      emit()
      broadcast()
    },
    async seedDatabase() {
      state = createSeedState()
      emit()
      broadcast()
    },
  }
}
