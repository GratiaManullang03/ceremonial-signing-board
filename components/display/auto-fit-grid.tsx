'use client'

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react'
import type { Official } from '@/lib/types'
import { SignatureBlock } from './signature-block'

const GAP = 0.14 // gap as a fraction of cell width

// Pick the column count + cell width that lets all n cells fill the W x H box
// as large as possible, given a cell aspect ratio (width / height).
function bestFit(n: number, W: number, H: number, aspect: number) {
  if (!n || !W || !H) return { cols: 1, cellW: 0 }
  let best = { cols: 1, cellW: 0 }
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols)
    const cellByW = W / (cols + (cols - 1) * GAP)
    const cellByH = (H / (rows + (rows - 1) * GAP)) * aspect
    const cellW = Math.min(cellByW, cellByH)
    if (cellW > best.cellW) best = { cols, cellW }
  }
  return best
}

interface Props {
  officials: Official[]
  block?: ComponentType<{ official: Official }>
  /** Cell width/height ratio. Photo cells ~0.82, signature cells ~1.25. */
  cellAspect?: number
}

export function AutoFitGrid({
  officials,
  block: Block = SignatureBlock,
  cellAspect = 1,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { cols, cellW } = useMemo(
    () => bestFit(officials.length, box.w, box.h, cellAspect),
    [officials.length, box.w, box.h, cellAspect],
  )

  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      {cellW > 0 && (
        <div
          className="grid place-content-center"
          style={{
            gridTemplateColumns: `repeat(${cols}, ${cellW}px)`,
            gap: `${cellW * GAP}px`,
          }}
        >
          {officials.map((o) => (
            <div key={o.id} style={{ width: cellW, containerType: 'inline-size' }}>
              <Block official={o} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
