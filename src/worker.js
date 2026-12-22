const json = (d, status = 200) => Response.json(d, { status });
const fail = (error, status = 400) => json({ error }, status);

const SESI = 8 * 3600;
// Nilai awal Pengaturan > Pencairan (dari Excel 2026). Disimpan di server agar tidak terbaca tanpa login.
const SETELAN = {
  "dpa": "DPA/A.1/1.03.0.00.0.00.01.0000/001/2026",
  "dpaTgl": "2026-01-02",
  "kode": "1.03.01.2.09.0009.5.1.02.02.001.00031",
  "spk": "EP-01KJ4600HNT2ES07W1H85SYHH2",
  "spkTgl": "2026-02-24",
  "total": 84000000,
  "ppn": 8324352,
  "paNama": "Ir. EDY SUPRIADI EFENDY, S.ST",
  "paNip": "19690212 198903 1 008",
  "direktur": "AKHMAD RIJANI S.Sos",
  "perusahaan": "PT. HANDIL BAKTI UTAMA",
  "alamat": "Jln. AES Nasution RT. 02 RW. 01 Marabahan",
  "npwp": "84.567.157.7-731.000",
  "bank": "Bank Kalsel Cab. Marabahan     012.00.07.00536.9",
  "bulanKontrak": 12,
  "orang": 2,
  "pptk": "Ir. ERY FONIATI, ST. MT",
  "pptkNip": "19850212 200904 2 006",
  "bendNama": "RAHMAWATI, S.Ak",
  "bendNip": "19840704 200904 2 003",
  "uraian": "Jasa Penyedia Tenaga Kerja / Jasa Keamanan Kantor ( Satpam )",
  "sumber": "DAU ( Dana Alokasi Umum )",
  "sumberPanjang": "Dana Alokasi Umum (DAU)",
  "cara": "MC (Montly Certifikat)",
  "jangka": "12 (bulan) hari kalender",
  "kantor": "Jl. Jend. Sudirman Km. 3,5 , No. 66.Telp. ( 0511 ) 4799105  Marabahan.",
  "rangkap": "6 ( enam )",
  "formatBap": "900 / {no} / BAP / DPUPR - SEK / {tahun}"
};
const TABEL = ['CREATE TABLE IF NOT EXISTS bap(id INTEGER PRIMARY KEY, data TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS setelan(id INTEGER PRIMARY KEY, data TEXT NOT NULL)'];
const akun = env => ({ admin: env.ADMIN_PASSWORD, petugas: env.USER_PASSWORD });
const tanda = async (password, isi) => {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(isi)))].map(x => x.toString(16).padStart(2, '0')).join('');
};
const sesi = async (req, env) => {
  const [, exp, user, sig] = req.headers.get('cookie')?.match(/(?:^|; )sesi=(\d+)\.(admin|petugas)\.([0-9a-f]+)/) || [];
  const password = akun(env)[user];
  return password && exp > Date.now() && sig === await tanda(password, `${exp}.${user}`) ? user : null;
};
const kuki = (v, umur) => ({ 'Set-Cookie': `sesi=${v}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${umur}` });

