export interface CeremonyEvent {
  title: string
  subtitle: string
  ceremony_date: string
  ceremony_location: string
  document_content: string
  is_locked: boolean
  /** Custom per-row official counts, e.g. [3, 5, 5, 5, 5, 3]. null = auto grid. */
  grid_layout?: number[] | null
  /** Decorative frame overlay image (base64 data URL). Rendered on top of all content. */
  frame_url?: string | null
}

export interface CeremonyLogo {
  id: string
  display_order: number
  image_url: string | null
  label: string
}

export interface Official {
  id: string
  order_number: number
  official_name: string
  official_position: string
  signing_token: string
  signature_url: string | null
  /** Official portrait shown by the photo-reveal board (v2). Served from /public/foto. */
  photo_url?: string | null
  is_signed: boolean
  signed_at: number | null
}

export interface AuditLog {
  id: string
  action: string
  actor: string
  created_at: number
  metadata: Record<string, unknown>
}

export interface CeremonyState {
  event: CeremonyEvent
  logos: CeremonyLogo[]
  officials: Official[]
  audit_logs: AuditLog[]
}

export const TOTAL_OFFICIALS = 24
export const TOTAL_LOGOS = 20
