/* Telang Farma: data & fungsi bersama. Data disimpan di localStorage (demo, tanpa server). */
// [nama, kategori, stok, harga, ikon]
const PRODUK = [
['Paracetamol 500mg','Analgesik',220,12000],['Cetirizine 10mg','Antihistamin',6,9000],['Amoxicillin 250mg','Antibiotik',140,18500],['Omeprazole 20mg','Lambung',61,21000],['Insulin Pen','Hormon',0,185000],['Ibuprofen 400mg','Analgesik',0,15000],['Asam Mefenamat 500mg','Analgesik',8,13500],['Amoxicillin 500mg','Antibiotik',116,24000],['Azithromycin 500mg','Antibiotik',76,32000],['Ciprofloxacin 500mg','Antibiotik',40,28000],
['Loratadine 10mg','Antihistamin',8,11000],['CTM 4mg','Antihistamin',76,5000],['Antasida Doen','Lambung',8,8000],['Lansoprazole 30mg','Lambung',0,21000],['Ranitidine 150mg','Lambung',40,14500],['Vitamin C 1000mg','Vitamin',310,15000,'🍊'],['Vitamin B Complex','Vitamin',12,9500],['Vitamin D3 1000IU','Vitamin',206,28000],['Multivitamin Anak Sirup','Vitamin',140,32000],['Metformin 500mg','Diabetes',5,7500],
['Amlodipine 5mg','Hipertensi',206,8500],['Captopril 25mg','Hipertensi',0,6500],['Simvastatin 20mg','Kolesterol',40,16500],['Salbutamol Inhaler','Pernapasan',25,65000],['OBH Combi Sirup','Pernapasan',90,18000],['Bodrexin Anak Sirup','Analgesik',206,17500],['Betadine Antiseptik 60ml','Perawatan Luka',140,22000],['Hansaplast Plester','Perawatan Luka',76,9000],['Masker Medis (box 50)','Alat Kesehatan',310,35000],['Termometer Digital','Alat Kesehatan',0,45000],
['Oralit Sachet','Pencernaan',206,8500],['Dexamethasone 0.5mg','Antiinflamasi',0,6500],['Domperidone 10mg','Lambung',40,16500],['Attapulgite (Diapet)','Pencernaan',25,65000],['Minyak Kayu Putih 60ml','Obat Luar',90,18000]
].map((p,i)=>({id:i,nama:p[0],kategori:p[1],stok:p[2],harga:p[3],ikon:p[4]||'💊'}));
// Obat yang tampil di katalog pelanggan & kasir
const KATALOG = [0,2,1,3,8,15];
let memori = {};
const simpan=(k,v)=>{memori[k]=v;try{localStorage.setItem('tf_'+k,JSON.stringify(v))}catch(e){}};
const ambil=(k,d)=>{try{const v=localStorage.getItem('tf_'+k);if(v)return JSON.parse(v)}catch(e){}return memori[k]??d};
const stokSemua=ambil('stok',{}); PRODUK.forEach(p=>{if(p.id in stokSemua)p.stok=stokSemua[p.id]});
const rp=n=>'Rp'+n.toLocaleString('id-ID');
const status=s=>s==0?'Habis':s<=12?'Menipis':'Tersedia';
const tag=s=>`<span class="st ${s}">${s}</span>`;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const param=k=>new URLSearchParams(location.search).get(k)||'';
const ROLE=document.body.dataset.role, PAGE=document.body.dataset.page;
const link=h=>`${ROLE}-${h}.html`;

/* ---------- Keranjang & transaksi (pelanggan dan kasir) ---------- */
const keranjang=()=>ambil('cart_'+ROLE,{});
function ubah(id,d){
 const c=keranjang(), n=Math.max(0,Math.min(PRODUK[id].stok,(c[id]||0)+d));
 if(n)c[id]=n;else delete c[id];
 simpan('cart_'+ROLE,c);
}
const items=()=>Object.entries(keranjang()).map(([id,q])=>({...PRODUK[id],q}));
const subtotal=()=>items().reduce((t,i)=>t+i.q*i.harga,0);
const ongkir=()=>ROLE==='pelanggan'?10000:0;
const RIWAYAT_AWAL={
 pelanggan:[['ORD-0232','23 Sep 2026',58000,'Diproses'],['ORD-0231','20 Sep 2026',34000,'Dikirim'],['ORD-0228','14 Sep 2026',61000,'Selesai'],['ORD-0219','02 Sep 2026',22000,'Selesai']],
 kasir:[['INV-0123','23 Sep 2026',95000,'Lunas'],['INV-0122','23 Sep 2026',32000,'Lunas'],['INV-0121','22 Sep 2026',210000,'Lunas']]
};
const riwayat=()=>ambil('riwayat_'+ROLE,RIWAYAT_AWAL[ROLE]);
const nomorBaru=()=>(ROLE==='kasir'?'INV-':'ORD-')+String(Math.max(...riwayat().map(r=>+r[0].slice(4)))+1).padStart(4,'0');
function bayar(metode){
 const it=items(); if(!it.length)return;
 const s=ambil('stok',{}); it.forEach(i=>s[i.id]=i.stok-i.q); simpan('stok',s);
 const now=new Date(), id=nomorBaru();
 const tgl=now.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
 const total=subtotal()+ongkir();
 simpan('riwayat_'+ROLE,[[id,tgl,total,ROLE==='kasir'?'Lunas':'Diproses'],...riwayat()]);
 simpan('struk_'+ROLE,{id,metode,total,waktu:now.toLocaleString('id-ID')});
 simpan('cart_'+ROLE,{});
 location.href=ROLE==='kasir'?'kasir-struk.html':'thankyou.html';
}

