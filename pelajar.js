// Nama pelajar, sekolah, emel guru dan penghantaran markah kepada guru melalui Google Apps Script.
{
const HANTAR='https://script.google.com/macros/s/AKfycbxBYGNXkdN1bXm2fXoZ_mmLs42clOzCUu-Wg7fvDZFqwvGz6KLeQc_ZU86z92H0vRcG/exec';  // URL web app Google Apps Script (berakhir dengan /exec)
const SEMAK='';   // pilihan: pautan Google Sheet guru, dipaparkan di kaki laman utama
const D=document,PK='biospm-pelajar',QK='biospm-giliran',CK='biospm-cubaan',TK='biospm-tanpa';
const baca=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const tulis=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const pelajar=()=>{const p=baca(PK);return p&&p.n&&p.s?p:null};  // emel guru (p.e) tidak wajib
const tanpaNama=v=>{try{if(v===undefined)return sessionStorage.getItem(TK)==='1';v?sessionStorage.setItem(TK,'1'):sessionStorage.removeItem(TK)}catch{return false}};
const kemas=v=>v.trim().replace(/\s+/g,' ').toUpperCase();
const css=`.pel{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;padding-block:10px}.pel p{margin:0}.pel button,.isi button{min-height:44px;padding:8px 20px;border-radius:22px;border:2px solid var(--pick);background:none;color:var(--ink);font:700 16px "Atkinson Hyperlegible",Verdana,sans-serif;cursor:pointer}.isi button.p{background:var(--pick);color:var(--onpick)}.isi h2{font-size:26px;margin:0}.isi p{margin:6px 0 0;max-width:60ch}.isi label{display:block;font-weight:700;margin-top:14px}.isi input{display:block;width:100%;min-height:48px;margin-top:4px;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:17px}.isi .b{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.kad{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:20px;margin-bottom:36px}.kad .dua{display:grid;gap:0 16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}dialog.isi{width:min(480px,calc(100% - 32px));border:0;border-radius:18px;padding:22px;background:var(--card);color:var(--ink)}dialog.isi::backdrop{background:#1c0821b3}.isi input:focus-visible,.isi button:focus-visible,.pel button:focus-visible{outline:3px solid var(--pick);outline-offset:3px}`;
const borang=()=>`<h2>Maklumat pelajar</h2><p>Nama, sekolah dan markah anda akan dihantar kepada guru anda. Satu salinan disimpan oleh pemilik laman.</p><form><div class="dua"><label>Nama pelajar<input id="pnama" name="nama" required minlength="2" maxlength="80" autocomplete="name"></label><label>Nama sekolah<input id="psekolah" name="sekolah" required minlength="2" maxlength="100" autocomplete="off"></label><label>Alamat emel guru (tidak wajib)<input id="pemel" name="emel" type="email" maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="guru@contoh.com"></label></div><div class="b"><button class="p">Simpan</button><button type="button" class="t">Jawab tanpa nama</button></div><p>Jika emel guru tidak diisi, markah hanya disimpan oleh pemilik laman. Jika anda menjawab tanpa nama, markah tidak direkodkan.</p></form>`;
const isi=f=>{const p=baca(PK,{})||{};f.nama.value=p.n||'';f.sekolah.value=p.s||'';f.emel.value=p.e||''};
const simpan=f=>{const n=kemas(f.nama.value),s=kemas(f.sekolah.value),e=f.emel.value.trim().toLowerCase();if(n.length<2||s.length<2||e&&!/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e))return false;tulis(PK,{n,s,e});tanpaNama(false);return true};
const salahEmel=f=>{f.emel.setCustomValidity('Semak semula maklumat dan alamat emel guru.');f.emel.reportValidity();f.emel.oninput=()=>f.emel.setCustomValidity('')};
let status='';
const jalur=D.createElement('div');
function papar(){
 const p=pelajar(),u=D.getElementById('daftar');
 if(u){
  if(p){u.className='kad pel';u.innerHTML='<p><b></b><br><span></span></p><button type="button">Tukar pelajar</button>';
   u.querySelector('b').textContent=p.n;u.querySelector('span').textContent=p.e?`${p.s}. Emel guru: ${p.e}`:`${p.s}. Tiada emel guru.`;
   if(!p.e){const t=D.createElement('button');t.type='button';t.textContent='Tambah emel guru';t.onclick=()=>tanya(true);u.append(t)}
   u.querySelector('button').onclick=()=>{if(!confirm('Tukar pelajar? Jawapan yang tersimpan dalam peranti ini akan dikosongkan. Markah yang sudah dihantar tidak terjejas.'))return;
    Object.keys(localStorage).filter(k=>k.startsWith('kuiz-')||k===PK||k===CK).forEach(k=>localStorage.removeItem(k));location.reload()}}
  else if(tanpaNama()){u.className='kad pel';u.innerHTML='<p>Anda menjawab tanpa nama. Markah tidak direkodkan.</p><button type="button">Isi maklumat</button>';
   u.querySelector('button').onclick=()=>{tanpaNama(false);papar();D.getElementById('pnama').focus()}}
  else{u.className='kad isi';u.innerHTML=borang();const f=u.querySelector('form');isi(f);f.onsubmit=e=>{e.preventDefault();if(simpan(f))papar();else salahEmel(f)};
   u.querySelector('.t').onclick=()=>{tanpaNama(true);papar()}}
 }else{
  jalur.className='w pel';jalur.innerHTML='<p></p>'+(p?'':'<button type="button">Isi maklumat</button>');
  jalur.querySelector('p').textContent=p?`${p.n}, ${p.s}${status?'. '+status:''}`:'Anda menjawab tanpa nama. Markah tidak direkodkan.';
  const b=jalur.querySelector('button');if(b)b.onclick=()=>tanya();
 }
}
function tanya(ubah){  // ubah: pelajar sudah berdaftar dan hanya melengkapkan maklumat
 const d=D.createElement('dialog');d.className='isi';d.innerHTML=borang();D.body.append(d);isi(d.querySelector('form'));
 d.addEventListener('keydown',e=>e.stopPropagation()); // elak huruf A-D memilih jawapan kuiz
 d.addEventListener('close',()=>{d.remove();papar()});
 d.querySelector('form').onsubmit=e=>{e.preventDefault();if(simpan(e.target))d.close();else salahEmel(e.target)};
 const t=d.querySelector('.t');if(ubah)t.textContent='Batal';t.onclick=()=>{if(!ubah)tanpaNama(true);d.close()};
 d.showModal();if(ubah)d.querySelector('#pemel').focus();
}
let sibuk=false;
async function hantar(){
 if(sibuk)return;sibuk=true;
 try{for(let q;(q=baca(QK,[])).length;){
  status='Menghantar markah…';papar();
  const r=await fetch(HANTAR,{method:'POST',body:JSON.stringify(q[0])});
  const j=await r.json();if(!j.ok&&!j.tolak)throw 0;
  tulis(QK,baca(QK,[]).filter(x=>x.id!==q[0].id));
  status=!j.ok?'Markah tidak diterima.':j.emel===true?'Markah sudah dihantar kepada guru anda.':j.emel==='tunda'?'Markah sudah direkodkan. Emel kepada guru akan dihantar kemudian.':q[0].emel?'Markah sudah direkodkan, tetapi tidak diemel kepada guru.':'Markah sudah direkodkan.';
 }}catch{status='Markah belum dihantar. Ia akan dicuba semula apabila anda membuka laman ini dengan internet.'}
 sibuk=false;papar();
}
// dipanggil oleh kuiz apabila semua soalan sudah dijawab
window.hantarMarkah=(jawapan,kunci)=>{
 const p=pelajar();if(!HANTAR||!p)return;
 const bab=+(location.pathname.match(/bab(\d+)/)||[])[1];if(!bab)return;
 const c=baca(CK,{});c[bab]=(c[bab]||0)+1;tulis(CK,c);
 const salah=jawapan.map((v,i)=>v===kunci[i]?0:i+1).filter(Boolean);
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);
 tulis(QK,[...baca(QK,[]),{id,nama:p.n,sekolah:p.s,emel:p.e||'',bab,betul:kunci.length-salah.length,jumlah:kunci.length,cubaan:c[bab],salah:salah.join(', ')}]);
 hantar();
};
if(HANTAR){
 const st=D.createElement('style');st.textContent=css;D.head.append(st);
 const u=D.getElementById('daftar');
 if(u)u.hidden=false;else D.querySelector('header').after(jalur);
 papar();if(!u&&!pelajar()&&!tanpaNama())tanya();
 if(baca(QK,[]).length)hantar();
 addEventListener('online',()=>{if(baca(QK,[]).length)hantar()});
 if(u&&SEMAK){const a=D.createElement('a');a.href=SEMAK;a.textContent='Semak markah (guru sahaja)';a.style.color='inherit';const p=D.createElement('p');p.className='w';p.append(a);D.querySelector('footer').append(p)}
}
}
