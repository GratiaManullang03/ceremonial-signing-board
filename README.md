# Papan Penandatanganan Seremonial Digital

Aplikasi papan penandatanganan seremonial digital untuk acara resmi tingkat nasional. Setiap pejabat menandatangani melalui tautan unik di perangkat masing-masing; tanda tangan muncul secara *real-time* di layar proyektor utama.

---

## Arsitektur

| Halaman | Deskripsi |
|---|---|
| `/` | Papan seremonial — ditampilkan di layar proyektor |
| `/admin` | Panel admin — kelola pejabat, logo, bingkai, kunci acara |
| `/sign/[token]` | Halaman tanda tangan per pejabat (mobile/tablet) |

### Layer Store

State mengalir melalui interface `CeremonyStore` (`lib/store/types.ts`). Factory `getStore()` memilih implementasi secara otomatis:

- **Firebase store** (`lib/store/firebase-store.ts`) — produksi. Membaca/menulis Firestore, menggunakan `onSnapshot` untuk pembaruan *real-time*. Seluruh gambar (tanda tangan, logo, bingkai) disimpan sebagai base64 data URL langsung di Firestore — tidak memerlukan Firebase Storage.
- **Local store** (`lib/store/local-store.ts`) — dev/preview tanpa Firebase. Menyimpan ke `localStorage`, sinkron antar tab via `BroadcastChannel`.

### Alur Tanda Tangan

1. Admin menyalin URL tanda tangan dari panel admin (`/admin`) dan mengirimkannya ke pejabat via WhatsApp.
2. Pejabat membuka URL di ponsel → menggambar tanda tangan di kanvas HTML5.
3. Tanda tangan disimpan ke Firestore (base64 PNG).
4. Papan seremonial memperbarui tampilan secara *real-time*.

---

## Prasyarat

- Node.js ≥ 20.9.0
- pnpm ≥ 9

---

## Pengaturan Pertama Kali

### 1. Clone & install

```bash
git clone <repo-url>
cd ceremonial-signing-board
pnpm install
```

### 2. Konfigurasi Firebase

Buat project Firebase di [console.firebase.google.com](https://console.firebase.google.com), aktifkan **Firestore Database**, lalu:

```bash
cp .env.example .env
```

Isi nilai dari **Project Settings → Your apps → Web app → SDK config**:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### 3. Firestore Security Rules

Di Firebase Console → **Firestore Database → Rules**, tempel rules dari file `firestore.rules` lalu klik **Publish**.

### 4. Jalankan

```bash
pnpm dev     # http://localhost:3000
pnpm build   # build produksi
pnpm start   # jalankan build produksi
```

> **Catatan Node.js**: Jika menggunakan nvm, pastikan versi aktif ≥ 20:
> ```bash
> nvm use 22
> pnpm dev
> ```

---

## Inisialisasi Database

Saat pertama kali dibuka (Firestore kosong), aplikasi secara otomatis mengisi 26 pejabat, 20 slot logo, dan data acara default.

Untuk reset manual: buka `/admin` → tombol **Inisialisasi Data Default**.

---

## Panel Admin (`/admin`)

| Tab | Fungsi |
|---|---|
| **Pejabat** | Edit nama/jabatan, atur urutan, salin URL tanda tangan, reset TTD, hapus/tambah |
| **Logo** | Upload gambar institusi, atur urutan, hapus slot |
| **Bingkai** | Upload bingkai dekoratif kustom (PNG transparan 1920×1080) |

Status bar di atas tab berisi tombol **Kunci Upacara** (menonaktifkan tanda tangan baru) dan **Reset Semua TTD**.

### Tata Letak Grid

Di tab Pejabat, klik **Atur** untuk menentukan jumlah pejabat per baris secara bebas. Contoh: `3 · 5 · 5 · 5 · 5 · 3` untuk 26 pejabat dalam 6 baris simetris.

---

## Struktur Tipe Utama

```ts
CeremonyEvent   // judul, subtitle, tanggal, lokasi, konten dokumen, is_locked
Official        // id, urutan, nama, jabatan, token, signature_url, is_signed
CeremonyLogo    // urutan, image_url, label
CeremonyState   // event + logos[] + officials[] + audit_logs[]
```

---

## Catatan Teknis

- **Tailwind CSS 4** — dikonfigurasi sepenuhnya di `app/globals.css`, tidak ada `tailwind.config`.
- **Container queries** (`cqw`/`cqh`) — tipografi papan seremonial berskala cair terhadap dimensi layar.
- **`next.config.mjs`** — `typescript.ignoreBuildErrors: true` dan `images.unoptimized: true` disengaja untuk kompatibilitas sandbox.
- **Bingkai dekoratif** — `frame.svg` di folder `public/` digunakan sebagai overlay default. Admin dapat menggantinya dengan unggahan kustom.
