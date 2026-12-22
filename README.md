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
- Cukup `npx wrangler deploy`; tabel `bap` dan `setelan` dibuat otomatis. Jangan jalankan ulang `schema.sql` (pilihan akan ganda).
- Opsional, isi BAP 2026 dari Excel (sekali): `npx wrangler d1 execute sts --remote --file=data-bap-2026.sql`
- Atur data kontrak di Pengaturan › Pencairan (admin).
- PDF: klik Cetak / PDF, pilih "Simpan sebagai PDF", kertas Legal, skala 100%, tanpa header/footer.

## GASPOL
- Tahun Anggaran baru: Pengaturan › Kontrak dan Anggaran › Tambah tahun.
- Akun tambahan: Pengaturan › Akun Pengguna. Akun bawaan admin/petugas tetap dari secret Cloudflare.
