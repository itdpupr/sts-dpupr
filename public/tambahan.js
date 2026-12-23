/* Ringkasan Beranda, status bulan, isian belum disimpan, pesan kolom, menu lipat, pratinjau HP */
(()=>{
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const LAYANAN=[['satpam','Keamanan'],['bersih','Kebersihan']];
const boleh=(p,jk)=>bolehMenu(kunciMenu(p,jk));
const pasang=(el,html)=>{if(el.dataset.h!==html){el.dataset.h=html;el.innerHTML=html}};
const buat=(id,sesudah,posisi='afterend')=>{let e=q('#'+id);if(!e){e=document.createElement('div');e.id=id;q(sesudah).insertAdjacentElement(posisi,e)}return e};
const tabrakan=b=>(b.jk||'satpam');
function beranda(){
 let kartu='';const kini=new Date(),baru=[];
 for(const[jk,nama]of LAYANAN){
  if(!['daftar','bap','kw','ringkasan'].some(p=>boleh(p,jk)))continue;
  const s=(jk==='satpam'?db.ta:db.taK||{})?.[taAktif],list=(db.bapSemua||[]).filter(b=>tabrakan(b)===jk);
  list.forEach(b=>baru.push([b.tanggal,`BAP ${nama} ${b.urut}`,b.nilai]));
  const thn=list.filter(b=>tahunKontrak(b.cfg)===String(taAktif)),bayar=thn.reduce((n,b)=>n+b.nilai,0);
  if(!(s?.total>0)){kartu+=`<div class="card info" data-jk="${jk}"><h3>${nama} ${taAktif}</h3><p>Data kontrak belum diisi.</p></div>`;continue}
  const isi=new Set(thn.flatMap(b=>Array.from({length:b.jml},(_,i)=>b.bulan+i))),th=Number(taAktif);
  const sampai=th<kini.getFullYear()?12:th>kini.getFullYear()?0:kini.getMonth()+1,kurang=BLN.slice(0,sampai).filter((_,i)=>!isi.has(i+1));
  kartu+=`<div class="card info" data-jk="${jk}"><h3>${nama} ${taAktif}</h3><span>Sisa anggaran</span><b>Rp ${rp(s.total-bayar)}</b><progress max="${s.total}" value="${bayar}" aria-label="Anggaran terpakai"></progress><p>${kurang.length?'Belum ada BAP: '+kurang.join(', '):'Semua bulan sampai saat ini sudah punya BAP.'}</p></div>`;
 }
 if(boleh('arsip')||boleh('buat'))(db.sts||[]).forEach(d=>baru.push([d.tanggal,`STS ${d.urut} · ${d.cv}`,d.total]));
 const akhir=baru.sort((a,b)=>String(b[0]).localeCompare(a[0])).slice(0,5).map(([t,n,v])=>`<li><span>${esc(n)}</span><span>${tgl(t)}</span><b>Rp ${rp(v)}</b></li>`).join('');
 pasang(buat('pantau','#beranda .layanan'),kartu+(akhir?`<div class="card akhir"><h3>Dokumen terakhir</h3><ul>${akhir}</ul></div>`:''));
}
function bulan(){
 const list=bapTA(),bisa=boleh('bap',JK);
 pasang(buat('bulan','#ringkas'),BLN.map((n,i)=>{const b=list.find(x=>x.bulan<=i+1&&i+1<x.bulan+x.jml);return`<button type="button" data-bulan="${i+1}" class="${b?'sudah':''}"${bisa?'':' disabled'}>${n}<small>${b?'✓ BAP '+esc(b.urut):'Belum'}</small></button>`}).join(''));
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-bulan]');
 if(t){const m=Number(t.dataset.bulan),b=bapTA().find(x=>x.bulan<=m&&m<x.bulan+x.jml);buka('bap');isiBap(b);if(!b){P.bap.elements.bulan.value=m;otomatis();tampilBap()}return}
 const p=e.target.closest('.intip');if(p){const v=p.nextElementSibling;p.textContent=v.classList.toggle('tampil')?'Sembunyikan pratinjau':'Lihat pratinjau'}
});
for(const v of qa('#pvbap,#pvkw,#pvrk'))v.insertAdjacentHTML('beforebegin','<button type="button" class="intip">Lihat pratinjau</button>');

// Isian belum disimpan
let kotor=null;
const masih=()=>kotor&&kotor.isConnected&&kotor.getClientRects().length;
const lanjut=()=>{if(masih()&&!confirm('Isian belum disimpan. Tinggalkan halaman ini?'))return false;kotor=null;return true};
const tolak=e=>{e.preventDefault();e.stopImmediatePropagation()};
document.addEventListener('input',e=>{
 if(e.target.name==='bap'&&e.target.closest('#fk')){if(!lanjut()){e.target.value=idKw;tolak(e)}return}
 const f=e.target.closest('#f,#fb,#fk,#setup form,.ttd');if(f&&e.isTrusted&&e.target.name!=='segar')kotor=f;
 const l=e.target.closest('label');e.target.classList.remove('keliru');l?.querySelector('.pesan')?.remove();
},true);
document.addEventListener('click',e=>{if(e.target.closest('aside nav button,#akun,#panduan,[data-tab],[data-ke],[data-bulan],#bapBaru,#baru,#tambahBap,[data-isi]')&&!lanjut())tolak(e)},true);
document.addEventListener('change',e=>{if(e.target.id==='ta'&&!lanjut()){e.target.value=taAktif;tolak(e)}},true);
addEventListener('beforeunload',e=>{if(masih())e.preventDefault()});
const asli=fetch;window.fetch=async(u,o)=>{const r=await asli(u,o);if(r.ok&&o?.method&&o.method!=='GET'&&u!=='/api/asisten'&&u!=='/api/persona')kotor=null;return r};

// Pesan di bawah kolom
function keliru(el,pesan){
 el.classList.add('keliru');const l=el.closest('label');if(!l)return;
 let s=l.querySelector('.pesan');if(!s){s=document.createElement('small');s.className='pesan';l.append(s)}s.textContent=pesan;
}
document.addEventListener('invalid',e=>{const el=e.target,v=el.validity;e.preventDefault();
 keliru(el,v.valueMissing?'Wajib diisi':v.tooShort?`Minimal ${el.minLength} karakter`:v.patternMismatch?el.title||'Format tidak sesuai':v.rangeUnderflow?`Minimal ${el.min}`:'Isian tidak valid');
 if(el.form.querySelector(':invalid')===el)el.focus();
},true);
document.addEventListener('click',e=>{const t=e.target.closest('.ttd [data-a]');if(!t||t.dataset.a==='hapus')return;
 for(const n of['nama','jabatan']){const el=t.closest('.ttd').querySelector(`[name=${n}]`);if(!el.value.trim())keliru(el,'Wajib diisi')}},true);

let aktif='';
setInterval(()=>{
 if(document.body.classList.contains('luar')){kotor=null;return}
 if(typeof db==='undefined'||!db?.menu||!taAktif)return;
 const on=q('aside nav button.on'),k=on?on.dataset.p+(on.dataset.jk||''):'';
 // Menu layanan lain dilipat hanya saat berpindah halaman.
 if(k!==aktif){aktif=k;const d=on?.closest('details');if(d)qa('aside details').forEach(x=>x.open=x===d)}
 if(on?.dataset.p==='beranda')beranda();
 if(on?.dataset.p==='daftar')bulan();
},500);
})();
