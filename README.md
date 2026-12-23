# Arsip STS — deploy ke Cloudflare
Perlu Node.js. Jalankan di folder ini:

    npx wrangler login
    npx wrangler d1 create sts          # salin database_id ke wrangler.toml
    npx wrangler d1 execute sts --remote --file=schema.sql   # cukup sekali
    npx wrangler deploy
    npx wrangler secret put ADMIN_PASSWORD   # username: admin. Opsional: secret USER_PASSWORD untuk username petugas

Penting: batasi akses seluruh situs dengan Cloudflare Access (Zero Trust). Tanpa itu, siapa pun yang tahu alamatnya bisa melihat dan menambah STS.

Uji lokal: `npx wrangler d1 execute sts --local --file=schema.sql`, buat `.dev.vars` berisi `ADMIN_PASSWORD=rahasia`, lalu `npx wrangler dev`.

Cetak: skala 100%, tanpa header/footer, kertas 8,5 × 14 inci.

## Pencairan Outsourcing
- Cukup `npx wrangler deploy`; semua tabel dibuat otomatis.
- Opsional, isi BAP 2026 dari Excel (sekali): `npx wrangler d1 execute sts --remote --file=data-bap-2026.sql`
- Atur data kontrak di Pengaturan › Pencairan (admin).
- PDF: klik Cetak / PDF, pilih "Simpan sebagai PDF", kertas Legal, skala 100%, tanpa header/footer.

## GASPOL
- Tahun Anggaran baru: Pengaturan › Kontrak dan Anggaran › Tambah tahun.
- Akun tambahan: Pengaturan › Akun Pengguna. Akun bawaan admin/petugas tetap dari secret Cloudflare.

## Hak akses Pengaturan
- Pengaturan › Akun Pengguna: akun berperan Admin bisa dicentang per halaman Pengaturan. Yang tidak dicentang tidak tampil, dan ditolak juga oleh server.
- Akun `admin` bawaan selalu penuh. Admin lain hanya bisa memberi atau mengubah izin yang ia miliki sendiri.
- Akun admin lama yang belum punya centang rinci otomatis mendapat halaman Pengaturan sesuai layanan yang bisa ia akses (Akun Pengguna hanya bila ia punya semua layanan). Periksa dan Simpan ulang bila perlu.

## Maskot Si Gaspol
Jalan tanpa API apa pun: mengingatkan BAP yang belum dibuat, data kontrak kosong, anggaran kurang, dan persiapan tahun baru.
Klik untuk melihat semua pengingat, geser untuk memindahkan, "Nanti Aja" menunda 2 jam, "Sembunyikan saya" mematikannya (munculkan lagi lewat tombol panah ‹ di tepi kanan bawah layar).

## Tutorial: tanya-jawab dengan Gemini (opsional)
1. Buka https://aistudio.google.com/apikey, masuk dengan akun Google, klik **Create API key**, lalu salin kuncinya.
2. Di folder proyek jalankan `npx wrangler secret put GEMINI_API_KEY`, tempel kunci, Enter.
   Lewat dashboard: Workers & Pages › sts-dpupr › Settings › Variables and Secrets › Add, pilih tipe **Secret**, nama `GEMINI_API_KEY`, lalu Deploy.
3. `npm run deploy`, muat ulang situs, klik maskot. Kolom "Tanya Si Gaspol" sekarang muncul.
4. Uji: ketik "bulan apa saja yang belum ada BAP?"

Uji lokal: tambahkan baris `GEMINI_API_KEY=kunci-anda` di `.dev.vars`, lalu `npm run dev`.

Model bawaan `gemini-3.5-flash-lite`. Untuk menggantinya, tambahkan di akhir `wrangler.toml`:

    [vars]
    GEMINI_MODEL = "nama-model"

Jangan menaruh API key di `wrangler.toml`, di file `public/`, atau di Git.

**Privasi:** pada tingkat gratis, Google boleh memakai isi percakapan untuk mengembangkan produknya dan dapat dibaca peninjau manusia. Aplikasi hanya mengirim ringkasan bulan dan angka anggaran (tanpa nama, NIP, atau rekening), tetapi teks yang diketik pengguna ikut terkirim. Untuk data dinas, pertimbangkan akun berbayar atau jangan pasang kuncinya.

| Pesan maskot | Penyebab |
|---|---|
| GEMINI_API_KEY belum dibuat | Secret belum dipasang |
| Gemini menolak permintaan | Kunci salah atau dibatasi |
| Model Gemini tidak ditemukan | `GEMINI_MODEL` salah atau modelnya sudah dipensiunkan |
| Kuota Gemini sedang habis | Batas tingkat gratis tercapai |

Detail kesalahan: `npx wrangler tail`.

## Urutan deploy
    npm install
    npx wrangler login
    npm run deploy

Secret yang sudah ada (ADMIN_PASSWORD, USER_PASSWORD) dan isi database tidak berubah. Bila terhubung ke Git, ikutkan `package.json` dan `package-lock.json`, dan pakai perintah deploy `npx wrangler deploy`.
