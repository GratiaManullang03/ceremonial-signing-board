import type { CeremonyState, Official, CeremonyLogo } from './types'
import { TOTAL_LOGOS } from './types'

function generateToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '')
  }
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

/**
 * Roster Sekretariat Jenderal DPR RI — pejabat eselon I & II.
 * Sumber: list_eselon.xlsx (nama + jabatan) dicocokkan dengan foto di /public/foto.
 * Gelar jabatan diturunkan dari satker + eselon (mis. eselon II Biro -> "Kepala Biro ...").
 * Urutan: eselon I lebih dulu, lalu eselon II.
 * ponytail: satu array = satu sumber kebenaran, dipakai board TT (v1) & board foto (v2).
 */
const ROSTER: { name: string; position: string; photo: string }[] = [
  { name: 'Suprihartini, S.IP., M.Si', position: 'Deputi Bidang Persidangan', photo: '/foto/Suprihartini, S.IP., M.Si 197101061990032001.jpg.jpeg' },
  { name: 'Rahmad Budiaji', position: 'Deputi Bidang Administrasi', photo: '/foto/01 Rahmad Budiaji 197008011996031001.jpg.jpeg' },
  { name: 'Prof. Dr. Bayu Dwi Anggono, S.H., M.H.', position: 'Kepala Badan Keahlian', photo: '/foto/Prof. Dr. Bayu Dwi Anggono, S.H., M.H.  198206232005011002.jpg.jpeg' },
  { name: 'Drs. Rusdi Hartono, M.Si.', position: 'Inspektur Utama', photo: '/foto/Komjen (Pol). Drs. Rusdi Hartono, M.Si. 69040341.jpg.jpeg' },
  { name: 'Dr. Wiwin Sri Rahyani, S.H., M.H.', position: 'Kepala Pusat Perancangan Undang-Undang Bidang Ekonomi, Keuangan, Industri, Pembangunan, dan Kesejahteraan Rakyat', photo: '/foto/Dr. Wiwin Sri Rahyani, S.H., M.H. 197901192002122002.jpg.jpeg' },
  { name: 'Dr. M. Najib Ibrahim, S.Ag., M.H.', position: 'Kepala Biro Pemberitaan Parlemen', photo: '/foto/Dr. M. Najib Ibrahim, S.Ag., M.H. 197202292002121001.jpg.jpeg' },
  { name: 'Rudi Rochmansyah, S.H., M.H.', position: 'Kepala Biro Protokol dan Hubungan Masyarakat', photo: '/foto/Rudi Rochmansyah, S.H., M.H. 196902131993021001.jpg.jpeg' },
  { name: 'Dr. Asep Ahmad Saefuloh, S.E., M.Si., QGIA. QIA', position: 'Inspektur I', photo: '/foto/Dr. Asep Ahmad Saefuloh, S.E., M.Si., QGIA. QIA 197109111997031005.jpg.jpeg' },
  { name: 'Dr. Indra Pahlevi, S.IP., M.Si.', position: 'Kepala Biro Keuangan', photo: '/foto/Dr. Indra Pahlevi, S.IP., M.Si. 197111171998031004.jpg.jpeg' },
  { name: 'Dr. Lidya Suryani Widayati, S.H., M.H.', position: 'Kepala Biro Hukum dan Pengaduan Masyarakat', photo: '/foto/Dr. Lidya Suryani Widayati, S.H., M.H. 197004291998032001.jpg.jpeg' },
  { name: 'Novianto Murti Hantoro, S.H., M.H.', position: 'Kepala Pusat Perancangan Undang-Undang Bidang Politik, Hukum, dan Hak Asasi Manusia', photo: '/foto/Novianto Murti Hantoro, S.H., M.H. 197111111996031001.jpg.jpeg' },
  { name: 'Achmad Sani Alhusain, S.E., M.A.', position: 'Kepala Biro Pengelolaan Bangunan dan Wisma', photo: '/foto/Achmad Sani Alhusain, S.E., M.A. 197205111999031003.jpg.jpeg' },
  { name: 'Erdinal Hendradjaja, ST., M.Sc.', position: 'Kepala Pusat Teknologi Informasi', photo: '/foto/Erdinal Hendradjaja, ST., M.Sc. 198008132009121001.jpg.jpeg' },
  { name: 'Arini Wijayanti, S.H., M.H.', position: 'Kepala Biro Persidangan I', photo: '/foto/Arini Wijayanti, S.H., M.H. 197105181998032010.jpg.jpeg' },
  { name: 'Endang Suryastuti, S.H., M.Si.', position: 'Kepala Biro Sumber Daya Manusia Aparatur', photo: '/foto/Endang Suryastuti, S.H., M.Si. 196908011994032001.jpg.jpeg' },
  { name: 'Dr. Furcony Putri Syakura, S.H., M.H., M.Kn., QGIA, QHIA., QIA, PQIA', position: 'Kepala Pusat Analisis Anggaran dan Akuntabilitas Keuangan Negara', photo: '/foto/Dr. Furcony Putri Syakura, S.H., M.H., M.Kn., QGIA, QHIA., QIA, PQIA 196811251993022001.jpg.jpeg' },
  { name: 'Chairil Patria, S.IP., M.Si.', position: 'Kepala Pusat Analisis Keparlemenan', photo: '/foto/Chairil Patria, S.IP., M.Si. 197111051998031002.jpg.jpeg' },
  { name: 'Djustiawan Widjaya, S.Sos., M.A.P.', position: 'Kepala Biro Persidangan II', photo: '/foto/Djustiawan Widjaya, S.Sos., M.A.P. 197007061998031005.jpg.jpeg' },
  { name: 'Dian Arivani, S.E., M.S.M.', position: 'Kepala Biro Kesekretariatan Pimpinan', photo: '/foto/Dian Arivani, S.E., M.S.M. 198209082005022001.jpg.jpeg' },
  { name: 'Dewi Pusporini, S.T., M.E.', position: 'Kepala Biro Perencanaan dan Organisasi', photo: '/foto/Dewi Pusporini, S.T., M.E. 197412111999032005.jpg.jpeg' },
  { name: 'Waluyo, S.E, M.AP', position: 'Kepala Biro Umum', photo: '/foto/Waluyo, S.E, M.AP 197405271998031004.jpg.jpeg' },
  { name: 'Satyanto Priambodo, S.E., M.Si., QIA', position: 'Inspektur II', photo: '/foto/Satyanto Priambodo, S.E., M.Si., QIA 196610081994031003.jpg.jpeg' },
  { name: 'Aulia Sofyan, Ph.D.', position: 'Kepala Pusat Pengembangan Kompetensi Sumber Daya Manusia Legislatif', photo: '/foto/Aulia Sofyan, Ph.D. 197210181992031002.jpg.jpeg' },
  { name: 'Rijal Al Huda, M.Ec.', position: 'Kepala Biro Kerja Sama Antar Parlemen dan Organisasi Internasional', photo: '/foto/Rijal Al Huda, M.Ec. 197709092002121001.jpg.jpeg' },
]

