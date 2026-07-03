import { CeremonyBoard } from '@/components/display/ceremony-board'

// Board v2 — photo reveal. Same layout as the signature board, but each cell
// shows the official's portrait when they tap "Hadir" on their phone.
export default function Page() {
  return <CeremonyBoard variant="photo" />
}
