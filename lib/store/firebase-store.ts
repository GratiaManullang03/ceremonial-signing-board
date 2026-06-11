'use client'

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  addDoc,
} from 'firebase/firestore'
import { getFirebase } from '../firebase'
import { createSeedState } from '../seed-data'
import type { CeremonyState, Official } from '../types'
import type { CeremonyStore, SignResult } from './types'

const EVENT_DOC = 'event/main'

/**
 * Firebase Firestore-only store.
 * All images (signatures, logos) stored as base64 data URLs directly in Firestore.
 * No Firebase Storage required.
 */
export function createFirebaseStore(): CeremonyStore {
  const { db } = getFirebase()

  let cache: CeremonyState | null = null
  const listeners = new Set<(state: CeremonyState) => void>()

  function buildState(
    eventData: CeremonyState['event'] | null,
    officials: Official[],
    logos: CeremonyState['logos'],
  ): CeremonyState {
    const seed = createSeedState()
    return {
      event: eventData ?? seed.event,
      logos: logos.length ? logos : seed.logos,
      officials: officials.length ? officials : seed.officials,
      audit_logs: [],
    }
  }

  let eventData: CeremonyState['event'] | null = null
  let officials: Official[] = []
  let logos: CeremonyState['logos'] = []
  let started = false

  function recompute() {
    cache = buildState(eventData, officials, logos)
    for (const cb of listeners) cb(cache)
  }

  async function writeSeedToFirestore() {
    const seed = createSeedState()
    const [existingOfficials, existingLogos] = await Promise.all([
      getDocs(collection(db, 'officials')),
      getDocs(collection(db, 'logos')),
    ])
    const batch = writeBatch(db)
    existingOfficials.docs.forEach((d) => batch.delete(d.ref))
    existingLogos.docs.forEach((d) => batch.delete(d.ref))
    batch.set(doc(db, EVENT_DOC), seed.event)
    for (const official of seed.officials) {
      batch.set(doc(db, 'officials', official.id), official)
    }
    for (const logo of seed.logos) {
      batch.set(doc(db, 'logos', logo.id), logo)
    }
    await batch.commit()
  }

  function start() {
    if (started) return
    started = true

    // Auto-seed if database is completely empty (first-time setup)
    getDoc(doc(db, EVENT_DOC)).then((snap) => {
      if (!snap.exists()) writeSeedToFirestore().catch(console.error)
    })

    onSnapshot(doc(db, EVENT_DOC), (snap) => {
      eventData = snap.exists() ? (snap.data() as CeremonyState['event']) : null
      recompute()
    })
    onSnapshot(query(collection(db, 'officials')), (snap) => {
      officials = snap.docs
        .map((d) => d.data() as Official)
        .sort((a, b) => a.order_number - b.order_number)
      recompute()
    })
    onSnapshot(query(collection(db, 'logos')), (snap) => {
      logos = snap.docs
        .map((d) => d.data() as CeremonyState['logos'][number])
        .sort((a, b) => a.display_order - b.display_order)
      recompute()
    })
  }

  return {
    subscribe(callback) {
      listeners.add(callback)
      if (cache) callback(cache)
      start()
      return () => listeners.delete(callback)
    },
    async getState() {
      if (cache) return cache
      const seed = createSeedState()
      const eventSnap = await getDoc(doc(db, EVENT_DOC))
      const officialsSnap = await getDocs(collection(db, 'officials'))
      const logosSnap = await getDocs(collection(db, 'logos'))
      return buildState(
        eventSnap.exists() ? (eventSnap.data() as CeremonyState['event']) : seed.event,
        officialsSnap.docs
          .map((d) => d.data() as Official)
          .sort((a, b) => a.order_number - b.order_number),
        logosSnap.docs
          .map((d) => d.data() as CeremonyState['logos'][number])
          .sort((a, b) => a.display_order - b.display_order),
      )
    },
    async getOfficialByToken(token) {
      const q = query(collection(db, 'officials'), where('signing_token', '==', token))
      const snap = await getDocs(q)
      if (snap.empty) return null
      return snap.docs[0].data() as Official
    },
    async signByToken(token, signatureDataUrl): Promise<SignResult> {
      const q = query(collection(db, 'officials'), where('signing_token', '==', token))
      const snap = await getDocs(q)
      if (snap.empty) return { ok: false, reason: 'not-found' }
      const officialRef = snap.docs[0].ref
      const official = snap.docs[0].data() as Official

      const eventSnap = await getDoc(doc(db, EVENT_DOC))
      if (eventSnap.exists() && (eventSnap.data() as CeremonyState['event']).is_locked) {
        return { ok: false, reason: 'locked' }
      }
      if (official.is_signed) return { ok: false, reason: 'already-signed' }

      try {
        await runTransaction(db, async (tx) => {
          const fresh = await tx.get(officialRef)
          const data = fresh.data() as Official
          if (data.is_signed) throw new Error('already-signed')
          tx.update(officialRef, {
            is_signed: true,
            signature_url: signatureDataUrl,
            signed_at: Date.now(),
          })
        })
      } catch (err) {
        if (err instanceof Error && err.message === 'already-signed') {
          return { ok: false, reason: 'already-signed' }
        }
        throw err
      }

      await addDoc(collection(db, 'audit_logs'), {
        action: 'signature.submitted',
        actor: official.official_name,
        created_at: serverTimestamp(),
        metadata: { official_id: official.id },
      })
      return { ok: true }
    },
    async updateEvent(patch) {
      await setDoc(doc(db, EVENT_DOC), patch, { merge: true })
    },
    async updateOfficial(id, patch) {
      await updateDoc(doc(db, 'officials', id), patch)
    },
    async resetSignature(id) {
      await updateDoc(doc(db, 'officials', id), {
        is_signed: false,
        signature_url: null,
        signed_at: null,
      })
    },
    async resetAllSignatures() {
      const snap = await getDocs(collection(db, 'officials'))
      const batch = writeBatch(db)
      snap.docs.forEach((d) =>
        batch.update(d.ref, { is_signed: false, signature_url: null, signed_at: null }),
      )
      await batch.commit()
    },
    async setLocked(locked) {
      await setDoc(doc(db, EVENT_DOC), { is_locked: locked }, { merge: true })
    },
    async addOfficial({ name, position }) {
      const snap = await getDocs(collection(db, 'officials'))
      const maxOrder = snap.docs.reduce((m, d) => {
        const o = d.data() as { order_number: number }
        return Math.max(m, o.order_number ?? 0)
      }, 0)
      const token =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
      const oref = doc(collection(db, 'officials'))
      const newOfficial = {
        id: oref.id,
        order_number: maxOrder + 1,
        official_name: name,
        official_position: position,
        signing_token: token,
        signature_url: null,
        is_signed: false,
        signed_at: null,
      }
      await setDoc(oref, newOfficial)
      return newOfficial
    },
    async removeOfficial(id) {
      await deleteDoc(doc(db, 'officials', id))
    },
    async reorderOfficial(id, direction) {
      const snap = await getDocs(collection(db, 'officials'))
      const sorted = snap.docs
        .map((d) => ({ ref: d.ref, data: d.data() as Official }))
        .sort((a, b) => a.data.order_number - b.data.order_number)
      const idx = sorted.findIndex((o) => o.data.id === id)
      if (idx === -1) return
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= sorted.length) return
      const batch = writeBatch(db)
      batch.update(sorted[idx].ref, { order_number: sorted[targetIdx].data.order_number })
      batch.update(sorted[targetIdx].ref, { order_number: sorted[idx].data.order_number })
      await batch.commit()
    },
    async setGridLayout(layout) {
      await setDoc(doc(db, EVENT_DOC), { grid_layout: layout ?? null }, { merge: true })
    },
    async updateLogoImage(id, imageDataUrl) {
      await updateDoc(doc(db, 'logos', id), { image_url: imageDataUrl ?? null })
    },
    async reorderLogo(id, direction) {
      const snap = await getDocs(collection(db, 'logos'))
      const sorted = snap.docs
        .map((d) => ({ ref: d.ref, data: d.data() as { id: string; display_order: number } }))
        .sort((a, b) => a.data.display_order - b.data.display_order)
      const idx = sorted.findIndex((l) => l.data.id === id)
      if (idx === -1) return
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= sorted.length) return
      const batch = writeBatch(db)
      batch.update(sorted[idx].ref, { display_order: sorted[targetIdx].data.display_order })
      batch.update(sorted[targetIdx].ref, { display_order: sorted[idx].data.display_order })
      await batch.commit()
    },
    async addLogo() {
      const snap = await getDocs(collection(db, 'logos'))
      const maxOrder = snap.docs.reduce((m, d) => {
        const l = d.data() as { display_order: number }
        return Math.max(m, l.display_order ?? 0)
      }, 0)
      const lref = doc(collection(db, 'logos'))
      const newLogo = {
        id: lref.id,
        display_order: maxOrder + 1,
        image_url: null,
        label: `Logo ${maxOrder + 1}`,
      }
      await setDoc(lref, newLogo)
      return newLogo
    },
    async removeLogo(id) {
      await deleteDoc(doc(db, 'logos', id))
    },
    async seedDatabase() {
      await writeSeedToFirestore()
    },
  }
}
