/* Si Gaspol: maskot asisten. Pengingat dihitung di browser (tanpa AI); Gemini hanya untuk tanya-jawab. */
(()=>{
const $m=s=>document.querySelector(s);
const TUNDA=2*3600e3; // "Nanti Aja" menyembunyikan pengingat selama 2 jam
const simpan=(k,v)=>{try{localStorage.setItem('gaspol_maskot_'+k+'_'+db.user,JSON.stringify(v))}catch{}};
const ambil=(k,def)=>{try{return JSON.parse(localStorage.getItem('gaspol_maskot_'+k+'_'+db.user))??def}catch{return def}};
const tampak=el=>{if(!el||!el.getClientRects().length)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return s.visibility!=='hidden'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight};

document.body.insertAdjacentHTML('beforeend',`
<div id="mk" data-mood="senang" hidden>
 <button type="button" id="mk-chat" aria-label="Buka chat" title="Buka chat"><svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 3C10 3 3 8.5 3 16c0 4 2 7.300 5.500 9.600L7 33l8.500-4.600c1.400.3 2.900.6 4.500.6 10 0 17-5.500 17-13S30 3 20 3z"/><path class="titik" d="M12 16h.01M20 16h.01M28 16h.01"/></svg></button>
 <button type="button" id="mk-badan" aria-label="Si Gaspol, asisten. Klik untuk melihat keadaan sistem; bisa digeser.">
  <svg viewBox="-30 0 160 130" aria-hidden="true"><defs><radialGradient id="mkb" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#7b9bf5"/><stop offset="1" stop-color="#132a6e"/></radialGradient><radialGradient id="mkk" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fffaea"/><stop offset="1" stop-color="#dcc283"/></radialGradient></defs><ellipse class="bayang" cx="50" cy="124" rx="30" ry="4"/><g class="apung"><g transform="translate(-10 2) scale(.6)"><path d="M80 190v10M92 190v10M108 190v10M120 190v10" fill="none" stroke="#d9ad52" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 66 36 20 80 46Q100 40 120 46L164 20 148 66Q170 96 162 142Q150 192 100 192Q50 192 38 142Q30 96 52 66Z" fill="url(#mkb)" stroke="#14213d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 128Q100 110 134 128Q136 182 100 186Q64 182 66 128Z" fill="url(#mkk)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 150l8 7 8-7M102 150l8 7 8-7M92 168l8 7 8-7" fill="none" stroke="#b98c33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 118h20l-6 10 8 30-12 12-12-12 8-30z" fill="#c0392b" stroke="#14213d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="74" cy="82" r="30" fill="url(#mkk)" stroke="none" stroke-width="0"/><circle cx="126" cy="82" r="30" fill="url(#mkk)" stroke="none" stroke-width="0"/><g class="mata"><ellipse cx="76" cy="83" rx="9" ry="10" fill="#14213d"/><ellipse cx="79" cy="79" rx="2.5" ry="3" style="fill:#fff"/><ellipse cx="124" cy="83" rx="9" ry="10" fill="#14213d"/><ellipse cx="127" cy="79" rx="2.5" ry="3" style="fill:#fff"/></g><path class="pejam" d="M62 84q12 10 24 0M114 84q12 10 24 0" fill="none" stroke="#14213d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="74" cy="82" r="27" fill="none" stroke="#d9ad52" stroke-width="6"/><circle cx="126" cy="82" r="27" fill="none" stroke="#d9ad52" stroke-width="6"/><path d="M101 80h-2" fill="none" stroke="#d9ad52" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path id="mk-alis"/><path id="mk-mulut" hidden/><path d="M89 104H111L100 122Z" fill="#ffc531" stroke="#14213d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g class="santai-kiri"><g class="turun"><path d="M46 112Q20 134 34 166Q52 156 56 130Z" fill="url(#mkb)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g class="naik"><path d="M50 116Q12 96 10 58Q40 70 54 100Z" fill="url(#mkb)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g><g class="santai-kanan"><g class="turun"><path d="M154 112Q180 134 166 166Q148 156 144 130Z" fill="url(#mkb)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g class="naik"><path d="M150 116Q188 96 190 58Q160 70 146 100Z" fill="url(#mkb)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g class="dagu"><path d="M154 114Q170 150 120 122Q132 108 154 114Z" fill="url(#mkb)" stroke="#14213d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g><path class="keringat" d="M170 30q10 16 0 22q-10-6 0-22z" fill="#5aa9ff" stroke="#14213d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g class="gelembung"><circle cx="166" cy="44" r="7" fill="#fff" stroke="#14213d" stroke-width="3"/><circle cx="180" cy="22" r="11" fill="#fff" stroke="#14213d" stroke-width="3"/></g><text class="z" x="156" y="40">z z</text></g><g id="mk-tunjuk"><path d="M0 0H26"/><path class="jari" d="M26 -3L42 -6M26 0H46M26 3L42 6"/></g></g></svg>
  <span id="mk-angka" hidden></span>
 </button>
</div>
<div id="mk-balon" role="dialog" aria-label="Pesan Si Gaspol" hidden>
 <button type="button" id="mk-tutup" aria-label="Tutup pesan">×</button>
 <div id="mk-teks" aria-live="polite"></div>
 <button type="button" id="mk-atur" aria-label="Atur kepribadian" title="Atur kepribadian">⚙</button>
 <form id="mk-persona" hidden>
  <label>Nama asisten<input name="nama" maxlength="30" placeholder="Si Gaspol"></label>
  <label>Kepribadian<select name="sifat"><option>ramah</option><option>ceria dan penyemangat</option><option>tegas dan disiplin</option><option>tenang dan teliti</option><option>humoris</option></select></label>
  <label>Cara bicara<select name="gaya"><option>santai dan sopan</option><option>formal dan baku</option><option>gaul</option><option>singkat, langsung ke inti</option></select></label>
  <label>Panggil saya<input name="sapaan" maxlength="20" placeholder="Kak"></label>
  <label>Pesan gaya tambahan<input name="catatan" maxlength="200" placeholder="mis. selipkan pantun"></label>
  <label>Bacakan jawaban<select name="suara"><option value="tidak">tidak</option><option value="ya">ya</option></select></label>
  <button class="pri">Simpan</button>
 </form>
 <ul id="mk-daftar"></ul>
 <div id="mk-aksi"></div>
 <form id="mk-tanya"><input name="tanya" maxlength="300" placeholder="Tanya Si Gaspol…" aria-label="Tanya Si Gaspol" autocomplete="off"><button class="pri">Kirim</button></form>
</div>`);
const mk=$m('#mk'),balon=$m('#mk-balon'),lengan=$m('#mk-tunjuk');

/* --- ekspresi burung hantu: alis; sayap, mata, dan hiasan diatur di maskot.css --- */
const ALIS={panik:'M58 46 88 56M142 46 112 56',cemas:'M58 56 86 46M142 56 114 46',tegas:'M58 46 88 55M142 46 112 55',pikir:'M60 52h28M114 56l28-12',sedih:'M58 58 86 48M142 58 114 48'};
function rasa(m){mk.dataset.mood=m;$m('#mk-alis').setAttribute('d',ALIS[m]||'')}
rasa('senang');

/* --- keadaan sistem --- */
const LAYANAN=[['satpam','','satpam','satpam','Keamanan','s_satpam'],['bersih','k_','tenaga kebersihan','petugas kebersihan','Kebersihan','s_kebersihan']];
// Bulan berurutan diringkas (Maret sampai Juni); yang terpisah disebut satu per satu.
const daftarBulan=m=>{const g=[];for(const x of m){const a=g[g.length-1];if(a&&x===a[1]+1)a[1]=x;else g.push([x,x])}
 const t=g.flatMap(([a,z])=>z-a>1?[`${BLN[a-1]} sampai ${BLN[z-1]}`]:a===z?[BLN[a-1]]:[BLN[a-1],BLN[z-1]]);
 return t.length<3?t.join(' dan '):`${t.slice(0,-1).join(', ')}, dan ${t[t.length-1]}`};
const nav=(p,jk)=>`aside nav [data-p=${p}]${jk?`[data-jk=${jk}]`:''}`;
function keadaan(){
 const L=[],kini=new Date(),th=kini.getFullYear(),bln=kini.getMonth()+1,ringkas=[`Tanggal hari ini: ${kini.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}`];
 for(const[jk,p,sebut,penerima,nama,izinSet]of LAYANAN){
  const lihat=['daftar','bap','kw','ringkasan'].some(x=>bolehMenu(p+x));if(!lihat&&!bolehMenu(izinSet))continue;
  const s=(jk==='satpam'?db.ta:db.taK||{})?.[th];
  if(!(s?.spk&&s.total>0)){
   const bisa=bolehMenu(izinSet);ringkas.push(`${nama} ${th}: data kontrak belum diisi.`);
   L.push({id:`kontrak-${jk}-${th}`,mood:'cemas',teks:`Data kontrak ${nama} ${th} belum diisi, jadi BAP belum bisa dibuat.`+(bisa?'':' Minta admin mengisinya, ya.'),
    aksi:bisa?['Isi sekarang',()=>bukaSetting(jk==='satpam'?'satpam':'kebersihan',th)]:null,sasar:[nav('setup'),'#menu']});continue}
  if(!lihat)continue;
  const list=(db.bapSemua||db.bap).filter(b=>(b.jk||'satpam')===jk&&tahunKontrak(b.cfg)===String(th));
  const isi=new Set(list.flatMap(b=>Array.from({length:b.jml},(_,i)=>b.bulan+i))),bayar=list.reduce((n,b)=>n+b.nilai,0);
  const kurang=Array.from({length:bln},(_,i)=>i+1).filter(m=>!isi.has(m)),nm=kurang.map(m=>BLN[m-1]);
  ringkas.push(`${nama} ${th}: nilai kontrak Rp ${rp(s.total)}, sudah dibayar Rp ${rp(bayar)}, sisa Rp ${rp(s.total-bayar)}. Bulan tanpa BAP sampai sekarang: ${nm.join(', ')||'tidak ada'}.`);
  if(kurang.length){
   const bisa=bolehMenu(p+'bap');
   L.push({id:`bap-${jk}-${th}-${kurang.join('.')}`,mood:'panik',jk,
    teks:`Gaji ${sebut} ${daftarBulan(kurang)} belum dikerjain! `+(bisa?`Buruan kerjain sekarang biar ${penerima} bisa gajian!`:'Tolong ingatkan petugas yang membuat BAP, ya.'),
    aksi:bisa?['Buat BAP',()=>buatBap(jk,th,kurang[0])]:null,sasar:[`#bulan [data-bulan="${kurang[0]}"]`,nav('bap',jk),nav('daftar',jk),`[data-ke][data-jk=${jk}]`,'#menu']});
   const belum=12-isi.size,perlu=Math.round(bulanan(s)*belum);
   if(perlu>s.total-bayar+1)L.push({id:`dana-${jk}-${th}`,mood:'cemas',teks:`Awas, sisa anggaran ${nama} Rp ${rp(s.total-bayar)} tidak cukup untuk ${belum} bulan yang belum dibayar (perlu Rp ${rp(perlu)}).`,
    aksi:['Lihat daftar',()=>keMenu('daftar',jk,th)],sasar:[nav('daftar',jk),'#ringkas','#menu']});
  }
  // Menjelang ganti tahun
  if(bln===12&&bolehMenu(izinSet)&&!(jk==='satpam'?db.ta:db.taK||{})?.[th+1])
   L.push({id:`ta-${jk}-${th+1}`,mood:'cemas',teks:`Sebentar lagi ganti tahun! Data kontrak ${nama} ${th+1} belum disiapkan.`,aksi:['Buka Pengaturan',()=>bukaSetting(jk==='satpam'?'satpam':'kebersihan',th)],sasar:[nav('setup'),'#menu']});
 }
 if(bolehMenu('s_ttd')&&!db.opsi.some(o=>o.jenis==='ttd'))
  L.push({id:'ttd',mood:'cemas',teks:'Daftar penandatangan masih kosong. Isi dulu supaya dokumen lengkap.',aksi:['Isi sekarang',()=>bukaSetting('ttd')],sasar:[nav('setup'),'#menu']});
 if(bolehMenu('s_cv')&&bolehMenu('buat')&&!db.opsi.some(o=>o.jenis==='cv'&&o.nama!=='NAMA CV'))
  L.push({id:'cv',mood:'cemas',teks:'Daftar CV belum diisi, STS belum bisa dibuat dengan benar.',aksi:['Isi sekarang',()=>bukaSetting('cv')],sasar:[nav('setup'),'#menu']});
 if(bolehMenu('arsip')||bolehMenu('buat'))ringkas.push(`STS tahun ${th}: ${db.sts.filter(d=>String(d.tahun)===String(th)).length} dokumen.`);
 return{L,ringkas};
}

/* --- tindakan tombol --- */
function aktifkanTA(t){if(db.ta[t]){taAktif=String(t);pilihTA(t)}}
function keMenu(p,jk,th){const b=$m(nav(p,jk));if(!b)return false;const lama=taAktif;aktifkanTA(th);b.click();
 if(!b.classList.contains('on')){aktifkanTA(lama);return false} // dibatalkan karena ada isian belum disimpan
 if(innerWidth<860)document.body.classList.add('hide');return true}
function buatBap(jk,th,bulan){
 if(!keMenu('bap',jk,th))return;
 P.bap.elements.bulan.value=bulan;otomatis();tampilBap();
 ucap({mood:'senang',teks:`Sip! Bulan ${BLN[bulan-1]} sudah saya pilihkan. Isi nomor urut dan tanggal BAP, lalu tekan Simpan BAP.`,sasar:['#fb [name=urut]']});
}
function bukaSetting(t,th){
 const b=$m(nav('setup'));if(!b)return;b.click();if(!b.classList.contains('on'))return;
 if(th){aktifkanTA(th)}tab=t;setup();if(innerWidth<860)document.body.classList.add('hide');
 ucap({mood:'senang',teks:'Di sini tempatnya. Lengkapi isiannya lalu simpan.',sasar:['#setup .isi']});
}

/* --- posisi dan gerak --- */
let sasar=null,rumah=null,digeser=false;
const ukuran=()=>({w:mk.offsetWidth||110,h:mk.offsetHeight||104});
const TEPI=20;
const lebarLayar=()=>document.documentElement.clientWidth; // tidak termasuk scrollbar
const jepit=(x,y)=>{const{w,h}=ukuran();return{x:Math.max(8,Math.min(x,lebarLayar()-w-TEPI)),y:Math.max(8,Math.min(y,innerHeight-h-12))}};
const posRumah=()=>jepit(rumah?rumah.x*innerWidth:innerWidth,rumah?rumah.y*innerHeight:innerHeight);
function pindah(x,y){
 if(mk.style.left&&Math.hypot(x-parseFloat(mk.style.left),y-parseFloat(mk.style.top))>30){mk.classList.add('terbang');clearTimeout(pindah.t);pindah.t=setTimeout(()=>mk.classList.remove('terbang'),750)}
 mk.style.left=x+'px';mk.style.top=y+'px';
}
let tandai=null;
function sorotSasaran(el){if(tandai===el)return;tandai?.classList.remove('mk-sasaran');tandai=el;el?.classList.add('mk-sasaran')}
function letakkan(){
 if(mk.hidden)return;
 const el=!balon.hidden&&sasar?sasar.map($m).find(tampak):null;
 sorotSasaran(el);
 const{w,h}=ukuran();
 // Mode chat: maskot diam di tempatnya sekarang
 let p=kini?.diam&&mk.style.left?jepit(parseFloat(mk.style.left),parseFloat(mk.style.top)):posRumah();
 if(el){
  const r=el.getBoundingClientRect(),cy=r.top+r.height/2-h*.6;
  p=r.right+w+10<innerWidth?jepit(r.right+10,cy):r.left-w-10>0?jepit(r.left-w-10,cy):jepit(r.right-w,r.bottom+8);
 }
 pindah(p.x,p.y);
 const rmh=posRumah();mk.classList.toggle('pergi',Math.hypot(p.x-rmh.x,p.y-rmh.y)>12);
 if(el){ // arahkan lengan dari bahu ke tengah sasaran
  const r=el.getBoundingClientRect(),skala=w/160,tx=r.left+r.width/2,kiri=tx<p.x+w/2;
  const bx=kiri?24:76,sx=p.x+(bx+30)*skala,sy=p.y+76*skala;
  const sudut=Math.atan2(r.top+r.height/2-sy,tx-sx)*180/Math.PI;
  lengan.setAttribute('transform',`translate(${bx} 76) rotate(${sudut.toFixed(1)})`);mk.dataset.tunjuk=kiri?'kiri':'kanan';
 }else delete mk.dataset.tunjuk;
 if(!balon.hidden)letakkanBalon(p,el);
}
function letakkanBalon(p,el){
 const{w,h}=ukuran(),bw=balon.offsetWidth,bh=balon.offsetHeight,r=el?.getBoundingClientRect();
 const calon=[[p.x+w/2-bw/2,p.y-bh-8],[p.x+w/2-bw/2,p.y+h+8],[p.x+w+8,p.y+h-bh],[p.x-bw-8,p.y+h-bh]]
  .map(([x,y])=>[Math.max(12,Math.min(x,lebarLayar()-bw-TEPI)),Math.max(12,Math.min(y,innerHeight-bh-TEPI))]);
 const tabrak=([x,y],a)=>a&&x<a.right&&x+bw>a.left&&y<a.bottom&&y+bh>a.top,badan={left:p.x,right:p.x+w,top:p.y,bottom:p.y+h};
 const[x,y]=calon.find(c=>!tabrak(c,r)&&!tabrak(c,badan))||calon.find(c=>!tabrak(c,r))||calon[0];
 balon.style.left=x+'px';balon.style.top=y+'px';
}

/* --- kepribadian, data, dan tindakan AI --- */
let profilAI={};
const persona=()=>profilAI;
async function muatPersona(u){
 profilAI=ambil('persona',{}); // cadangan: pengaturan lama di browser
 try{const r=await fetch('/api/persona');const j=await r.json();if(r.ok&&j.persona&&db.user===u)profilAI=j.persona}catch{}
}
const salam=()=>{const j=new Date().getHours();return j<11?'Pagi':j<15?'Siang':j<18?'Sore':'Malam'};
const acak=a=>a[Math.floor(Math.random()*a.length)];
const namaBot=()=>persona().nama||'Si Gaspol';
function dataSistem(){
 const{ringkas,L}=keadaan(),D=[`Nama pengguna: ${db.nama||db.user}. Waktu: ${salam().toLowerCase()} hari.`,...ringkas,...L.map(x=>'Perlu dikerjakan: '+x.teks),'Halaman terbuka: '+($m('aside nav button.on')?.textContent||'-')];
 if(bolehMenu('arsip'))D.push('STS terbaru:',...db.sts.slice(0,25).map(d=>`${nomor(d)} | ${d.tanggal} | ${d.cv} | ${d.pekerjaan} | Rp ${rp(d.total)}`));
 for(const b of(db.bapSemua||db.bap||[]).filter(b=>bolehMenu(((b.jk||'satpam')==='satpam'?'':'k_')+'daftar')).slice(0,30))D.push(`BAP ${b.jk||'satpam'} ${b.urut}: ${b.tanggal}, mulai bulan ${b.bulan}, ${b.jml} bulan, Rp ${rp(b.nilai)}`);
 D.push('PANDUAN:',...langkahPanduan().map(l=>`${l[1]}: ${l[2]}`));
 D.push('LAPORAN (sudah dihitung):',...laporan().slice(1).map(r=>r.join(' | ')));
 // Isian diletakkan di depan agar tidak terpotong.
 for(const[id,f]of formAI())D.unshift(`ISIAN form ${id}:`,...isianAI(f).map(([k,e])=>`${k} (${e.closest('label')?.firstChild?.textContent.trim()||e.placeholder||''})${e.options?' pilihan: '+[...e.options].slice(0,15).map(o=>o.value).join(';'):''} = ${e.value}`));
 return D.join('\n');
}
// Hanya tindakan dalam daftar ini yang dijalankan; menyimpan tetap lewat tombol pengguna.
function jalankan(a,o){
 const p=a.jk==='bersih'?'k_':'',jk=a.jk==='bersih'?'bersih':'satpam';
 if(a.t==='panduan'){tutup();mulaiPanduan();return true}
 if(a.t==='bap'){const m=Number(a.bulan);if(!bolehMenu(p+'bap')||!(m>=1&&m<=12)||!keMenu('bap',jk))return false;P.bap.elements.bulan.value=m;otomatis();tampilBap();return true}
 if(a.t==='cari'){if(!bolehMenu('arsip')||!keMenu('arsip'))return false;const c=$m('#cari');c.value=String(a.q||'');c.dispatchEvent(new Event('input',{bubbles:true}));return true}
 if(a.t==='buka'){
  if(a.menu==='setup'){const b=$m(nav('setup'));if(!b||!bolehMenu('setup'))return false;b.click();if(/^(ttd|cv|satpam|kebersihan)$/.test(a.tab)&&bolehMenu('s_'+a.tab)){tab=a.tab;setup()}return true}
  if(!/^(beranda|buat|arsip|daftar|bap|kw)$/.test(a.menu))return false;
  const per=['daftar','bap','kw'].includes(a.menu);return bolehMenu((per?p:'')+a.menu)&&keMenu(a.menu,per?jk:undefined)}
 if(a.t==='laporan'){unduhLaporan();return true}
 if(a.t==='isi'){
  const f=formAI().find(([k])=>k===a.form)?.[1];if(!f)return false;
  const F=new Map(isianAI(f));let n=0;
  for(const[k,v]of Object.entries(a.isian||{})){const e=F.get(k);if(!e||e.readOnly||e.disabled)continue;
   if(e.type==='checkbox'||e.type==='radio')e.checked=!!v&&v!=='false';else e.value=e.classList.contains('rp')&&!isNaN(v)?rp(Number(v)):v;
   for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}));n++}
  if(n)o.simpan=f;return n>0}
 return false;
}

