// Foodchain - aturan dan jalannya permainan
{
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const diam=matchMedia('(prefers-reduced-motion: reduce)');
const LV=[
 {n:'Easy',w:'#8fce7a',g:'org-belalang',r:'1–33',i:'Mengenal peran tiap makhluk hidup.',d:20,ai:.76},
 {n:'Medium',w:'#f0b548',g:'org-ular',r:'34–66',i:'Sebab dan akibat di rantai makanan.',d:25,ai:.62},
 {n:'Hard',w:'#b99be6',g:'org-elang',r:'67–100',i:'Energi dan keseimbangan ekosistem.',d:40,ai:.5}];
const wilayah=n=>n<=33?0:n<=66?1:2;
const tingkatSoal=p=>Math.max(0,wilayah(p.pos)-(p.macet>=2?1:0)); // salah dua kali beruntun: turun satu tingkat
const LAMA=[
 {n:'3 menit',m:3,w:'#8fce7a',g:'org-belalang',i:'Kilat',k:'Tidak ada waktu untuk santai. Jawab cepat dari awal.'},
 {n:'5 menit',m:5,w:'#f0b548',g:'org-katak',i:'Pas',k:'Cukup waktu untuk mengumpulkan magic card dan menyusul lawan.'},
 {n:'10 menit',m:10,w:'#b99be6',g:'org-elang',i:'Panjang',k:'Cukup lama untuk mengejar petak 100.'}];
const ZONA=[['#86ad6a','org-tanaman','Produsen'],['#b9c46a','org-belalang','Konsumen I'],['#76b89c','org-katak','Konsumen II'],['#7fb4c6','org-ular','Konsumen III'],['#a9a6d6','org-elang','Predator puncak']];
const TANGGA={4:[25,'Membuat kompos','Sisa daun diurai jadi pupuk alami.'],9:[31,'Menanam pohon','Produsen baru menambah makanan dan oksigen.'],28:[54,'Bertani organik','Tanpa racun hama, katak kembali ke sawah.'],42:[63,'Membersihkan sungai','Air jernih menghidupkan lagi rantai makanan.'],51:[72,'Menjaga hutan lindung','Habitat utuh, penghuninya aman.'],66:[87,'Penangkaran satwa','Hewan langka dibiakkan lalu dilepas.'],80:[99,'Patroli hutan','Pemburu liar tidak bisa masuk.']};
// kepala: [ekor, nama, akibat, warna, lebar ayunan, jumlah gelombang]
const ULAR={96:[57,'Perburuan','Predator puncak hilang diburu.','#37a3a0',10,1.5],92:[71,'Polusi udara','Asap merusak daun dan udara.','#a67dd0',7,1],88:[53,'Kebakaran','Api menghabiskan habitat.','#d95c7a',9,1.5],61:[22,'Penebangan','Hutan gundul, produsen berkurang.','#e0693f',9,2],55:[15,'Pestisida','Racun ikut masuk ke rantai makanan.','#d8a02d',10,2],44:[18,'Limbah','Sungai tercemar, ikan dan katak mati.','#4d8fd0',10,1.5]};
const MAGIC=[7,13,20,27,36,43,50,62,65,79,84,94];
const KARTU={
 fotosintesis:[0,'Fotosintesis','Maju 3 petak.','Tumbuhan mengubah cahaya, air, dan karbon dioksida menjadi glukosa dan oksigen.'],
 herbivora:[0,'Herbivora lapar','Lawan mundur 4 petak.','Pemakan tumbuhan adalah konsumen pertama. Mereka meneruskan energi dari produsen.'],
 penyerbukan:[0,'Penyerbukan','Kamu dan lawan sama-sama maju 2 petak.','Lebah mendapat nektar, bunga terbantu berkembang biak. Keduanya untung.'],
 kamuflase:[1,'Kamuflase','Kebal dari satu ular.','Warna tubuh yang mirip lingkungan membuat hewan sulit ditemukan pemangsanya.'],
 dekomposer:[1,'Dekomposer','Main sekali lagi setelah giliran ini.','Jamur dan bakteri mengurai sisa makhluk hidup menjadi zat hara bagi tumbuhan.'],
 jaring:[1,'Jaring makanan','Pilih sendiri angka dadumu.','Banyak rantai makanan saling terhubung, jadi satu hewan bisa punya beberapa sumber makanan.'],
 piramida:[2,'Piramida energi','Maju 10 petak.','Hanya sekitar 10% energi berpindah ke tingkat berikutnya. Sisanya banyak lepas sebagai panas.'],
 predator:[2,'Predator puncak','Tukar posisi dengan lawan.','Predator puncak menjaga jumlah hewan di bawahnya agar tidak berlebihan.'],
 suksesi:[2,'Suksesi','Satu ular berubah jadi tangga selama 3 ronde.','Lahan yang rusak bisa pulih bertahap, mulai dari lumut sampai menjadi hutan lagi.']};

let G=null, lama=1, tahap='', jeda=false, tok=0, sibuk=false, suara=true, asal='menu', kunci=null;
const acak=a=>a[Math.floor(Math.random()*a.length)];
const kocokArr=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const tunggu=ms=>{const t=tok;return new Promise(r=>setTimeout(()=>t===tok&&r(),diam.matches?Math.min(ms,250):ms))};

// suara
let ac;
function bunyi(nada,jarak=.09,tipe='triangle'){if(!suara||!(/Electron/.test(navigator.userAgent)||(navigator.userActivation?.hasBeenActive??true)))return;try{ac??=new AudioContext();ac.resume();nada.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*jarak;o.type=tipe;o.frequency.value=f;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch{}}
const S={langkah:()=>bunyi([520]),dadu:()=>bunyi([220,300,240,340],.08,'square'),benar:()=>bunyi([523,659,784]),salah:()=>bunyi([300,220],.14),naik:()=>bunyi([392,494,587,698,784],.12),turun:()=>bunyi([600,520,440,360,280,220],.14),menang:()=>bunyi([523,659,784,1047,784,1047],.15),kartu:()=>bunyi([880,1175,1568],.07)};

// layar
function ke(id){for(const s of document.querySelectorAll('.layar'))s.hidden=s.id!==id;scrollTo(0,0);if(id==='menu')$('m-lanjut').hidden=!simpanan()}
function simpanan(){try{const d=JSON.parse(localStorage.getItem('ute-2'));return d?.p?.length===2?d:null}catch{return null}}
function simpan(){try{G?localStorage.setItem('ute-2',JSON.stringify(G)):localStorage.removeItem('ute-2')}catch{}}

// pembuka: tiap hewan dimakan hewan berikutnya, judul muncul, lalu tunggu klik
let itok=0;
const RT=[['tanaman','Tanaman'],['belalang','Belalang'],['katak','Katak'],['ular','Ular'],['elang','Elang']];
const rantai=()=>RT.map((z,i)=>(i?'<i><svg viewBox="0 0 30 16" fill="none" stroke="#f0b548" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8H26M19 2L27 8L19 14"/></svg></i>':'')+`<div style="animation-delay:${-i*.5}s"><span><img src="${gbr(`org-${z[0]}`)}" alt=""></span>${z[1]}</div>`).join('');
const huruf=[...'Foodchain'].map(c=>`<b>${c}</b>`).join('');
$('daunan').innerHTML=Array.from({length:18},(_,i)=>`<i class="dn" style="left:${(i*61.8)%100}%;background:${['#5cb04a','#93d86c','#d8a02d','#c9773a'][i%4]};animation-duration:${9+i%5*2}s;animation-delay:${-i*1.3}s"></i>`).join('');
$('rt').innerHTML=rantai();$('mj').innerHTML=huruf;
async function pembuka(paksa){
 const t=++itok,I=$('intro'),U=()=>Math.min(innerWidth/100,innerHeight*1.45/100);
 I.getAnimations({subtree:true}).forEach(a=>a.cancel());
 $('rantai').innerHTML=ZONA.map(z=>`<div><span><img src="${gbr(`${z[1]}`)}" alt=""></span>${z[2]}</div>`).join('');
 $('judul').innerHTML=huruf;I.classList.remove('siap','diam');I.onclick=masukMenu;
 I.hidden=false;ke('');if(diam.matches&&!paksa){I.classList.add('siap','diam');$('klik').firstElementChild.textContent='Klik untuk memutar pembuka';I.onclick=()=>pembuka(true);return}
 $('klik').firstElementChild.textContent='Klik di mana saja untuk mulai';
 // geser dalam satuan u: [x, y, skalaX, skalaY, putar, opasitas]
 const T=k=>({transform:`translate(${k[0]*U()}px,${k[1]*U()}px) rotate(${k[4]||0}deg) scale(${k[2]??1},${k[3]??k[2]??1})`,opacity:k[5]??1});
 const g=(id,ks,ms,ease='ease-in-out')=>{const a=$('i-'+id).animate(ks.map(T),{duration:ms,easing:ease,fill:'forwards'});return a.finished.catch(()=>{})};
 const jeda=ms=>new Promise(r=>setTimeout(()=>t===itok&&r(),ms));
 const sel=async p=>{await p;if(t!==itok)await new Promise(()=>{})};
 const nyala=i=>$('rantai').children[i].classList.add('on');
 const hap=(x,s)=>{const h=$('hap');h.textContent=s;h.animate([{transform:`translate(${x*U()}px,0) scale(.3)`,opacity:0},{transform:`translate(${x*U()}px,${-4*U()}px) scale(1.15) rotate(-6deg)`,opacity:1,offset:.3},{transform:`translate(${x*U()}px,${-6*U()}px) rotate(-6deg)`,opacity:1,offset:.75},{transform:`translate(${x*U()}px,${-9*U()}px)`,opacity:0}],{duration:800});S.kartu()};
 $('bulan').animate([{transform:'translateY(90%)'},{transform:'none'}],{duration:1500,easing:'ease-out',fill:'backwards'});
 $('ld').animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:9000,easing:'ease-out'});
 await jeda(700);nyala(0);bunyi([392,494,587]);
 await sel(g('tanaman',[[0,0,.1,0],[0,0,.8,1.25],[0,0,1.1,.9],[0,0,1]],900,'ease-out'));await jeda(250);
 // belalang melompat masuk dan makan daun
 nyala(1);bunyi([520,620,520,620],.17);
 await sel(g('belalang',[[-70,0],[-58,-14,1,1,-12],[-46,0,1.1,.85],[-34,-12,1,1,-10],[-22,0,1.1,.85],[-17,0]],1000,'linear'));
 hap(0,'Nyam!');g('belalang',[[-17,0],[-13,0,1.08,.95,6],[-17,0],[-13,0,1.08,.95,6],[-17,0]],650);
 await sel(g('tanaman',[[0,0],[2,0,.9,.8,5],[0,0,.8,.7],[2,0,.7,.55,5],[0,0,.6,.5]],650));await jeda(200);
 // katak: lompat, julurkan lidah
 nyala(2);bunyi([300,420],.2);
 await sel(g('katak',[[75,-5],[48,-34,.95,1.12,-8],[17,0,1.2,.75],[14,0]],850,'ease-in'));await jeda(150);
 $('lidah').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.45},{transform:'scaleX(0)'}],{duration:420});await jeda(190);
 g('belalang',[[-17,0],[12,-6,.1,.1,0]],230,'ease-in').then(()=>{if(t===itok)g('belalang',[[12,-6,.1,.1,0,0],[12,-6,.1,.1,0,0]],1)});hap(14,'Hap!');
 await jeda(230);await sel(g('katak',[[14,0],[14,0,1.25,.95],[14,0,.95,1.08],[14,0]],420));await jeda(250);
 // ular melata lalu menerkam
 nyala(3);bunyi([220,247,220,247,220],.13);
 await sel(g('ular',[[-85,0,1.25],[-66,0,1.4,1.1],[-50,0,1.1,1.35],[-34,0,1.4,1.1],[-20,0,1.25]],1150,'linear'));
 await sel(g('ular',[[-20,0,1.25],[-27,0,1.05,1.4,-8]],260));
 const mk=g('ular',[[-27,0,1.05,1.4,-8],[2,-3,1.5,1.15,6],[-3,0,1.25]],380);await jeda(150);
 g('katak',[[14,0],[12,-10,.08,.08]],160,'ease-in').then(()=>{if(t===itok)g('katak',[[12,-10,.08,.08,0,0],[12,-10,.08,.08,0,0]],1)});hap(12,'Hap!');
 await sel(mk);await sel(g('ular',[[-3,0,1.25],[-3,0,1.5,1.2],[-3,0,1.2,1.35],[-3,0,1.25]],420));await jeda(200);
 // elang menyambar
 nyala(4);bunyi([1400,1250,1100],.12);
 await sel(g('elang',[[80,-75,1.1,1.1,-28],[38,-42,1.4,1.4,-18],[-1,-20,1.75,1.75,0]],650,'ease-in'));hap(-2,'Hap!');goyang();
 g('ular',[[-3,0,1.25],[-6,-12,1.15,1.15,-18],[-48,-72,1,1,-34],[-80,-110,.9,.9,-30]],1050,'ease-in');
 await sel(g('elang',[[-1,-20,1.75],[-4,-31,1.75,1.45,-6],[-46,-90,1.5,1.5,-14],[-78,-128,1.3,1.3,-14]],1050,'ease-in'));
 // siklus mulai lagi: tanaman tumbuh, judul turun
 $('rantai').animate([{opacity:1},{opacity:0,transform:'translateY(-100%)'}],{duration:350,fill:'forwards'});
 g('tanaman',[[0,0,.6,.5],[0,0,1.1,1.35],[0,0,1.2]],700,'ease-out');
 [...$('judul').querySelectorAll('b')].forEach((b,i)=>b.animate([{transform:`translateY(${-60*U()}px) rotate(${i%2?14:-14}deg)`,opacity:1},{transform:'translateY(0) scale(1.15,.8)',opacity:1,offset:.6},{transform:`translateY(${-3*U()}px) scale(.95,1.08)`,opacity:1,offset:.8},{transform:'none',opacity:1}],{duration:620,delay:i*70,easing:'ease-in',fill:'forwards'}));
 S.menang();await jeda(1200);I.classList.add('siap');
}
function masukMenu(){
 const I=$('intro');if(I.dataset.tutup)return;I.dataset.tutup=1;itok++;S.kartu();
 const lanjut=()=>{I.hidden=true;delete I.dataset.tutup;ke('menu');$('m-baru').focus({preventScroll:true});if(diam.matches)return;
  const A=(e,k,ms,delay)=>e.animate(k,{duration:ms,delay,easing:'cubic-bezier(.2,.9,.3,1.25)',fill:'backwards'});
  A($('menu'),[{filter:'brightness(0)'},{filter:'none'}],500,0);
  document.querySelectorAll('#mj b').forEach((e,i)=>A(e,[{transform:'translateY(-60vh)'},{transform:'none'}],560,150+i*45));
  A(document.querySelector('.mular'),[{transform:'translateY(100%)'},{transform:'none'}],900,250);
  document.querySelectorAll('.mkr').forEach((e,i)=>A(e,[{transform:'translate(60vw,20vh) rotate(60deg)'},{transform:'none'}],800,400+i*150));
  document.querySelectorAll('#rt span').forEach((e,i)=>A(e,[{transform:'scale(0)'},{transform:'none'}],420,500+i*90));
  document.querySelectorAll('#menu nav button').forEach((e,i)=>A(e,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],420,800+i*110))};
 if(diam.matches)return lanjut();
 I.animate([{opacity:1,filter:'none'},{opacity:1,filter:'brightness(0)'}],{duration:350}).onfinish=lanjut;
}

