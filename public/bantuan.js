/* Panduan login pertama dan petunjuk data belum lengkap */
const q=s=>document.querySelector(s),ada=k=>db.menu.includes(k);
// [selector, judul, penjelasan, 'klik' bila pengguna harus mengklik]
function langkahPanduan(){
 const L=[[null,'Selamat datang di GASPOL','Ikuti panduan singkat ini. Klik bagian yang terang untuk lanjut.']];
 if(ada('setup'))L.push(
  ['aside [data-p=setup]','Mulai dari Pengaturan','Data dasar diisi sekali di sini. Klik.','klik'],
  ['[data-tab=ttd]','Penandatangan','Klik untuk melihat daftar pejabat.','klik'],
  ['.ttd','Tambah pejabat','Isi nama, NIP, dan jabatan, lalu tekan Tambah. Tombol + menambah jabatan baru.'],
  ['[data-tab=satpam]','Data kontrak','Klik BAP Keamanan.','klik'],
  ['#fs fieldset','Isi sesuai SPK','Lengkapi kontrak, anggaran, dan penyedia, lalu Simpan. Kebersihan diisi terpisah.']);
 if(ada('buat'))L.push(
  ['aside [data-p=buat]','Surat Tanda Setoran','Klik STS.','klik'],
  ['#f','Isi STS','Pilih data dari daftar, isi lokasi, tanggal, dan nilai. Denda dan terbilang dihitung otomatis. Akhiri dengan Simpan.']);
 for(const[jk,p,nama]of[['satpam','','Keamanan'],['bersih','k_','Kebersihan']]){
  if(!ada(p+'bap'))continue;
  L.push([`aside [data-p=bap][data-jk=${jk}]`,'Buat BAP '+nama,'Klik Buat BAP.','klik'],
   ['#fb','Isi BAP','Isi nomor dan tanggal, cek bulan dan nilai, pilih penandatangan, lalu Simpan BAP. Centang Potongan hanya bila ada.'],
   ['#pvbap','Pratinjau','Periksa dokumen di sini. Gulir ke bawah untuk halaman berikutnya.']);
  if(ada(p+'kw'))L.push([`aside [data-p=kw][data-jk=${jk}]`,'Kwitansi','Klik untuk mencetak.','klik'],['#fk','Cetak','Pilih BAP, lalu Cetak. Cetak paket berisi BAP, kwitansi, dan ringkasan.']);
  break; // layanan kedua caranya sama
 }
 L.push(['#panduan','Selesai','Panduan bisa dibuka lagi lewat tombol ini.']);
 return L.filter(([s])=>{const t=s&&(s.match(/data-tab=(\w+)/)||[])[1]||(s==='.ttd'?'ttd':s==='#fs fieldset'?'satpam':'');return!t||ada('s_'+t)});
}
let tur=null;
const kunciTur=()=>'gaspol_panduan_'+db.user;
function mulaiPanduan(){
 selesaiPanduan(false);
 const sorot=document.createElement('div'),kotak=document.createElement('div');
 sorot.id='sorot';kotak.id='bicara';kotak.setAttribute('role','dialog');document.body.append(sorot,kotak);
 q('aside [data-p=beranda]').click();
 tur={L:langkahPanduan(),i:0,sorot,kotak,waktu:setInterval(letakkan,250)};tampilLangkah();
}
function selesaiPanduan(catat=true){
 if(!tur)return;clearInterval(tur.waktu);tur.sorot.remove();tur.kotak.remove();tur=null;
 if(catat)try{localStorage.setItem(kunciTur(),'1')}catch{}
}
function tampilLangkah(){
 const[s,judul,isi,klik]=tur.L[tur.i],akhir=tur.i===tur.L.length-1;
 tur.t0=Date.now();tur.digulir=false;
 tur.kotak.innerHTML=`<small>Langkah ${tur.i+1} dari ${tur.L.length}</small><b>${judul}</b><p>${isi}</p><div><button type="button" data-lewati>Lewati</button>${klik?'<em>Klik bagian terang</em>':`<button type="button" class="pri" data-lanjut>${akhir?'Selesai':'Lanjut'}</button>`}</div>`;
 // Di layar HP, menu dibuka hanya saat langkahnya ada di menu.
 if(innerWidth<860&&s)document.body.classList.toggle('hide',!(s.startsWith('aside')||s==='#panduan'));
 letakkan();
}
const maju=()=>{if(!tur)return;if(++tur.i>=tur.L.length)selesaiPanduan();else tampilLangkah()};
function letakkan(){
 if(!tur)return;if(document.body.classList.contains('luar'))return selesaiPanduan(false);
 const{sorot,kotak}=tur,s=tur.L[tur.i][0],el=s&&q(s),lipat=el?.closest('aside details');if(lipat)lipat.open=true;
 if(s&&(!el||!el.getClientRects().length)){if(Date.now()-tur.t0>2500)maju();return}
 if(!el){sorot.style.cssText='left:50%;top:50%;width:0;height:0';kotak.style.left=(innerWidth-kotak.offsetWidth)/2+'px';kotak.style.top=(innerHeight-kotak.offsetHeight)/2+'px';return}
 if(!tur.digulir){el.scrollIntoView({block:'nearest'});tur.digulir=true}
 const r=el.getBoundingClientRect(),x=Math.max(r.left-6,4),y=Math.max(r.top-6,4),x2=Math.min(r.right+6,innerWidth-4),y2=Math.min(r.bottom+6,innerHeight-4);
 sorot.style.cssText=`left:${x}px;top:${y}px;width:${x2-x}px;height:${y2-y}px`;
 const w=kotak.offsetWidth,h=kotak.offsetHeight;let l=x2+14,t=y;
 if(l+w>innerWidth-8){l=x-w-14;if(l<8){l=Math.max(8,Math.min(x,innerWidth-w-8));t=y2+12;if(t+h>innerHeight-8)t=y-h-12;if(t<8)t=innerHeight-h-8}}
 kotak.style.left=l+'px';kotak.style.top=Math.max(8,Math.min(t,innerHeight-h-8))+'px';
}
// Selama panduan, hanya bagian yang disorot (langkah klik) dan kotak penjelasan yang bisa diklik.
document.addEventListener('click',e=>{
 if(!tur)return;
 if(tur.kotak.contains(e.target)){if(e.target.closest('[data-lewati]'))selesaiPanduan();else if(e.target.closest('[data-lanjut]'))maju();return}
 const[s,,,klik]=tur.L[tur.i];
 if(klik&&e.target.closest(s)){const i=tur.i;setTimeout(()=>tur&&tur.i===i&&maju(),350);return}
 e.preventDefault();e.stopPropagation();
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')selesaiPanduan()});
q('#panduan').onclick=()=>mulaiPanduan();

// Petunjuk bila data belum lengkap
function petunjuk(){
 let k=q('#petunjuk');if(!k){k=document.createElement('div');k.id='petunjuk';q('main header').after(k)}
 const hal=q('aside nav button.on')?.dataset.p;let pesan='',tab='';
 if(['daftar','bap','kw','ringkasan'].includes(hal)&&!(db.setelan?.spk&&db.setelan.total>0)){tab=JK==='bersih'?'kebersihan':'satpam';pesan=`Data kontrak ${JK==='bersih'?'Kebersihan':'Keamanan'} ${taAktif} belum diisi.`}
 if(hal==='buat'&&!db.opsi.some(o=>o.jenis==='cv'&&o.nama!=='NAMA CV')){tab='cv';pesan='Daftar CV belum diisi.'}
 const isi=pesan?`<span>${pesan}</span>${ada('s_'+tab)?`<button type="button" data-isi="${tab}">Isi sekarang</button>`:'<span>Hubungi admin.</span>'}`:'';
 if(k.dataset.isi!==isi){k.dataset.isi=isi;k.innerHTML=isi}
 k.hidden=!isi;
}
document.addEventListener('click',e=>{const t=e.target.dataset?.isi;if(e.target.tagName!=='BUTTON'||!t)return;q('aside [data-p=setup]').click();setTimeout(()=>q(`[data-tab=${t}]`)?.click(),100)});

let dicek=null;
setInterval(()=>{
 if(document.body.classList.contains('luar')){dicek=null;return}
 if(typeof db==='undefined'||!db?.menu)return;
 petunjuk();
 if(dicek===db.user)return;dicek=db.user;
 let sudah=false;try{sudah=!!localStorage.getItem(kunciTur())}catch{}
 if(!sudah)setTimeout(mulaiPanduan,700);
},700);
