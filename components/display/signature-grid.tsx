import type { ComponentType } from 'react'
import type { Official } from '@/lib/types'
import { SignatureBlock } from './signature-block'

function getGridCols(n: number): number {
  if (n <= 20) return 5
  if (n <= 30) return 6
  return Math.ceil(Math.sqrt(n))
}

interface Props {
  officials: Official[]
  gridLayout?: number[] | null
  /** Cell renderer. Defaults to the signature block; photo board passes PhotoBlock. */
  block?: ComponentType<{ official: Official }>
}

export function SignatureGrid({ officials, gridLayout, block: Block = SignatureBlock }: Props) {
  if (gridLayout && gridLayout.length > 0) {
    const maxCols = Math.max(...gridLayout)
    const cellWidth = `calc(100% / ${maxCols})`
    let idx = 0
    const rows = gridLayout.map((count) => {
      const row = officials.slice(idx, idx + count)
      idx += count
      return row
    })
    return (
      <div className="flex w-full flex-col gap-y-[0.8cqh] pt-[0.8cqh]">
        {rows.map((rowOfficials, i) => (
          <div key={i} className="flex justify-center">
            {rowOfficials.map((official) => (
              <div key={official.id} style={{ width: cellWidth, containerType: 'inline-size' }}>
                <Block official={official} />
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  const cols = getGridCols(officials.length)
  return (
    <div
      className="grid w-full gap-x-[1.5cqw] gap-y-[0.8cqh] pt-[0.8cqh]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {officials.map((official) => (
        <div key={official.id} style={{ containerType: 'inline-size' }}>
          <Block official={official} />
        </div>
      ))}
    </div>
  )
}
