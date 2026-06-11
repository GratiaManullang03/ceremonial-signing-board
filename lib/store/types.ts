import type { CeremonyState, Official } from '../types'

export interface SignResult {
  ok: boolean
  reason?: 'not-found' | 'already-signed' | 'locked'
}

export interface CeremonyStore {
  /** Subscribe to realtime state changes. Returns an unsubscribe function. */
  subscribe(callback: (state: CeremonyState) => void): () => void
  /** Get the current state once (may be null before first load). */
  getState(): Promise<CeremonyState>
  /** Find an official by signing token (for the mobile signing page). */
  getOfficialByToken(token: string): Promise<Official | null>
  /** Submit a signature image (data URL) for the official with this token. */
  signByToken(token: string, signatureDataUrl: string): Promise<SignResult>
  /** Admin: patch the event document. */
  updateEvent(patch: Partial<CeremonyState['event']>): Promise<void>
  /** Admin: update an official's name/position. */
  updateOfficial(
    id: string,
    patch: Partial<Pick<Official, 'official_name' | 'official_position'>>,
  ): Promise<void>
  /** Admin: reset a single signature. */
  resetSignature(id: string): Promise<void>
  /** Admin: reset all signatures. */
  resetAllSignatures(): Promise<void>
  /** Admin: lock or unlock the ceremony. */
  setLocked(locked: boolean): Promise<void>
  /** Admin: add a new official. Returns the created official. */
  addOfficial(data: { name: string; position: string }): Promise<Official>
  /** Admin: remove an official by id. */
  removeOfficial(id: string): Promise<void>
  /** Admin: move an official up or down in display order. */
  reorderOfficial(id: string, direction: 'up' | 'down'): Promise<void>
  /** Admin: set or clear the custom per-row grid layout. */
  setGridLayout(layout: number[] | null): Promise<void>
  /** Admin: set a logo's image (data URL or null to clear). */
  updateLogoImage(id: string, imageDataUrl: string | null): Promise<void>
  /** Admin: move a logo slot up or down. */
  reorderLogo(id: string, direction: 'up' | 'down'): Promise<void>
  /** Admin: add a new empty logo slot. */
  addLogo(): Promise<CeremonyState['logos'][number]>
  /** Admin: remove a logo slot. */
  removeLogo(id: string): Promise<void>
  /** Admin: overwrite Firestore with default seed data. */
  seedDatabase(): Promise<void>
}