export function createSeedOfficials(): Official[] {
  return ROSTER.map((r, i) => ({
    id: `official-${i + 1}`,
    order_number: i + 1,
    official_name: r.name,
    official_position: r.position,
    signing_token: generateToken(),
    signature_url: null,
    photo_url: r.photo,
    is_signed: false,
    signed_at: null,
  }))
}

export function createSeedLogos(): CeremonyLogo[] {
  return Array.from({ length: TOTAL_LOGOS }, (_, i) => ({
    id: `logo-${i + 1}`,
    display_order: i + 1,
    image_url: null,
    label: `Institusi ${i + 1}`,
  }))
}

// Satu kalimat ikrar — sengaja singkat agar galeri foto/tanda tangan jadi fokus.
// Naskah lengkap tetap ada di dokumen fisik. Bisa diedit dari /admin.
export const SEED_DOCUMENT = `Dengan penuh kesadaran dan rasa tanggung jawab, kami yang bertanda tangan menyatakan komitmen bersama untuk mewujudkan tata kelola yang bersih, akuntabel, dan berintegritas demi sebesar-besarnya kesejahteraan rakyat.`

export function createSeedState(): CeremonyState {
  return {
    event: {
      title: 'Komitmen Bersama Pengelolaan Keuangan dan BMN',
      subtitle:
        'Sekretariat Jenderal Dewan Perwakilan Rakyat Republik Indonesia',
      ceremony_date: '2026-08-17',
      ceremony_location: 'Ruang KK II',
      document_content: SEED_DOCUMENT,
      is_locked: false,
    },
    logos: createSeedLogos(),
    officials: createSeedOfficials(),
    audit_logs: [],
  }
}