// Formulir yang boleh diisi AI: tanpa akun dan kata sandi.
const formAI=()=>[...document.querySelectorAll('#f,#fb,#fk,#setup form')].filter(f=>f.getClientRects().length&&!f.matches('#fa,.profil')&&!f.querySelector('[type=password]')).map((f,i)=>[f.id||'s'+i,f]);
const isianAI=f=>[...f.elements].map((e,i)=>[e.name||e.id||'#'+i,e]).filter(([,e])=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&!/^(hidden|password|file|submit|button)$/.test(e.type));
// Angka laporan dihitung di sini, bukan oleh AI.
function laporan(){
 const th=String(taAktif),R=[['Jenis','Tahun','Bulan','Nilai (Rp)']];
 const isi=(nama,a)=>{a.forEach((v,i)=>v&&R.push([nama,th,BLN[i],Math.round(v)]));R.push([nama,th,'TOTAL',Math.round(a.reduce((x,y)=>x+y,0))])};
 for(const[jk,p,,,nama]of LAYANAN){if(!bolehMenu(p+'daftar'))continue;const a=Array(12).fill(0);
  for(const b of(db.bapSemua||db.bap||[]))if((b.jk||'satpam')===jk&&tahunKontrak(b.cfg)===th)for(let i=0;i<b.jml;i++)a[b.bulan-1+i]+=b.nilai/b.jml;isi('BAP '+nama,a)}
 if(bolehMenu('arsip')){const a=Array(12).fill(0);for(const d of db.sts)if(String(d.tahun)===th){const m=new Date(d.tanggal).getMonth();if(m>=0)a[m]+=Number(d.total)||0}isi('STS',a)}
 return R;
}
function unduhLaporan(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+laporan().map(r=>r.join(';')).join('\n')],{type:'text/csv'}));
 a.download=`laporan-gaspol-${taAktif}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
const bacakan=t=>{if(persona().suara!=='ya'||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';speechSynthesis.speak(u)};

/* --- balon bicara --- */
let obrolan=[];
let kini=null,sibuk=false,diamSejak=Date.now();
function tombol(label,fn,utama){const b=document.createElement('button');b.type='button';b.textContent=label;if(utama)b.className='pri';b.onclick=fn;return b}
function gelembung(siapa,teks){const d=document.createElement('div');d.className='mk-'+siapa;d.textContent=teks;return d}
function bukaChat(){
 if(kini?.diam)return tutup();
 if(obrolan.length)tampilObrolan(sibuk?'pikir':'senang');
 else ucap({mood:'senang',teks:`${salam()}, ${persona().sapaan||'Kak'}! ${namaBot()} di sini. ${acak(['Lagi ngerjain apa?','Ada yang mau dibereskan bareng?','Cerita aja, mau dibantu apa?'])}`,diam:true});
 $m('#mk-tanya input').focus();
}
function ucap(pesan,daftar=[]){
 kini=pesan;sasar=pesan.sasar||null;rasa(pesan.mood);diamSejak=Date.now();
 const kotak=$m('#mk-teks');
 if(pesan.obrolan)kotak.replaceChildren(...obrolan.slice(-6).flatMap(o=>[gelembung('saya',o.q),gelembung('dia',o.a)]));
 else kotak.textContent=pesan.teks;
 $m('#mk-daftar').replaceChildren(...daftar.map(d=>{const li=document.createElement('li');li.append(tombol(d.teks,()=>ucap(d)));return li}));
 const aksi=[];
 if(pesan.aksi)aksi.push(tombol(pesan.aksi[0],()=>{tutup();pesan.aksi[1]()},true));
 if(pesan.id)aksi.push(tombol('Nanti Aja',()=>nanti(pesan.id)));
 $m('#mk-aksi').replaceChildren(...aksi);
 $m('#mk-tanya').hidden=false;$m('#mk-persona').hidden=true;kotak.hidden=false;$m('#mk-atur').hidden=!pesan.diam;
 $m('#mk-tanya input').placeholder=`Tanya atau suruh ${namaBot()}…`;
 balon.classList.toggle('obrolan',!!pesan.diam);
 balon.hidden=false;letakkan();kotak.scrollTop=pesan.obrolan?kotak.scrollHeight:0;
 // Petunjuk singkat (tanpa tombol) menutup sendiri
 if(!pesan.id&&!pesan.aksi&&pesan.sasar)setTimeout(()=>{if(kini===pesan)tutup()},8000);
}
function tutup(){window.speechSynthesis?.cancel();balon.hidden=true;sasar=null;kini=null;letakkan()}
function nanti(id){
 simpan('tunda',{...ambil('tunda',{}),[id]:Date.now()+TUNDA});
 $m('#mk-aksi').replaceChildren();$m('#mk-daftar').replaceChildren();$m('#mk-tanya').hidden=true;
 $m('#mk-teks').textContent='Oke deh… nanti saya ingatkan lagi, ya.';sasar=null;kini={};rasa('sedih');letakkan();
 const k=kini;setTimeout(()=>{if(kini===k)tutup()},2500);
}
function panel(){
 const{L}=keadaan();
 if(!L.length)return ucap({mood:'senang',teks:'Semua aman! Tidak ada pekerjaan yang tertinggal sampai bulan ini.'},[]);
 ucap(L[0],L.slice(1));
 $m('#mk-aksi').append(tombol('Sembunyikan saya',()=>{simpan('mati',true);tutup()}));letakkan();
}

/* --- interaksi --- */
let tarik=null;
const badan=$m('#mk-badan');
badan.addEventListener('pointerdown',e=>{tarik={x:e.clientX,y:e.clientY,l:mk.offsetLeft,t:mk.offsetTop,gerak:false};badan.setPointerCapture(e.pointerId)});
badan.addEventListener('pointermove',e=>{if(!tarik)return;const dx=e.clientX-tarik.x,dy=e.clientY-tarik.y;if(!tarik.gerak&&Math.hypot(dx,dy)<6)return;
 if(!tarik.gerak){tarik.gerak=true;tutup();mk.classList.add('ditarik')}const p=jepit(tarik.l+dx,tarik.t+dy);mk.style.left=p.x+'px';mk.style.top=p.y+'px'});
badan.addEventListener('pointerup',()=>{if(!tarik)return;digeser=tarik.gerak;tarik=null;mk.classList.remove('ditarik');
 if(digeser){rumah={x:mk.offsetLeft/innerWidth,y:mk.offsetTop/innerHeight};simpan('rumah',rumah)}});
badan.addEventListener('pointercancel',()=>{tarik=null;mk.classList.remove('ditarik')});
badan.onclick=()=>{if(digeser){digeser=false;return}balon.hidden?panel():tutup()};
$m('#mk-tutup').onclick=tutup;
$m('#mk-chat').onclick=bukaChat;
const Dengar=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Dengar){const f=$m('#mk-tanya'),m=tombol('🎤',()=>{const r=new Dengar();r.lang='id-ID';
  r.onresult=e=>{f.elements.tanya.value=e.results[0][0].transcript;f.requestSubmit()};r.onend=()=>m.classList.remove('rekam');
  r.onerror=()=>f.elements.tanya.placeholder='Mikrofon tidak bisa dipakai';speechSynthesis?.cancel();m.classList.add('rekam');r.start()});
 m.id='mk-mik';m.setAttribute('aria-label','Bicara');f.lastElementChild.before(m)}
const fp=$m('#mk-persona');
$m('#mk-atur').onclick=()=>{const buka=fp.hidden;fp.hidden=!buka;$m('#mk-teks').hidden=$m('#mk-tanya').hidden=buka;
 if(buka)for(const[k,v]of Object.entries(persona()))if(fp.elements[k])fp.elements[k].value=v;letakkan()};
fp.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fp));
 const ok=await fetch('/api/persona',{method:'PUT',body:JSON.stringify(d)}).then(r=>r.ok,()=>false);
 if(ok){profilAI=d;simpan('persona',d)}
 ucap({mood:ok?'senang':'sedih',teks:ok?`Sip, tersimpan di akunmu. Mulai sekarang panggil saya ${namaBot()}, ya.`:'Waduh, pengaturannya belum tersimpan. Coba lagi, ya.',diam:true})};
document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
// Mata mengikuti kursor
let rafMata=0;
document.addEventListener('pointermove',e=>{diamSejak=Date.now();if(rafMata)return;rafMata=requestAnimationFrame(()=>{rafMata=0;const r=mk.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy)||1;
 mk.querySelector('.mata').style.translate=`${dx/d*3}px ${dy/d*2}px`})},{passive:true});
document.addEventListener('focusin',e=>{if(e.target.closest('main input,main select,main textarea'))tutup()});
// Saat pengguna mengetik atau pindah menu sendiri, maskot menyingkir
document.addEventListener('input',e=>{diamSejak=Date.now();if(e.isTrusted&&!balon.contains(e.target))tutup()});
document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('aside nav button,[data-ke]'))tutup()});

// Chat: enam tanya-jawab terakhir (hanya di memori, hilang saat halaman dimuat ulang)
function tampilObrolan(mood){const f=obrolan.at(-1)?.simpan;
 ucap({mood,obrolan:true,diam:true,aksi:f&&f.isConnected&&[f.id==='fk'?'Cetak sekarang':'Simpan sekarang',()=>(f.querySelector('button.pri')||f.querySelector('button:not([type=button])'))?.click()]});$m('#mk-tanya input').focus()}
$m('#mk-tanya').onsubmit=async e=>{e.preventDefault();
 const input=e.target.elements.tanya,q=input.value.trim();if(!q||sibuk)return;
 input.value='';const o={q,a:'…'};obrolan.push(o);
 if(!db.ai){o.a='Chat AI belum aktif. Admin perlu memasang GEMINI_API_KEY di Cloudflare (lihat README). Pengingat saya tetap jalan.';return tampilObrolan('sedih')}
 sibuk=true;const riwayat=obrolan.slice(-5,-1).map(x=>`Pengguna: ${x.q}\nAsisten: ${x.a}`).join('\n');tampilObrolan('pikir');
 let giliran=kini,mood='senang',sudahJalan=[];const teks=[];
 try{
  // Tugas bertahap: paling banyak 4 putaran; berhenti bila balon ditutup atau menunggu Simpan.
  for(let n=0;n<4;n++){
   const r=await fetch('/api/asisten',{method:'POST',body:JSON.stringify({tanya:q,konteks:dataSistem(),riwayat:riwayat+(sudahJalan.length?`\nSUDAH DIJALANKAN untuk pertanyaan ini (jangan diulang): ${JSON.stringify(sudahJalan)}`:''),persona:persona()})});
   const j=await r.json().catch(()=>({error:'Server tidak merespons'}));
   if(!r.ok){teks.push(j.error);mood='sedih';break}
   teks.push(j.jawab,...(Array.isArray(j.langkah)?j.langkah.map((x,i)=>`${i+1}. ${x}`):[]));
   const A=Array.isArray(j.aksi)?j.aksi.slice(0,5):[];
   if(kini!==giliran||!A.length)break;
   if(!A.every(a=>jalankan(a,o))){teks.push('(Ada langkah yang tidak bisa saya jalankan: cek hak akses atau halamannya.)');break}
   sudahJalan.push(...A);
   if(!j.lanjut||o.simpan||kini!==giliran||n===3)break;
   o.a=teks.join('\n')+'\n…';tampilObrolan('pikir');giliran=kini;
   await new Promise(ok=>setTimeout(ok,4500));if(kini!==giliran)break;
  }
 }catch(err){console.error(err);teks.push('Koneksi atau langkah bermasalah. Coba lagi, ya.');mood='sedih'}
 finally{sibuk=false}
 o.a=teks.join('\n');bacakan(o.a);
 if(kini===giliran)tampilObrolan(mood)};

/* --- tab panah di tepi kanan untuk memunculkan maskot --- */
const buka=document.createElement('button');buka.type='button';buka.id='mk-buka';buka.textContent='‹';buka.title='Tampilkan Si Gaspol';buka.setAttribute('aria-label','Tampilkan Si Gaspol');buka.hidden=true;
document.body.append(buka);
buka.onclick=()=>{simpan('mati',false);simpan('tunda',{});sudah='';mk.style.left=innerWidth+'px';mk.style.top=posRumah().y+'px';periksa();panel()};

/* --- pemantau --- */
let user=null,sudah='',mulai=0;
function periksa(){
 const siap=!document.body.classList.contains('luar')&&typeof db!=='undefined'&&db?.menu&&db.user&&taAktif;
 if(!siap){mk.hidden=balon.hidden=buka.hidden=true;sorotSasaran(null);user=null;sudah='';return}
 if(user!==db.user){user=db.user;obrolan=[];fp.reset();muatPersona(user);rumah=ambil('rumah',null);mulai=Date.now();sudah='';tutup()}
 const mati=ambil('mati',false);buka.hidden=!mati||!!($m('#sorot')||$m('.besar'));
 // Menyingkir selama panduan atau pratinjau diperbesar
 if(mati||$m('#sorot')||$m('.besar')){mk.hidden=balon.hidden=true;sorotSasaran(null);mulai=Date.now();return}
 mk.hidden=false;
 const tunda=ambil('tunda',{}),{L}=keadaan(),aktif=L.filter(x=>!(tunda[x.id]>Date.now()));
 const angka=$m('#mk-angka');angka.textContent=L.length;angka.hidden=!L.length;
 if(balon.hidden&&!sibuk)rasa(aktif.length?aktif[0].mood:L.length?'sedih':Date.now()-diamSejak>90e3?'tidur':'senang');
 // Muncul sendiri hanya bila ada pengingat baru, dan tidak saat pengguna sedang mengisi
 const sedangIsi=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName),baru=aktif[0];
 const halaman=$m('aside nav button.on')?.dataset.p;
 if(['beranda','daftar'].includes(halaman)&&baru&&baru.id!==sudah&&balon.hidden&&!sedangIsi&&Date.now()-mulai>1800){sudah=baru.id;ucap(baru)}
 // Pengingat yang sudah dikerjakan hilang sendiri
 if(!balon.hidden&&kini?.id&&!L.some(x=>x.id===kini.id))ucap({mood:'senang',teks:'Mantap! Yang satu itu sudah beres.'});
 letakkan();
}
setInterval(periksa,700);
addEventListener('resize',letakkan);addEventListener('scroll',letakkan,{passive:true,capture:true});
})();
