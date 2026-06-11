'use client'

import { useCallback, useEffect, useState } from 'react'
import { Maximize2 } from 'lucide-react'

export function PresentationControl() {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [visible, setVisible] = useState(true)

  const toggle = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // fullscreen may be blocked; ignore
    }
  }, [])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // Auto-hide the control after inactivity for a clean public display.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const show = () => {
      setVisible(true)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(false), 3000)
    }
    show()
    window.addEventListener('mousemove', show)
    window.addEventListener('touchstart', show)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('mousemove', show)
      window.removeEventListener('touchstart', show)
    }
  }, [])

  if (isFullscreen) return null

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Masuk mode presentasi"
      className={`fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-card/80 text-foreground/70 backdrop-blur transition-opacity duration-500 hover:text-foreground ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Maximize2 className="h-5 w-5" />
    </button>
  )
}
