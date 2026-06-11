'use client'

import { isFirebaseConfigured } from '../firebase'
import { createLocalStore } from './local-store'
import { createFirebaseStore } from './firebase-store'
import type { CeremonyStore } from './types'

let instance: CeremonyStore | null = null

export function getStore(): CeremonyStore {
  if (instance) return instance
  if (isFirebaseConfigured) {
    try {
      instance = createFirebaseStore()
    } catch {
      instance = createLocalStore()
    }
  } else {
    instance = createLocalStore()
  }
  return instance
}

export const usingFirebase = isFirebaseConfigured
