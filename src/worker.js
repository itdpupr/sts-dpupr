const json = (d, status = 200) => Response.json(d, { status });
const fail = (error, status = 400) => json({ error }, status);

const SESI = 8 * 3600;
const akun = env => ({ admin: env.ADMIN_PASSWORD, petugas: env.USER_PASSWORD });
const tanda = async (password, isi) => {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(isi)))].map(x => x.toString(16).padStart(2, '0')).join('');
};
// Akun admin dan petugas berasal dari secret Cloudflare; akun lain disimpan di tabel akun.
const tabelAkun = db => db.prepare('CREATE TABLE IF NOT EXISTS akun(id INTEGER PRIMARY KEY, user TEXT NOT NULL UNIQUE, peran TEXT NOT NULL, hash TEXT NOT NULL)').run();
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
const hashSandi = async (pass, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) => {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 20000 }, key, 256);
  return `${salt}:${hex(bits)}`;
};
const buatSesi = async (user, kunci) => {
  const isi = `${Date.now() + SESI * 1000}.${user}`;
  return kuki(`${isi}.${await tanda(kunci, isi)}`, SESI);
};
const sesi = async (req, env) => {
  const [, exp, user, sig] = req.headers.get('cookie')?.match(/(?:^|; )sesi=(\d+)\.([a-z]{3,20})\.([0-9a-f]+)/) || [];
  if (!user || !(exp > Date.now()) || !env.ADMIN_PASSWORD) return null;
  let kunci, role = user;
  if (Object.hasOwn(akun(env), user)) kunci = akun(env)[user];
  else {
    const row = await env.DB.prepare('SELECT peran, hash FROM akun WHERE user=?').bind(user).first().catch(() => null);
    if (row) { kunci = env.ADMIN_PASSWORD + row.hash; role = row.peran; }
  }
  return kunci && sig === await tanda(kunci, `${exp}.${user}`) ? { user, role } : null;
};
const kuki = (v, umur) => ({ 'Set-Cookie': `sesi=${v}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${umur}` });

export default {
  async fetch(req, env) {
    const [, api, res, id] = new URL(req.url).pathname.split('/');
    if (api !== 'api') return env.ASSETS?.fetch(req) ?? new Response('Tidak ditemukan', { status: 404 });
    const db = env.DB, m = req.method;
    const run = (q, ...v) => db.prepare(q).bind(...v);
    try {
      const saya = await sesi(req, env), role = saya?.role, admin = role === 'admin';
      if (res === 'login' && m === 'POST') {
        const { user, pass } = await req.json();
        if (!env.ADMIN_PASSWORD) return fail('ADMIN_PASSWORD belum dibuat di Cloudflare', 500);
        const nama = String(user || '').trim().toLowerCase();
        let kunci;
        if (Object.hasOwn(akun(env), nama)) {
          if (akun(env)[nama] && pass === akun(env)[nama]) kunci = pass;
        } else {
          await tabelAkun(db);
          const row = await run('SELECT hash FROM akun WHERE user=?', nama).first();
          if (row && await hashSandi(String(pass || ''), row.hash.split(':')[0]) === row.hash) kunci = env.ADMIN_PASSWORD + row.hash;
        }
        if (!kunci) {
          await new Promise(r => setTimeout(r, 1000));
          return fail('Username atau password salah', 401);
        }
        return Response.json({}, { headers: await buatSesi(nama, kunci) });
      }
      if (res === 'logout' && m === 'POST') return Response.json({}, { headers: kuki('', 0) });
      if (!role) return fail('Silakan login', 401);
      if (m === 'GET') {
        const [opsi, sts] = await db.batch([run('SELECT * FROM opsi ORDER BY nama'), run('SELECT * FROM sts ORDER BY id DESC')]);
        let daftar = [];
        if (admin) {
          await tabelAkun(db);
          daftar = (await run('SELECT id, user, peran FROM akun ORDER BY user').all()).results;
        }
        return json({ admin, user: saya.user, akun: daftar, bawaan: admin ? Object.keys(akun(env)).filter(k => akun(env)[k]) : [], opsi: opsi.results, sts: sts.results.map(r => ({ ...JSON.parse(r.data), id: r.id, urut: r.urut })) });
      }
      if (res === 'akun') {
        if (!admin) return fail('Hanya admin yang boleh mengelola akun', 403);
        await tabelAkun(db);
        const lama = id ? await run('SELECT * FROM akun WHERE id=?', id).first() : null;
        if (id && !lama) return fail('Akun tidak ditemukan', 404);
        if (m === 'DELETE') {
          if (lama?.user === saya.user) return fail('Akun yang sedang dipakai tidak bisa dihapus');
          await run('DELETE FROM akun WHERE id=?', id).run();
          return json({});
        }
        const d = await req.json();
        const nama = String(d.user || '').trim().toLowerCase(), sandi = String(d.pass || '');
        if (!/^[a-z]{3,20}$/.test(nama)) return fail('Username 3–20 huruf, tanpa angka atau spasi');
        if (Object.hasOwn(akun(env), nama)) return fail('Username admin dan petugas sudah dipakai akun bawaan');
        if (!['admin', 'petugas'].includes(d.peran)) return fail('Pilih peran akun');
        if ((!lama || sandi) && (sandi.length < 8 || sandi.length > 100)) return fail('Password minimal 8 karakter');
        const diriSendiri = lama?.user === saya.user;
        if (diriSendiri && (nama !== lama.user || d.peran !== lama.peran)) return fail('Username dan peran akun sendiri tidak bisa diubah');
        if (await run('SELECT id FROM akun WHERE user=? AND id IS NOT ?', nama, lama?.id ?? null).first()) return fail('Username sudah dipakai');
        const hash = sandi ? await hashSandi(sandi) : lama.hash;
        await (lama ? run('UPDATE akun SET user=?, peran=?, hash=? WHERE id=?', nama, d.peran, hash, lama.id)
          : run('INSERT INTO akun(user,peran,hash) VALUES(?,?,?)', nama, d.peran, hash)).run();
        // Ganti password sendiri: buat sesi baru agar tidak keluar otomatis.
        return diriSendiri ? Response.json({}, { headers: await buatSesi(nama, env.ADMIN_PASSWORD + hash) }) : json({});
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
