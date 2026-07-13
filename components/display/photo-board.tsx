import type { Official } from '@/lib/types'
import { PhotoBlock } from './photo-block'
import { AutoFitGrid } from './auto-fit-grid'

// Eselon I = the first 4 officials in roster order — shown larger on top.
// Everyone else (Eselon II) auto-fits below.
export function PhotoBoard({ officials }: { officials: Official[] }) {
  const eselon1 = officials.slice(0, 4)
  const rest = officials.slice(4)

  return (
    <div className="flex h-full w-full flex-col gap-[2.5cqh]">
      <div className="flex shrink-0 justify-center gap-[4cqw]">
        {eselon1.map((o) => (
          // ponytail: 9.5cqw ≈ 1.5× the auto-fit cells below (~6cqw for 20). Eyeball value — tune here.
          <div key={o.id} style={{ width: '9.5cqw', containerType: 'inline-size' }}>
            <PhotoBlock official={o} />
          </div>
        ))}
      </div>
      {rest.length > 0 && (
        <div className="min-h-0 flex-1">
          <AutoFitGrid officials={rest} block={PhotoBlock} cellAspect={0.82} />
        </div>
      )}
    </div>
  )
}
