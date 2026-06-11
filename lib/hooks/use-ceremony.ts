'use client'

import { useEffect, useState } from 'react'
import { getStore } from '../store'
import type { CeremonyState } from '../types'

/**
 * Realtime subscription to the full ceremony state.
 * Automatically reconnects via the underlying store's listeners.
 */
export function useCeremony(): {
  state: CeremonyState | null
  connected: boolean
} {
  const [state, setState] = useState<CeremonyState | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const store = getStore()
    const unsubscribe = store.subscribe((next) => {
      setState(next)
      setConnected(true)
    })
    return () => unsubscribe()
  }, [])

  // Track online/offline as a resilience signal for admin indicators.
  useEffect(() => {
    function onOnline() {
      setConnected(true)
    }
    function onOffline() {
      setConnected(false)
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return { state, connected }
}
