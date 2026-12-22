const json = (d, status = 200) => Response.json(d, { status });
const fail = (error, status = 400) => json({ error }, status);

const SESI = 8 * 3600;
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
        const [opsi, sts] = await db.batch([run('SELECT * FROM opsi ORDER BY nama'), run('SELECT * FROM sts ORDER BY id DESC')]);
        return json({ admin, user: role, opsi: opsi.results, sts: sts.results.map(r => ({ ...JSON.parse(r.data), id: r.id, urut: r.urut })) });
      }
      if ((res === 'opsi' || m === 'DELETE') && !admin) return fail('Login admin diperlukan', 401);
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
