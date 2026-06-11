import type { CeremonyState, Official, CeremonyLogo } from './types'
import { TOTAL_OFFICIALS, TOTAL_LOGOS } from './types'

function generateToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '')
  }
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

const POSITIONS: string[] = [
  'Menteri Koordinator Bidang Perekonomian',
  'Menteri Sekretaris Negara',
  'Sekretaris Jenderal Kementerian Keuangan',
  'Direktur Jenderal Anggaran',
  'Direktur Jenderal Pajak',
  'Inspektur Jenderal',
  'Kepala Badan Kebijakan Fiskal',
  'Sekretaris Jenderal Kementerian Dalam Negeri',
  'Direktur Jenderal Otonomi Daerah',
  'Direktur Jenderal Bina Pemerintahan Desa',
  'Kepala Badan Perencanaan Pembangunan Nasional',
  'Deputi Bidang Ekonomi Bappenas',
  'Sekretaris Jenderal Kementerian PUPR',
  'Direktur Jenderal Bina Marga',
  'Direktur Jenderal Cipta Karya',
  'Sekretaris Jenderal Kementerian Perhubungan',
  'Direktur Jenderal Perhubungan Darat',
  'Kepala Badan Pengelola Keuangan Haji',
  'Sekretaris Daerah Provinsi',
  'Inspektur Provinsi',
  'Kepala Badan Pengawasan Keuangan dan Pembangunan',
  'Deputi Bidang Koordinasi Ekonomi Makro dan Keuangan',
  'Sekretaris Jenderal Kementerian PPN/Bappenas',
  'Direktur Jenderal Perbendaharaan',
  'Kepala Pusat Kajian APBN',
  'Staf Ahli Menteri Bidang Pengeluaran Negara',
]

const NAMES: string[] = [
  'Dr. Bambang Setiawan, M.M.',
  'Ir. Siti Rahmawati, M.Si.',
  'Dr. Ahmad Fauzi, S.E., M.Ak.',
  'Prof. Dr. Retno Wulandari',
  'Drs. Hendra Gunawan, M.Si.',
  'Dr. Diah Permatasari, S.H.',
  'Ir. Joko Prasetyo, M.T.',
  'Dr. Maya Anggraini, M.M.',
  'Drs. Agus Salim, M.A.',
  'Dr. Ratna Dewi, S.E.',
  'Ir. Surya Dharma, M.Sc.',
  'Dr. Nurul Hidayah, M.Si.',
  'Drs. Wahyu Nugroho, M.M.',
  'Ir. Lestari Wibowo, M.T.',
  'Dr. Fajar Ramadhan, S.H., M.H.',
  'Dr. Indah Puspita, M.Ak.',
  'Drs. Hadi Santoso, M.Si.',
  'Ir. Kartika Sari, M.M.',
  'Dr. Eko Purnomo, S.E., M.Si.',
  'Dra. Sri Mulyani, M.A.',
  'Dr. Budi Hartanto, S.E., M.M.',
  'Ir. Dewi Kusumawati, M.Si.',
  'Drs. Rizal Arifin, M.Ak.',
  'Dr. Fitria Handayani, S.H.',
  'Prof. Dr. Yusuf Santosa',
  'Ir. Cindy Maharani, M.T.',
]

export function createSeedOfficials(): Official[] {
  return Array.from({ length: TOTAL_OFFICIALS }, (_, i) => ({
    id: `official-${i + 1}`,
    order_number: i + 1,
    official_name: NAMES[i] ?? `Pejabat ${i + 1}`,
    official_position: POSITIONS[i] ?? `Jabatan ${i + 1}`,
    signing_token: generateToken(),
    signature_url: null,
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

export const SEED_DOCUMENT = `Pada hari ini, dengan penuh kesadaran dan rasa tanggung jawab, para pejabat yang bertanda tangan di bawah ini menyatakan komitmen bersama untuk melaksanakan kesepakatan yang tertuang dalam dokumen resmi ini, demi terwujudnya tata kelola pemerintahan yang baik, bersih, dan berwibawa.

Para pihak sepakat untuk menjunjung tinggi prinsip transparansi, akuntabilitas, dan integritas dalam setiap pelaksanaan tugas dan kewajiban, serta senantiasa mengedepankan kepentingan bangsa dan negara di atas kepentingan pribadi maupun golongan.

Kesepakatan ini menjadi landasan bersama dalam memperkuat sinergi antarinstansi, meningkatkan kualitas pelayanan publik, dan memastikan bahwa seluruh kebijakan yang diambil membawa manfaat sebesar-besarnya bagi kesejahteraan rakyat.

Demikian dokumen kesepakatan ini ditandatangani secara seremonial sebagai wujud nyata komitmen bersama, untuk kemudian dilaksanakan dengan sebaik-baiknya sesuai dengan ketentuan peraturan perundang-undangan yang berlaku.`

export function createSeedState(): CeremonyState {
  return {
    event: {
      title: 'Penandatanganan Nota Kesepakatan Bersama',
      subtitle:
        'Komitmen Penguatan Tata Kelola Pemerintahan yang Akuntabel dan Berintegritas',
      ceremony_date: '2026-08-17',
      ceremony_location: 'Istana Negara, Jakarta',
      document_content: SEED_DOCUMENT,
      is_locked: false,
    },
    logos: createSeedLogos(),
    officials: createSeedOfficials(),
    audit_logs: [],
  }
}