/* ---------- Tampilan bersama ---------- */
const lencana=()=>{const n=items().reduce((t,i)=>t+i.q,0);$$('.bag .number').forEach(e=>e.textContent=n)};
const $$=s=>document.querySelectorAll(s);
const gambarObat=p=>`images/obat_${p.id}.png`;
function tambah(id,n=1){ubah(id,n);lencana()}
function kartuObat(p){
 const c=keranjang(), habis=(c[p.id]||0)>=p.stok;
 const isi=ROLE==='pelanggan'?`href="shop-single.html?id=${p.id}"`:'';
 return `<div class="col-sm-6 col-lg-4 text-center item mb-4 item-v2">${p.stok===0?'<span class="onsale">Habis</span>':''}
 <a ${isi}><img src="${gambarObat(p)}" alt="${p.nama}"></a>
 <h3 class="text-dark"><a ${isi}>${p.nama}</a></h3><p class="price">${rp(p.harga)}</p><p class="small mb-2">Stok: ${p.stok}</p>
 <button class="btn btn-primary btn-sm px-3" ${habis?'disabled':''} onclick="tambah(${p.id});gambarToko()">+ Tambah${c[p.id]?` (${c[p.id]})`:''}</button></div>`;
}
let urut='', batas=[0,200000];
function gambarToko(){
 const q=param('q').toLowerCase();
 let l=PRODUK.filter(p=>(p.nama+' '+p.kategori).toLowerCase().includes(q)&&p.harga>=batas[0]&&p.harga<=batas[1]);
 if(urut==='az')l.sort((a,b)=>a.nama.localeCompare(b.nama));
 if(urut==='za')l.sort((a,b)=>b.nama.localeCompare(a.nama));
 if(urut==='murah')l.sort((a,b)=>a.harga-b.harga);
 if(urut==='mahal')l.sort((a,b)=>b.harga-a.harga);
 $('#jumlah').textContent=(q?`Hasil pencarian "${param('q')}" — `:'')+`${l.length} produk`;
 $('#katalog').innerHTML=l.map(kartuObat).join('')||'<p class="col-12 text-center">Obat tidak ditemukan.</p>';
}
function siapkanToko(){
 $$('[data-urut]').forEach(a=>a.onclick=e=>{e.preventDefault();urut=a.dataset.urut;gambarToko()});
 jQuery(function($){ // ganti filter harga bawaan template ke rupiah
  const tulis=v=>$('#amount').val(rp(v[0])+' - '+rp(v[1]));
  $('#slider-range').slider({min:0,max:200000,step:1000,values:batas,slide:(e,ui)=>{batas=ui.values;tulis(ui.values);gambarToko()}});
  tulis(batas);
 });
 gambarToko();
}
function gambarKeranjang(){
 const it=items();
 $('#baris').innerHTML=it.map(i=>`<tr><td class="product-thumbnail"><img src="${gambarObat(i)}" alt="${i.nama}" class="img-fluid"></td>
 <td class="product-name"><h2 class="h5 text-black">${i.nama}</h2></td><td>${rp(i.harga)}</td>
 <td><div class="input-group mb-3 mx-auto" style="max-width:130px"><div class="input-group-prepend"><button class="btn btn-outline-primary" type="button" onclick="tambah(${i.id},-1);gambarKeranjang()">&minus;</button></div>
 <input class="form-control text-center" value="${i.q}" readonly aria-label="Jumlah"><div class="input-group-append"><button class="btn btn-outline-primary" type="button" onclick="tambah(${i.id},1);gambarKeranjang()">&plus;</button></div></div></td>
 <td>${rp(i.q*i.harga)}</td><td><button class="btn btn-primary height-auto btn-sm" onclick="tambah(${i.id},-${i.q});gambarKeranjang()" aria-label="Hapus">X</button></td></tr>`).join('')
 ||'<tr><td colspan="6">Keranjang masih kosong. Yuk mulai cari obat yang kamu butuhkan.</td></tr>';
 $('#subtotal').textContent=rp(subtotal());$('#ongkir').textContent=rp(it.length?ongkir():0);$('#total').textContent=rp(it.length?subtotal()+ongkir():0);
 $('#lanjut').disabled=!it.length;
}
lencana();