export default {
  async fetch(req, env) {
    const [, api, res, id] = new URL(req.url).pathname.split('/');
    if (api !== 'api') return env.ASSETS?.fetch(req) ?? new Response('Tidak ditemukan', { status: 404 });
    const db = env.DB, m = req.method;
    const run = (q, ...v) => db.prepare(q).bind(...v);
    try {
      const role = await sesi(req, env), admin = role === 'admin';
      if (res === 'login' && m === 'POST') {
        const { user, pass } = await req.json();
        if (!env.ADMIN_PASSWORD) return fail('ADMIN_PASSWORD belum dibuat di Cloudflare', 500);
        const nama = String(user || '').trim().toLowerCase();
        const benar = ['admin', 'petugas'].includes(nama) && akun(env)[nama];
        if (!benar || pass !== benar) {
          await new Promise(r => setTimeout(r, 1000));
          return fail('Username atau password salah', 401);
        }
        const exp = Date.now() + SESI * 1000, isi = `${exp}.${nama}`;
        return Response.json({}, { headers: kuki(`${isi}.${await tanda(benar, isi)}`, SESI) });
      }
      if (res === 'logout' && m === 'POST') return Response.json({}, { headers: kuki('', 0) });
      if (!role) return fail('Silakan login', 401);
      if (m === 'GET') {
        await db.batch(TABEL.map(q => run(q)));
        const [opsi, sts, bap, setelan] = await db.batch([run('SELECT * FROM opsi ORDER BY nama'), run('SELECT * FROM sts ORDER BY id DESC'),
          run('SELECT * FROM bap ORDER BY id DESC'), run('SELECT data FROM setelan WHERE id=1')]);
        return json({ admin, user: role, opsi: opsi.results, sts: sts.results.map(r => ({ ...JSON.parse(r.data), id: r.id, urut: r.urut })),
          bap: bap.results.map(r => ({ ...JSON.parse(r.data), id: r.id })), setelan: { ...SETELAN, ...JSON.parse(setelan.results[0]?.data || '{}') } });
      }
      if ((res === 'opsi' || res === 'setelan' || m === 'DELETE') && !admin) return fail('Login admin diperlukan', 401);
      if (m === 'DELETE') {
        await run(`DELETE FROM ${['opsi', 'bap'].includes(res) ? res : 'sts'} WHERE id=?`, id).run();
        return json({});
      }
      const b = await req.json();
      if (res === 'setelan') {
        await run('INSERT INTO setelan(id,data) VALUES(1,?1) ON CONFLICT(id) DO UPDATE SET data=?1', JSON.stringify(b)).run();
        return json({});
      }
      if (res === 'bap') {
        const { bulan, jml, nilai, cfg } = b;
        if (!b.urut || !b.tanggal || !cfg?.spk || !(nilai > 0)) return fail('Lengkapi isian BAP');
        if (!(Number.isInteger(bulan) && Number.isInteger(jml) && bulan >= 1 && jml >= 1 && bulan + jml <= 13)) return fail('Periode tidak valid');
        const lain = (await run('SELECT id,data FROM bap').all()).results.filter(r => String(r.id) !== id)
          .map(r => JSON.parse(r.data)).filter(x => x.cfg.spk === cfg.spk);
        if (lain.some(x => x.bulan < bulan + jml && bulan < x.bulan + x.jml)) return fail('Periode ini sudah punya BAP');
        if (lain.reduce((n, x) => n + x.nilai, nilai) > cfg.total) return fail('Total pembayaran melebihi nilai kontrak');
        delete b.id;
        const q = id ? run('UPDATE bap SET data=? WHERE id=? RETURNING id', JSON.stringify(b), id)
          : run('INSERT INTO bap(data) VALUES(?) RETURNING id', JSON.stringify(b));
        const row = await q.first();
        return row ? json(row) : fail('Data tidak ditemukan', 404);
      }
      if (res !== 'sts' && res !== 'opsi') return fail('Tidak ditemukan', 404);
      if (res === 'opsi') {
        if (!b.nama?.trim()) return fail('Nama wajib diisi');
        await (id ? run('UPDATE opsi SET nama=?,info=? WHERE id=?', b.nama.trim(), b.info || '', id)
          : run('INSERT INTO opsi(jenis,nama,info) VALUES(?,?,?)', b.jenis, b.nama.trim(), b.info || '')).run();
        return json({});
      }
      const wajib = ['rekening', 'keterangan', 'pekerjaan', 'bidang', 'cv', 'lokasi', 'tahun', 'tanggal', 'pa', 'bendahara'];
      if (wajib.some(k => !b[k]) || !(b.total > 0)) return fail('Lengkapi semua isian');
      const manual = b.mode === 'manual' ? Number(b.urut) : null;
      if (b.mode === 'manual' && !(manual >= 1 && manual <= 999)) return fail('No. urut 1–999');
      const data = JSON.stringify(b);
      // Nomor otomatis dihitung dalam satu query agar tidak ganda; saat edit, nomor lama dipertahankan.
      const next = '(SELECT COALESCE(MAX(urut),0)+1 FROM sts WHERE bidang=?2 AND tahun=?3)';
      const q = id
        ? run(`UPDATE sts SET urut=COALESCE(?1, CASE WHEN bidang=?2 AND tahun=?3 THEN urut ELSE ${next} END), bidang=?2, tahun=?3, data=?4 WHERE id=?5 RETURNING id`, manual, b.bidang, b.tahun, data, id)
        : run(`INSERT INTO sts(urut,bidang,tahun,data) VALUES(COALESCE(?1,${next}),?2,?3,?4) RETURNING id`, manual, b.bidang, b.tahun, data);
      const row = await q.first();
      return row ? json(row) : fail('Data tidak ditemukan', 404);
    } catch (e) {
      console.error(e);
      return fail('Server gagal memproses', 500);
    }
  }
};
