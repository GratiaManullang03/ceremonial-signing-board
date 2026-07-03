import type { Official } from '@/lib/types'

// Live count of officials who have signed. Ordered dots mirror grid order:
// gold = signed, hollow = waiting. Data-driven from is_signed only —
// there is no "currently signing" flag in the model. ponytail: no active state.
export function SignatureProgress({ officials }: { officials: Official[] }) {
  const total = officials.length
  const signed = officials.filter((o) => o.is_signed).length
  const complete = total > 0 && signed === total

  return (
    <div className="flex w-full flex-col items-center gap-[1cqh]">
      <div className="flex max-w-[80cqw] flex-wrap items-center justify-center gap-[0.55cqw]">
        {officials.map((o) => (
          <span
            key={o.id}
            title={`${o.official_position} — ${o.is_signed ? 'sudah' : 'menunggu'}`}
            className={
              o.is_signed
                ? 'h-[0.7cqw] w-[0.7cqw] rounded-full bg-gold shadow-[0_0_0.4cqw_var(--gold)] transition-colors duration-500'
                : 'h-[0.7cqw] w-[0.7cqw] rounded-full border border-foreground/25 transition-colors duration-500'
            }
          />
        ))}
      </div>
      <p className="font-mono text-[0.82cqw] uppercase tracking-[0.28em] text-foreground/80">
        <span className={complete ? 'text-gold' : 'text-garnet'}>{signed}</span>
        <span className="mx-[0.5cqw] text-foreground/40">/</span>
        <span>{total}</span>
        <span className="ml-[1.2cqw]">
          {complete ? 'Seluruhnya Telah Menandatangani' : 'Telah Menandatangani'}
        </span>
      </p>
    </div>
  )
}
