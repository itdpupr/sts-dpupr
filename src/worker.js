const json = (d, status = 200) => Response.json(d, { status });
const fail = (error, status = 400) => json({ error }, status);

export default {
  async fetch(req, env) {
        if (!env.APP_PASSWORD || req.headers.get('authorization') !== 'Basic ' + btoa('sts:' + env.APP_PASSWORD))
      return new Response('Perlu login', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="STS"' } });
    const [, api, res, id] = new URL(req.url).pathname.split('/');
    if (api !== 'api') return env.ASSETS.fetch(req);
    const db = env.DB, m = req.method;
    const run = (q, ...v) => db.prepare(q).bind(...v);
    const admin = env.ADMIN_PIN && req.headers.get('x-pin') === env.ADMIN_PIN;
    try {
      if (m === 'GET') {
        const [opsi, sts] = await db.batch([run('SELECT * FROM opsi ORDER BY nama'), run('SELECT * FROM sts ORDER BY id DESC')]);
        return json({ opsi: opsi.results, sts: sts.results.map(r => ({ ...JSON.parse(r.data), id: r.id, urut: r.urut })) });
      }
      if ((res === 'opsi' || m === 'DELETE') && !admin) return fail('PIN admin salah', 401);
      if (m === 'DELETE') {
        await run(`DELETE FROM ${res === 'opsi' ? 'opsi' : 'sts'} WHERE id=?`, id).run();
        return json({});
      }
      const b = await req.json();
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