// animasi cara main: lima adegan pendek di panggung 600 x 440
let atok=0,aIdx=0,aSelesai=null;
const TGN='<svg class="tgn2" viewBox="0 0 30 38"><path d="M4 2V29L11 23L16 35L22 32L17 21H26Z" fill="#fff" stroke="#16271f" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const petakM=n=>{const b=Math.floor((n-1)/5),i=(n-1)%5;return[(b%2?4-i:i)*110+25+55,440-10-b*140-70]};
const ADEGAN=[
{j:'1. Kocok dadu',k:'Tekan tombolnya. Angka dadu adalah modal langkahmu.',h:()=>`<svg id="ad" viewBox="0 0 104 108" style="left:215px;top:60px;width:170px;height:176px"></svg><div class="bt" id="ab" style="left:160px;top:300px;width:280px;height:80px">Kocok dadu</div>`,
 m:async(A,ks,j)=>{dadu(1,$('ad'));await ks(300,345,900);await j(150);A('#ab',[{transform:'none'},{transform:'translateY(5px)'},{transform:'none'}],250);S.dadu();A('#ad',[{transform:'none'},{transform:'translateY(-50px) rotate(140deg)'},{transform:'translateY(-20px) rotate(280deg)'},{transform:'rotate(360deg)'}],800);for(const n of[3,6,2,5,1,4]){dadu(n,$('ad'));await j(130)}await j(900)}},
{j:'2. Pilih satu kartu',k:'Tiga kartu tertutup, masing-masing berisi soal dan bonus langkah. Pilih satu.',h:()=>[0,2,4].map((b,i)=>`<div class="bk" id="ac${i}" style="left:${25+i*190}px;--w:#4b2f70"><div style="width:96px">${BINTANG}</div></div><div class="bk" id="ad${i}" style="left:${25+i*190}px;--w:#8fce7a;opacity:0"><img src="${gbr('org-belalang')}" alt=""><b>Easy</b><strong>+${b}</strong></div>`).join(''),
 m:async(A,ks,j)=>{for(let i=0;i<3;i++){A('#ac'+i,[{transform:'translateY(420px) rotate(-20deg)'},{transform:'none'}],450,'ease-out');bunyi([500+i*120]);await j(180)}await j(500);await ks(110,250,600);await j(150);await ks(300,250,500);S.kartu();
  const balik=async i=>{await A('#ac'+i,[{transform:'none'},{transform:'scaleX(0)'}],200,'ease-in');A('#ac'+i,[{opacity:0},{opacity:0}],1);await A('#ad'+i,[{opacity:1,transform:'scaleX(0)'},{opacity:1,transform:i===1?'scale(1.1)':'none'}],260,'ease-out')};
  await balik(1);await j(500);balik(0);await balik(2);A('#ad0',[{opacity:1},{opacity:.45}],300);A('#ad2',[{opacity:1},{opacity:.45}],300);await j(1700)}},
{j:'3. Jawab soalnya',k:'Benar berarti maju, salah berarti diam di tempat. Tiga kali benar beruntun dapat bonus 3 langkah.',h:()=>`<div class="ab" style="inset:0;background:var(--krem)"></div><div style="left:50px;top:36px;width:500px;font-size:29px;line-height:1.25;font-weight:800">Siapa produsen di rantai makanan?</div>${['Belalang','Rumput','Katak'].map((o,i)=>`<div class="op" id="ao${i}" style="top:${140+i*88}px"><span>${o}</span><span class="tn"></span></div>`).join('')}`,
 m:async(A,ks,j)=>{await j(700);await ks(330,175,700);await j(200);await ks(330,262,500);await j(200);const o=$('ao1');o.style.background='#2d5a3c';o.style.borderColor='#2d5a3c';o.style.color='#fff';o.querySelector('.tn').textContent='Benar!';S.benar();A('#ao1',[{transform:'none'},{transform:'scale(1.05)'},{transform:'none'}],350);await j(1500)}},
{j:'4. Naik tangga, awas ular',k:'Tangga langsung membawamu naik. Kepala ular langsung menurunkanmu. Petak ungu memberi magic card.',h:()=>Array.from({length:15},(_,i)=>{const n=i+1,[x,y]=petakM(n),b=Math.floor(i/5),c=(x-80)/110,m=n===9;return`<div class="sel" style="left:${x-55}px;top:${y-70}px;background:${m?'#4b2f70':(b+c)%2?'#f1e6cb':'#8bab6f'};color:${m?'#fff0c4':'#24301f'}">${n}${m?`<div class="ab" style="left:25px;top:40px;width:62px">${BINTANG}</div>`:''}</div>`}).join('')+`<svg viewBox="0 0 600 440" style="inset:0;width:600px;height:440px;z-index:2"><g stroke="#4a2a12" stroke-width="13" stroke-linecap="round"><path d="M392 385V95M428 385V95"/></g><path d="M392 360H428M392 325H428M392 290H428M392 255H428M392 220H428M392 185H428M392 150H428M392 118H428" stroke="#d79a4e" stroke-width="8"/><path d="M392 385V95M428 385V95" stroke="#b87432" stroke-width="7" stroke-linecap="round"/><path id="ap" d="M300 80C350 130 250 175 300 225C350 275 262 310 300 370" fill="none" stroke="#74270f" stroke-width="30" stroke-linecap="round"/><path d="M300 80C350 130 250 175 300 225C350 275 262 310 300 370" fill="none" stroke="#e0693f" stroke-width="22" stroke-linecap="round"/><path d="M300 80C350 130 250 175 300 225C350 275 262 310 300 370" fill="none" stroke="#ffd98a" stroke-width="8" stroke-dasharray="1 24" stroke-linecap="round"/><ellipse cx="298" cy="74" rx="25" ry="21" fill="#e0693f" stroke="#74270f" stroke-width="4"/><circle cx="289" cy="64" r="8" fill="#fff"/><circle cx="308" cy="64" r="8" fill="#fff"/><circle cx="290" cy="65" r="4"/><circle cx="307" cy="65" r="4"/></svg><img class="pn" id="a1" src="${gbr('pion-rawa')}" alt=""><img class="pn" id="a0" src="${gbr('pion-hutan')}" alt=""><div class="bsr" id="an1" style="left:400px;top:190px">Naik!</div><div class="bsr" id="an2" style="left:90px;top:190px">Turun!</div>`,
 m:async(A,ks,j)=>{const P=(x,y)=>`translate(${x-29}px,${y-52}px)`,T=n=>P(...petakM(n)),h=(id,a,b)=>{const[x,y]=petakM(a),[u,v]=petakM(b);S.langkah();return A(id,[{transform:P(x,y)},{transform:P((x+u)/2,Math.min(y,v)-34)},{transform:P(u,v)}],280)};
  A('#a0',[{transform:T(1)},{transform:T(1)}],1);A('#a1',[{transform:T(11)},{transform:T(11)}],1);await j(600);for(let n=1;n<4;n++)await h('#a0',n,n+1);S.naik();A('#an1',[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.1)',offset:.3},{opacity:1,offset:.8},{opacity:0,transform:'translateY(-50px)'}],1200);await A('#a0',[{transform:T(4)},{transform:T(14)}],900);await j(500);
  for(let n=11;n<13;n++)await h('#a1',n,n+1);S.turun();A('#an2',[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.1)',offset:.3},{opacity:1,offset:.8},{opacity:0,transform:'translateY(50px)'}],1400);const e=$('ap'),L=e.getTotalLength();await A('#a1',Array.from({length:21},(_,i)=>{const q=e.getPointAtLength(L*i/20);return{transform:P(q.x,q.y)}}),1200,'linear');await j(900)}},
{j:'5. Paling tinggi menang',k:'Saat waktu habis, posisi tertinggi di papan yang menang. Sampai petak 100 langsung menang.',h:()=>Array.from({length:30},(_,i)=>`<div style="left:${i%6*100}px;top:${Math.floor(i/6)*88}px;width:100px;height:88px;background:${(i%6+Math.floor(i/6))%2?'#f1e6cb':'#8bab6f'}"></div>`).join('')+`<div id="aw" style="right:18px;top:18px;padding:12px 20px;border-radius:14px;background:#d9512c;color:#fff;font:400 44px/1 'Lilita One',sans-serif;z-index:5">0:03</div><img class="pn" id="b1" src="${gbr('pion-rawa')}" alt=""><img class="pn" id="b0" src="${gbr('pion-hutan')}" alt=""><div class="bsr" id="am" style="left:215px;top:190px">Menang!</div>`,
 m:async(A,ks,j)=>{const T=(x,y)=>({transform:`translate(${x}px,${y}px)`});A('#b0',[T(290,352),T(290,264),T(290,264),T(290,92)],3000);A('#b1',[T(390,352),T(390,264),T(390,264),T(390,264)],3000);for(const t of['0:03','0:02','0:01','0:00']){$('aw').textContent=t;bunyi([700]);await j(850)}$('aw').textContent='Habis';S.menang();A('#b0',[T(290,92),{transform:'translate(290px,60px) scale(1.5)'},{transform:'translate(290px,82px) scale(1.35)'}],500);await A('#am',[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.2) rotate(-5deg)',offset:.6},{opacity:1,transform:'rotate(-5deg)'}],500);await j(500)}}];
function ukur(){$('ajar').style.setProperty('--s',Math.max(.4,Math.min((innerWidth-32)/600,(innerHeight-290)/440,1.35)))}
addEventListener('resize',ukur);
async function adegan(i){
 const t=++atok,a=ADEGAN[i];aIdx=i;$('aj').textContent=a.j;$('ak').textContent=a.k;$('pg').innerHTML=a.h()+TGN;
 $('ttk').innerHTML=ADEGAN.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');$('an').textContent=i<4?'Lanjut':aSelesai.teks;
 const mati=()=>new Promise(()=>{}),cepat=diam.matches;
 const j=ms=>new Promise(r=>setTimeout(()=>t===atok&&r(),cepat?Math.min(ms,60):ms));
 const A=async(s,k,ms,e='ease-in-out')=>{if(t!==atok)return mati();await $('pg').querySelector(s).animate(k,{duration:cepat?1:ms,easing:e,fill:'both'}).finished.catch(()=>{});if(t!==atok)return mati()};
 let hx=520,hy=460;$('pg').querySelector('.tgn2').style.transform=`translate(${hx}px,${hy}px)`;
 const ks=async(x,y,ms)=>{const d=`translate(${hx}px,${hy}px)`;hx=x;hy=y;await A('.tgn2',[{transform:d},{transform:`translate(${x}px,${y}px)`}],ms);await A('.tgn2',[{transform:`translate(${x}px,${y}px) scale(1)`},{transform:`translate(${x}px,${y}px) scale(.8)`},{transform:`translate(${x}px,${y}px) scale(1)`}],160)};
 await a.m(A,ks,j);
 if(i<4&&!cepat)adegan(i+1);
}
function ajar(teks,fn){aSelesai={teks,fn};ukur();$('ajar').hidden=false;$('an').focus({preventScroll:true});adegan(0)}
function ajarUsai(){atok++;$('ajar').hidden=true;$('pg').innerHTML='';const f=aSelesai?.fn;aSelesai=null;f?.()}

// papan
const pos=n=>{const r=Math.floor((n-1)/10),i=(n-1)%10;return[(r%2?9-i:i)*10+5,95-r*10]};
function gambarPapan(){
 const sel=[];for(let r=9;r>=0;r--)for(let c=0;c<10;c++){const n=r*10+(r%2?10-c:c+1),m=MAGIC.includes(n);sel.push([n,m,m?'#4b2f70':(r+c)%2?'#f1e6cb':'#8bab6f',m?'#fff0c4':'#24301f'])}
 $('bid').innerHTML=`<div class="grid">${sel.map(s=>`<i style="background:${s[2]}">${s[1]?'<svg viewBox="0 0 40 40"><rect x="7" y="3" width="26" height="34" rx="4" fill="#f0b548" stroke="#fff0c4" stroke-width="2"/><path d="M20 10L23 17L30 20L23 23L20 30L17 23L10 20L17 17Z" fill="#4b2f70"/></svg>':''}</i>`).join('')}</div>
 <img src="${gbr('org-elang')}" alt="" style="left:1.3%;top:2%;width:7.5%"><img src="${gbr('org-tanaman')}" alt="" style="left:1.5%;top:92.2%;width:7.2%">
 <img class="lap" src="${gbr('tangga')}" alt="">${Object.keys(ULAR).map(h=>`<img class="lap" id="u${h}" src="${gbr(`ular-${h}`)}" alt=""><img class="lap" id="g${h}" src="${gbr(`ganti-${h}`)}" alt="" style="opacity:0">`).join('')}
 <div class="grid">${sel.map(s=>`<div class="no"><b style="background:${s[2]};color:${s[3]}">${s[0]}</b></div>`).join('')}</div>
 <img class="pion" id="p1" src="${gbr('pion-rawa')}" alt=""><img class="pion" id="p0" src="${gbr('pion-hutan')}" alt="">`;
}
const maju=i=>(G.n+G.bonus[i]+(aktif().kombo===2?3:0))*(G.dobel?2:1), sampai=L=>Math.min(100,aktif().pos+maju(L));
function hadiah(n){const f=Object.keys(ULAR).find(h=>G.flip[h]&&ULAR[h][0]===n);return n===100?'menang':f?'tangga ke '+f:TANGGA[n]?'tangga ke '+TANGGA[n][0]:ULAR[n]&&!G.flip[n]?'ular ke '+ULAR[n][0]:MAGIC.includes(n)?'magic card':n===lawan().pos?'desak lawan':''}
const BINTANG='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L24.500 15.500L36 20L24.500 24.500L20 36L15.500 24.500L4 20L15.500 15.500Z" fill="#f0b548"/></svg>';
function bagiKartu(){
 const org=manusia(),l=LV[G.L];
 buka(`<h2>${org?'Pilih satu kartu!':esc(aktif().nama)+' memilih kartu'}</h2><div class="dek">${[0,1,2].map(i=>`<button class="sl" data-s="${i}" ${org?'':'disabled'} aria-label="Kartu ${i+1}, tertutup" style="--w:${l.w};animation-delay:${i*.13}s"><span class="bl">${BINTANG}</span><span class="mk"><img src="${gbr(`${l.g}`)}" alt=""><b>${l.n}</b><strong>+${G.bonus[i]}</strong></span></button>`).join('')}</div>`,'dk');
 [0,1,2].forEach(i=>setTimeout(()=>bunyi([500+i*120]),i*130));
 D.onclick=org?e=>{const b=e.target.closest('[data-s]');if(b){D.onclick=null;bukaKartu(+b.dataset.s)}}:null;
}
function apung(i,t){const[x,y]=pos(G.p[i].pos),e=document.createElement('div');e.className='apung';e.textContent=t;e.style.left=Math.min(84,Math.max(16,x))+'%';e.style.top=Math.max(14,y)+'%';$('bid').append(e);setTimeout(()=>e.remove(),1300)}
const goyang=()=>{const b=$('bid');b.classList.remove('goyang');void b.offsetWidth;b.classList.add('goyang')};
function detak(){if(!G)return;const d=G.sisa,j=$('jam');j.textContent=d>0?Math.floor(d/60)+':'+String(d%60).padStart(2,'0'):'Habis';j.classList.toggle('gawat',d<=30);$('info').textContent=G.habis?'Selesaikan ronde ini':d<=30?'30 detik terakhir, langkah dobel!':'Ronde '+G.ronde}
setInterval(()=>{if(!G||G.habis||jeda||document.hidden||$('main').hidden)return;G.sisa--;if(G.sisa===30)bunyi([660,880,660,880],.12,'square');if(G.sisa<=5&&G.sisa>0)bunyi([700]);if(G.sisa<=0){G.sisa=0;G.habis=true;bunyi([440,330,220],.2)}detak()},1000);
function taruh(i,x,y){const e=$('p'+i);e.style.left=x+'%';e.style.top=y+3.4+'%'}
function taruhSemua(){const sama=G.p[0].pos===G.p[1].pos;G.p.forEach((p,i)=>{const[x,y]=pos(p.pos);taruh(i,x+(sama?(i?2.2:-2.2):0),y)})}
function dadu(n,el=$('dadu')){const T={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
 el.innerHTML='<rect x="4" y="10" width="96" height="96" rx="20" fill="#c9b78c"/><rect x="4" y="2" width="96" height="96" rx="20" fill="#fffaf0" stroke="#7a563a" stroke-width="3"/>'+T.map(k=>`<circle cx="${28+k%3*24}" cy="${26+Math.floor(k/3)*24}" r="9" fill="#2d5a3c"/>`).join('');el.setAttribute('aria-label','Dadu menunjukkan angka '+n)}
const aktif=()=>G.p[G.gil], lawan=()=>G.p[1-G.gil], manusia=()=>!(G.ai&&G.gil===1);
const kata=t=>{$('kata').textContent=t};
function gambar(){
 const p=aktif();
 detak();
 $('pm').innerHTML=G.p.map((q,i)=>`<div class="${i===G.gil?'on':''}"><img src="${gbr(`pion-${i?'rawa':'hutan'}`)}" alt=""><div><b>${esc(q.nama)}</b><span>Petak ${q.pos}${q.pos>G.p[1-i].pos?', unggul':''}${q.kebal?', kebal ular':''}</span><div class="kobo" title="Jawaban benar beruntun">${[0,1,2].map(k=>`<i class="${k<q.kombo?'k':''}"></i>`).join('')}</div></div></div>`).join('');
 $('gilh').textContent='Giliran '+p.nama;
 $('kocok').disabled=sibuk||!manusia();
 $('kocok').textContent=tahap?(manusia()?'Pilih kartunya':'Memilih kartu'):G.paksa?'Pakai angka '+G.paksa:'Kocok dadu';
 
 const m=G.ai?G.p[0]:p, bisa=!sibuk&&manusia()&&!G.pakai;
 $('tgnh').textContent=G.ai?'Magic card milikmu':'Magic card milik '+p.nama;
 $('tgn').innerHTML=[0,1,2].map(i=>{const k=KARTU[m.kartu[i]];return k?`<button data-i="${i}" ${bisa?'':'disabled'} title="${k[2]}" style="--w:${LV[k[0]].w}"><img src="${gbr(`kartu-${m.kartu[i]}`)}" alt="">${k[1]}<small>${k[2]}</small></button>`:`<div class="ksg">${i===m.kartu.length?'Berhenti di petak ungu':'Kosong'}</div>`}).join('');
 for(const h in ULAR){$('u'+h).style.opacity=G.flip[h]?0:1;$('g'+h).style.opacity=G.flip[h]?1:0}
 G.p.forEach((q,i)=>$('p'+i).classList.toggle('aktif',i===G.gil&&!sibuk));
}

// gerak
async function langkah(i,n){ // n boleh negatif; berhenti di petak 100
 const p=G.p[i],e=$('p'+i);e.classList.add('jalan');const arah=Math.sign(n),t=Math.min(100,Math.max(1,p.pos+n)),ms=Math.min(170,2000/Math.max(1,Math.abs(t-p.pos)));if(t!==p.pos)apung(i,(n>0?'+':'−')+Math.abs(t-p.pos));
 while(p.pos!==t){p.pos+=arah;taruh(i,...pos(p.pos));S.langkah();await tunggu(ms)}
 e.classList.remove('jalan');taruhSemua();
}
function jalur(h){const u=ULAR[h],A=pos(h),B=pos(u[0]),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);return t=>{const e=Math.min(1,t*5,(1-t)*5+.15),s=u[4]/6.4*e*Math.sin(2*Math.PI*u[5]*t);return[A[0]+dx*t-dy/L*s,A[1]+dy*t+dx/L*s]}}
async function luncur(i,f,tuju,ms){
 const e=$('p'+i),t0=tok;e.classList.add('jalan');e.style.transition='none';
 if(!diam.matches)await new Promise(r=>{const a=performance.now();const g=n=>{if(t0!==tok){e.style.transition='';return}const t=Math.min(1,Math.max(0,(n-a)/ms));taruh(i,...f(t));t<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)});
 e.style.transition='';e.classList.remove('jalan');G.p[i].pos=tuju;taruhSemua();await tunggu(200);
}
const lurus=(a,b)=>{const A=pos(a),B=pos(b);return t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]};

// dialog
const D=$('dlg');D.addEventListener('cancel',e=>e.preventDefault());
function buka(html,kls){D.className=kls===1?'kcl':kls||'';D.innerHTML=html;if(!D.open)D.showModal();D.scrollTop=0}
function tutup(){kunci=null;jeda=false;if(D.open)D.close()}
function pilih(judul,ket,ops,batal){return new Promise(r=>{
 buka(`<div class="plh"><h2>${esc(judul)}</h2><p>${esc(ket)}</p><div class="rw">${ops.map((o,i)=>`<button class="p2" data-i="${i}">${esc(o)}</button>`).join('')}</div>${batal?`<div><button class="btn" data-i="-1">${esc(batal)}</button></div>`:''}</div>`,1);
 D.onclick=e=>{const b=e.target.closest('[data-i]');if(b){D.onclick=null;tutup();r(+b.dataset.i)}}})}
const muka=(k)=>`<div class="kartu" style="--w:${LV[k[0]]?.w??k[4]};${k[7]?'--ib:'+LV[k[0]].w:''}"><div><img src="${gbr(`${k[5]}`)}" alt=""><em>${k[6]??LV[k[0]].n}</em><div class="lil">${k[1]}</div><p>${k[2]}</p></div></div>`;
function ambilSoal(L){let s=G.seen[L];if(s.length>=SOAL[L].length)s=G.seen[L]=[];const i=acak(SOAL[L].map((_,i)=>i).filter(i=>!s.includes(i)));s.push(i);return SOAL[L][i]}
function kuis(L,muk,ket,yaTeks,tdkTeks){return new Promise(r=>{
 const t0=tok,s=ambilSoal(L),org=manusia(),p=aktif(),ops=kocokArr(s.slice(1,-1)),benar=ops.indexOf(s[1]),wk=LV[L].d;let sisa=wk,iv,beres=false;
 buka(`<div class="kz"><div>${muk}<p class="bw">${ket}</p></div><div><div class="wkt">${org?`<i><b id="bar" style="width:100%"></b></i><span id="dtk">${wk} detik</span>`:`<span>${esc(p.nama)} sedang menjawab…</span>`}</div>
 <h2>${s[0]}</h2><div class="ops">${ops.map((o,i)=>`<button data-j="${i}" ${org?'':'disabled'}><span class="hr">${'ABCD'[i]}</span><span class="is">${o}</span><b></b></button>`).join('')}</div><div class="jwb" id="jwb" aria-live="polite"></div></div></div>`);
 const jawab=i=>{if(beres||t0!==tok)return;beres=true;clearInterval(iv);kunci=null;const ok=i===benar;
  p.total++;if(ok)p.benar++;else if(org)G.salah.push([s[0],s[1],s.at(-1)]);
  [...D.querySelectorAll('[data-j]')].forEach((b,j)=>{b.disabled=true;if(j===benar){b.classList.add('ya');b.lastElementChild.textContent='Benar'}else if(j===i){b.classList.add('tdk');b.lastElementChild.textContent=org?'Jawabanmu':'Dipilih'}});
  ok?S.benar():S.salah();if(org)jeda=true;
  $('jwb').innerHTML=`<p><b>${ok?'Tepat!':i<0?'Waktu habis.':'Belum tepat.'}</b> ${s.at(-1)}</p>${org?`<button class="go" id="lnj">${ok?yaTeks:tdkTeks}</button>`:''}`;
  if(!org){setTimeout(()=>{if(t0===tok){tutup();r(ok)}},diam.matches?700:1900);return}
  $('lnj').onclick=()=>{tutup();r(ok)};$('lnj').focus({preventScroll:true});$('lnj').scrollIntoView({block:'nearest'})};
 if(org){D.onclick=e=>{const b=e.target.closest('[data-j]');if(b&&!b.disabled)jawab(+b.dataset.j)};kunci=k=>{const i='1234'.indexOf(k)>-1?'1234'.indexOf(k):'abcd'.indexOf(k.toLowerCase());if(i>-1&&i<ops.length)jawab(i)};
  iv=setInterval(()=>{if(t0!==tok)return clearInterval(iv);if(document.hidden)return;sisa--;$('dtk').textContent=sisa+' detik';$('bar').style.width=sisa/wk*100+'%';if(sisa<=0)jawab(-1)},1000)}
 else{D.onclick=null;setTimeout(()=>jawab(Math.random()<LV[L].ai?benar:acak(ops.map((_,i)=>i).filter(i=>i!==benar))),diam.matches?500:1500)}
})}

// aturan
async function petak(i,L){
 const p=G.p[i],q=G.p[1-i],n=p.pos;if(n===100)return;
 const f=Object.keys(ULAR).find(h=>G.flip[h]&&ULAR[h][0]===n), t=TANGGA[n]||(f&&[+f,'Suksesi','Lahan rusak yang mulai pulih.']);
 if(t){p.naik++;kata(`${t[1]}! ${t[2]} ${p.nama} naik ke petak ${t[0]}.`);apung(i,'Naik!');S.naik();await tunggu(450);await luncur(i,lurus(n,t[0]),t[0],900);gambar()}
 else if(ULAR[n]&&!G.flip[n]){const u=ULAR[n];
  if(p.kebal){p.kebal=0;S.kartu();apung(i,'Kebal!');kata(`Kamuflase bekerja. ${p.nama} lolos dari ${u[1].toLowerCase()}.`);await tunggu(1000)}
  else{p.gigit++;goyang();kata(`${u[1]}! ${u[2]} ${p.nama} turun ke petak ${u[0]}.`);S.turun();await tunggu(450);await luncur(i,jalur(n),u[0],1300);gambar()}}
 else if(MAGIC.includes(n)){const ada=Object.keys(KARTU).filter(k=>KARTU[k][0]===L&&!p.kartu.includes(k)),id=acak(ada.length?ada:Object.keys(KARTU).filter(k=>!p.kartu.includes(k)));
  const buang=p.kartu.length>=3?p.kartu.shift():0;p.kartu.push(id);S.kartu();apung(i,'Magic card!');kata(`${p.nama} mendapat ${KARTU[id][1]}: ${KARTU[id][2]}${buang?` ${KARTU[buang][1]} dibuang karena tangan penuh.`:''}`);await tunggu(1100)}
 if(p.pos===q.pos&&p.pos>1){goyang();kata(`${p.nama} merebut petak ${p.pos}. ${q.nama} terdesak mundur 3.`);await tunggu(500);await langkah(1-i,-3)}
}
async function kocok(){
 if(sibuk||!G)return;sibuk=true;const p=aktif();let n=G.paksa;G.paksa=0;G.dobel=G.sisa<=30;$('kocok').disabled=true;
 if(!n){n=1+Math.floor(Math.random()*6);S.dadu();$('dadu').classList.add('putar');for(let k=0;k<6;k++){dadu(1+Math.floor(Math.random()*6));await tunggu(70)}$('dadu').classList.remove('putar')}
 dadu(n);G.n=n;G.bonus=kocokArr([0,2,4]);G.L=tingkatSoal(p);tahap='pilih';kata(`Dapat ${n}. ${manusia()?'Pilih satu kartu.':''}`);gambar();
 if(manusia()){$('kocok').blur();await tunggu(450);bagiKartu()}
 else{bagiKartu();await tunggu(1300);bukaKartu(Math.floor(Math.random()*3))}
}
async function bukaKartu(c){
 if(tahap!=='pilih')return;tahap='buka';const i=G.gil,p=aktif(),L=G.L,n=maju(c),b=G.bonus[c],tambah=p.kombo===2;S.kartu();
 [...D.querySelectorAll('.sl')].forEach((e,k)=>{e.disabled=true;if(k===c)e.classList.add('dipilih');else setTimeout(()=>e.classList.add('terbuka','redup'),550)});
 if(b===4)setTimeout(()=>bunyi([660,880,1100]),300);
 await tunggu(1700);tahap='';
 const ok=await kuis(L,muka([L,`Maju ${n} petak`,`Dadu ${G.n}, bonus ${b}${tambah?', beruntun 3':''}${G.dobel?', dobel':''}.`,0,0,LV[L].g,LV[L].n,1]),`${p.nama} di petak ${p.pos}, ${lawan().nama} di petak ${lawan().pos}.`,'Maju '+n,'Lanjut');
 gambar();
 if(ok){p.macet=0;p.kombo=(p.kombo+1)%3;kata(`Benar! ${p.nama} maju ${n} petak${p.kombo?'':', termasuk bonus beruntun'}.`);await langkah(i,n)}
 else{p.kombo=0;p.macet=(p.macet||0)+1;kata(`${p.nama} salah dan diam di petak ${p.pos}.`);await tunggu(700)}
 await selesai(i,ok?L:-1);
}
async function selesai(i,L,kartu){
 if(L>=0)await petak(i,L);const p=G.p[i];
 if(p.pos===100)return tamat();
 gambar();
 if(kartu){sibuk=false;return giliran(1)}
 if(G.ekstra){G.ekstra=0;await tunggu(500);sibuk=false;return giliran(1,'Dekomposer memberi satu giliran lagi.')}
 await tunggu(600);
 if(i===1&&G.habis)return tamat();
 G.gil=1-i;G.pakai=0;
 if(G.gil===0){G.ronde++;for(const h in G.flip)if(G.ronde>=G.flip[h])delete G.flip[h]}
 sibuk=false;giliran();
}
function giliran(lanjut,pesan){
 tahap='';simpan();gambar();taruhSemua();
 if(pesan)kata(pesan);else if(!lanjut)kata($('kata').textContent.trim()||'Tekan Kocok dadu, lalu pilih satu kartu.');
 if(manusia()){if(!D.open)$('kocok').focus({preventScroll:true})}
 else{const t=tok;setTimeout(()=>{if(t===tok&&!sibuk)otak()},diam.matches?400:900)}
}
async function pakai(j,pilihan){
 if(sibuk||G.pakai)return;const i=G.gil,p=aktif(),q=lawan(),id=p.kartu[j],k=KARTU[id];if(!k)return;const org=manusia();let x=pilihan;
 sibuk=true;const t0=tok;
 if(org){
  if(id==='jaring'){x=await pilih('Jaring makanan','Mau dadu angka berapa?',[1,2,3,4,5,6].map(String),'Simpan dulu');x=x<0?null:x+1}
  else if(id==='suksesi'){const hs=Object.keys(ULAR).filter(h=>!G.flip[h]);x=await pilih('Suksesi','Pilih ular yang berubah jadi tangga selama 3 ronde. Kakinya ada di ekor ular.',hs.map(h=>`${ULAR[h][1]}, naik ${ULAR[h][0]} ke ${h}`),'Simpan dulu');x=x<0?null:hs[x]}
  else x=(await pilih(k[1],k[2]+' '+k[3],['Pakai kartu'],'Simpan dulu'))<0?null:1;
  if(t0!==tok)return;if(x===null){sibuk=false;gambar();return}
 }
 p.kartu.splice(j,1);G.pakai=1;S.kartu();kata(`${p.nama} memakai ${k[1]}.`);gambar();await tunggu(org?250:1100);
 if(id==='jaring')G.paksa=x;else if(id==='suksesi')G.flip[x]=G.ronde+3;else if(id==='kamuflase')p.kebal=1;else if(id==='dekomposer')G.ekstra=1;
 else if(id==='predator'){[p.pos,q.pos]=[q.pos,p.pos];taruhSemua();await tunggu(500)}
 else if(id==='herbivora')await langkah(1-i,-4);
 else{if(id==='penyerbukan')await langkah(1-i,Math.min(2,99-q.pos));await langkah(i,{fotosintesis:3,penyerbukan:2,piramida:10}[id]);return selesai(i,k[0],1)}
 sibuk=false;giliran(1);
}
function otak(){ // komputer: pakai kartu kalau menguntungkan, lalu kocok
 const p=aktif(),q=lawan();
 if(!G.pakai)for(let j=0;j<p.kartu.length;j++){const id=p.kartu[j];
  if(id==='predator'&&q.pos<=p.pos+8)continue;
  if(id==='kamuflase'&&p.kebal)continue;
  if(id==='herbivora'&&q.pos<6)continue;
  if((id==='piramida'||id==='fotosintesis')&&ULAR[p.pos+(id==='piramida'?10:3)])continue;
  let x=1;
  if(id==='jaring')x=6;
  if(id==='suksesi'){x=Object.keys(ULAR).filter(h=>!G.flip[h]&&ULAR[h][0]>p.pos).sort((a,b)=>ULAR[a][0]-ULAR[b][0])[0];if(!x)continue}
  return pakai(j,x)}
 kocok();
}
function tamat(){
 const[a,b]=G.p,beda=a.pos-b.pos||a.benar-b.benar,i=beda<0?1:0,p=G.p[i],q=G.p[1-i];S.menang();$('a-pion').src=`${gbr(`pion-${i?'rawa':'hutan'}`)}`;
 $('a-judul').textContent=!beda?'Seri!':p.pos===100?p.nama+' sampai di puncak!':p.nama+' paling tinggi!';
 $('a-ket').textContent=!beda?`Keduanya berhenti di petak ${p.pos} dengan jawaban benar yang sama.`:`${p.nama} di petak ${p.pos}, ${q.nama} di petak ${q.pos}${a.pos===b.pos?'. Pemenang ditentukan dari jawaban benar':''}. ${G.ronde} ronde dimainkan.`;
 const br=(t,f)=>`<span>${t}</span>${G.p.map(q=>`<b>${f(q)}</b>`).join('')}`;
 $('a-skor').innerHTML=`<span></span>${G.p.map((q,j)=>`<img src="${gbr(`pion-${j?'rawa':'hutan'}`)}" alt="${esc(q.nama)}">`).join('')}`+br('Jawaban benar',q=>`${q.benar} dari ${q.total}`)+br('Tangga dinaiki',q=>q.naik)+br('Digigit ular',q=>q.gigit);
 $('a-ulang').innerHTML=G.salah.length?`<h3 style="margin-bottom:10px">${G.salah.length} soal yang perlu diulang</h3><div class="ulang" tabindex="0">${G.salah.map(s=>`<div><b>${s[0]}</b><br>${s[1]}. ${s[2]}</div>`).join('')}</div>`:'<p>Tidak ada soal yang salah. Lain kali coba lebih banyak kartu Hard!</p>';
 G=null;tok++;sibuk=false;simpan();ke('akhir');
}
function masuk(d){tok++;tutup();G=d;sibuk=false;tahap='';dadu(1);ke('main');kata('');giliran()}
function baru(){const pm=(n,d)=>({nama:n.trim()||d,pos:1,kartu:[],kebal:0,benar:0,total:0,naik:0,gigit:0,kombo:0,macet:0});
 masuk({sisa:LAMA[lama].m*60,ai:$('ai').checked,p:[pm($('nama1').value,'Pemain 1'),pm($('nama2').value,'Pemain 2')],gil:0,ronde:1,flip:{},paksa:0,ekstra:0,pakai:0,seen:[[],[],[]],salah:[]})}

// layar statis
function tingkat(){$('tk').innerHTML=LAMA.map((t,i)=>`<button aria-pressed="${i===lama}" data-l="${i}" style="--w:${t.w}"><span class="kep"><b>${t.n}</b><img src="${gbr(`${t.g}`)}" alt=""></span><span class="bd"><b>${t.i}</b><span>${t.k}</span></span><span class="kaki">${i===lama?'Dipilih':'Pilih '+t.n}</span></button>`).join('')}
tingkat();gambarPapan();
$('tk').onclick=e=>{const b=e.target.closest('[data-l]');if(b){lama=+b.dataset.l;tingkat();$('tk').children[lama].focus()}};
$('m-baru').onclick=$('a-lagi').onclick=()=>ke('siap');
$('m-lanjut').onclick=()=>{const d=simpanan();if(d)masuk(d)};
$('mulai').onclick=()=>$('ajr').checked?ajar('Mulai main!',baru):baru();$('an').onclick=()=>aIdx<4?adegan(aIdx+1):ajarUsai();$('al').onclick=ajarUsai;$('c-ajar').onclick=()=>ajar('Selesai',null);$('kocok').onclick=kocok;
$('tgn').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)pakai(+b.dataset.i)};
for(const b of document.querySelectorAll('[data-ke]'))b.onclick=()=>{asal='menu';ke(b.dataset.ke)};
for(const b of document.querySelectorAll('.balik'))b.onclick=()=>ke(asal);
$('b-menu').onclick=()=>{tok++;sibuk=false;tutup();G=null;ke('menu')};
$('b-cara').onclick=()=>{asal='main';ke('cara')};
$('b-suara').onclick=()=>{suara=!suara;$('b-suara').textContent=suara?'Suara nyala':'Suara mati';$('b-suara').setAttribute('aria-pressed',suara)};
addEventListener('keydown',e=>{if(!$('intro').hidden){if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();$('intro').onclick()}return}if(kunci&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat)kunci(e.key)});
pembuka();
}
