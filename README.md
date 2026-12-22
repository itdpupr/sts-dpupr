# Arsip STS — deploy ke Cloudflare
Perlu Node.js. Jalankan di folder ini:

    npx wrangler login
    npx wrangler d1 create sts          # salin database_id ke wrangler.toml
    npx wrangler d1 execute sts --remote --file=schema.sql   # cukup sekali
    npx wrangler deploy
    npx wrangler secret put ADMIN_PIN   # PIN untuk Setup dan Hapus (pakai yang panjang)

Penting: batasi akses seluruh situs dengan Cloudflare Access (Zero Trust). Tanpa itu, siapa pun yang tahu alamatnya bisa melihat dan menambah STS.

Uji lokal: `npx wrangler d1 execute sts --local --file=schema.sql`, buat `.dev.vars` berisi `ADMIN_PIN=1234`, lalu `npx wrangler dev`.

Cetak: skala 100%, tanpa header/footer, kertas 8,5 × 14 inci.
