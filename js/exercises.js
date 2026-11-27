/* Finisin — data latihan kekuatan + pose animasi (figur garis) */
// ANIM-START
const GY=123;
const ST={h:[100,27],s:[100,41],p:[100,74],eL:[101,57],wL:[102,72],eR:[99,57],wR:[98,72],kL:[101,99],aL:[100,123],tL:[110,124],kR:[99,99],aR:[99,123],tR:[109,124]};
const P=(b,o)=>Object.assign({},b,o);
const sh=(o,dx,dy)=>{const r={};for(const k in o)r[k]=[o[k][0]+dx,o[k][1]+dy];return r};
const box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--line)"/>`;
const HIP={eL:[91,58],wL:[99,70],eR:[90,58],wR:[98,70]};
const ARMS_F={eL:[113,45],wL:[126,46],eR:[112,46],wR:[125,47]};
const sq0=P(ST,ARMS_F), sq1=P(ST,{p:[80,96],kL:[104,97],kR:[102,97],s:[93,64],h:[99,51],eL:[106,64],wL:[119,62],eR:[105,65],wR:[118,63]});
const sp0=P(ST,{...HIP,p:[100,72],kL:[112,96],aL:[118,123],tL:[128,124],kR:[92,97],aR:[78,119],tR:[86,124],s:[100,39],h:[100,25]});
const sp1=P(sp0,{p:[98,92],kL:[121,98],aL:[118,123],kR:[96,117],aR:[74,119],tR:[82,124],s:[98,58],h:[98,44],eL:[89,77],wL:[97,90],eR:[88,77],wR:[96,90]});
const bu0=P(ST,{...HIP,s:[104,41],h:[104,27],p:[104,74],kL:[112,99],aL:[116,123],tL:[126,124],kR:[88,90],aR:[70,96],tR:[62,99],eL:[95,58],wL:[103,71],eR:[94,58],wR:[102,71]});
const bu1=P(bu0,{p:[100,92],kL:[122,98],aL:[118,123],kR:[86,110],s:[102,58],h:[103,44],eL:[93,76],wL:[100,89],eR:[92,76],wR:[99,89]});
const gb0={h:[40,113],s:[54,118],p:[86,118],eL:[68,121],wL:[80,121],eR:[68,121],wR:[80,121],kL:[104,99],aL:[116,121],tL:[126,122],kR:[103,100],aR:[115,121],tR:[125,122]};
const gb1=P(gb0,{p:[84,98],kL:[109,96],kR:[108,97]});
const sgb0=P(gb0,{kR:[103,100],aR:[120,82],tR:[124,74]}), sgb1=P(gb1,{kR:[109,96],aR:[134,94],tR:[140,88]});
const ht0={h:[44,90],s:[54,100],p:[78,118],eL:[66,112],wL:[78,116],eR:[66,112],wR:[78,116],kL:[101,101],aL:[116,121],tL:[126,122],kR:[96,104],aR:[112,90],tR:[116,82]};
const ht1=P(ht0,{p:[84,100],kL:[108,98],kR:[108,98],aR:[132,96],tR:[138,90]});
const arms=(s)=>({eL:[s[0]+2,s[1]+16],wL:[s[0]+3,s[1]+31],eR:[s[0]-1,s[1]+16],wR:[s[0],s[1]+31]});
const su0=P(ST,{p:[90,74],s:[93,41],h:[95,27],kL:[108,84],aL:[116,103],tL:[126,104],kR:[90,99],aR:[89,123],tR:[99,124],...arms([93,41])});
const su1=P(su0,{p:[116,56],s:[116,23],h:[117,9],kL:[118,80],aL:[116,103],tL:[126,104],kR:[115,80],aR:[114,103],tR:[124,104],...arms([116,23])});
const su2=P(su1,{kR:[134,56],aR:[132,80],tR:[141,82],eL:[124,32],wL:[128,20],eR:[106,38],wR:[100,50]});
const WALL='<rect x="132" y="8" width="8" height="117" fill="var(--line)"/>';
const cr0=P(ST,{eL:[114,52],wL:[129,52],eR:[113,53],wR:[128,53]});
const cr1=sh(cr0,0,-9);cr1.tL=[110,124];cr1.tR=[109,124];
const cs0=P(cr0,{kR:[96,100],aR:[84,108],tR:[78,114]}), cs1=sh(cs0,0,-9);cs1.tL=[110,124];
const pk0={h:[148,92],s:[136,100],eL:[136,122],wL:[150,122],eR:[134,122],wR:[148,122],p:[100,103],kL:[76,108],aL:[52,114],tL:[54,123],kR:[76,108],aR:[52,114],tR:[54,123]};
const pk1=sh(pk0,0,-1);pk1.eL=[136,122];pk1.wL=[150,122];pk1.eR=[134,122];pk1.wR=[148,122];pk1.tL=[54,123];pk1.tR=[54,123];
const hp0={h:[150,84],s:[138,92],eL:[138,107],wL:[139,122],eR:[137,107],wR:[138,122],p:[100,100],kL:[76,108],aL:[52,115],tL:[55,123],kR:[76,108],aR:[52,115],tR:[55,123]};
const hp1=P(hp0,{eL:[128,104],wL:[136,94]});
const sp_0={h:[42,96],s:[52,102],eR:[52,122],wR:[64,122],eL:[60,110],wL:[70,121],p:[100,121],kL:[125,121],aL:[150,121],tL:[154,114],kR:[125,121],aR:[150,121],tR:[154,114]};
const sp_1=P(sp_0,{h:[40,90],s:[52,100],p:[100,110],kL:[125,116],kR:[125,116],eL:[66,92],wL:[82,100]});
const pu0=hp0, pu1=P(hp0,{h:[150,104],s:[138,111],eL:[126,110],eR:[125,111],p:[100,112],kL:[76,116]});pu1.kR=pu1.kL;
const TABLE='<rect x="132" y="82" width="34" height="5" rx="2" fill="var(--line)"/><rect x="160" y="82" width="5" height="43" fill="var(--line)"/>';
const ip0={h:[146,55],s:[136,62],eL:[138,74],wL:[140,85],eR:[137,74],wR:[139,85],p:[100,90],kL:[80,107],aL:[60,120],tL:[64,124],kR:[80,107],aR:[60,120],tR:[64,124]};
const ip1=P(ip0,{h:[140,69],s:[130,76],eL:[122,72],eR:[121,73],p:[96,100],kL:[78,112],kR:[78,112]});
const DOOR='<rect x="138" y="8" width="8" height="117" fill="var(--line)"/><rect x="132" y="46" width="8" height="5" rx="2" fill="var(--mute)"/>';
const tw0={h:[94,38],s:[100,50],p:[110,80],kL:[116,102],aL:[122,123],tL:[132,124],kR:[115,102],aR:[121,123],tR:[131,124],eL:[116,52],wL:[133,50],eR:[115,53],wR:[132,51]};
const tw1=P(tw0,{h:[105,31],s:[112,44],p:[117,76],kL:[120,100],kR:[119,100],eL:[104,56],wL:[133,48],eR:[103,57],wR:[132,49]});
const DESK='<rect x="66" y="66" width="100" height="6" rx="2" fill="var(--line)"/><rect x="70" y="72" width="5" height="53" fill="var(--line)"/><rect x="157" y="72" width="5" height="53" fill="var(--line)"/>';
const tr0={h:[134,106],s:[122,110],eL:[121,91],wL:[120,73],eR:[120,91],wR:[119,73],p:[88,114],kL:[66,102],aL:[54,121],tL:[46,123],kR:[66,102],aR:[54,121],tR:[46,123]};
const tr1=P(tr0,{h:[134,80],s:[122,86],eL:[108,86],eR:[107,87],p:[90,100],kL:[66,104],kR:[66,104]});
const ts0=P(tr0,{p:[90,116],kL:[70,118],aL:[48,121],tL:[42,114],kR:[70,118],aR:[48,121],tR:[42,114]});
const ts1=P(tr1,{p:[94,102],kL:[72,112],aL:[50,121],tL:[44,114],kR:[72,112],aR:[50,121],tR:[44,114]});
const bd0={h:[143,88],s:[130,96],eL:[130,110],wL:[131,123],eR:[129,110],wR:[130,123],p:[90,96],kL:[90,122],aL:[68,122],tL:[64,123],kR:[89,122],aR:[67,122],tR:[63,123]};
const bd1=P(bd0,{eR:[146,92],wR:[162,88],kL:[67,98],aL:[44,100],tL:[40,108]});
const bd2=P(bd0,{eR:[120,104],wR:[110,108],kL:[108,110],aL:[94,118],tL:[90,122]});
const rd0=P(ST,{eL:[103,56],wL:[106,70],eR:[102,56],wR:[105,70]});
const rd1=P(rd0,{p:[94,76],s:[124,70],h:[138,67],eL:[126,86],wL:[128,100],eR:[125,86],wR:[127,100],kL:[97,99],aL:[97,123],tL:[107,124],kR:[70,74],aR:[46,72],tR:[44,80]});
const rw0=P(rd0,{eR:[112,52],wR:[126,46]}), rw1=P(rd1,{eR:[140,74],wR:[154,74]});
const WALL2='<rect x="128" y="8" width="8" height="117" fill="var(--line)"/>';
const db0={h:[40,112],s:[54,116],p:[88,116],eL:[56,100],wL:[58,84],eR:[55,100],wR:[57,84],kL:[90,92],aL:[112,92],tL:[118,88],kR:[89,92],aR:[111,92],tR:[117,88]};
const db1=P(db0,{eR:[44,104],wR:[30,104],kL:[110,106],aL:[134,112],tL:[140,106]});
const db2=P(db0,{eL:[44,104],wL:[30,104],kR:[110,106],aR:[134,112],tR:[140,106]});
const hh0={h:[42,110],s:[56,114],p:[88,118],eL:[44,108],wL:[30,104],eR:[44,108],wR:[30,104],kL:[112,114],aL:[136,108],tL:[140,100],kR:[112,114],aR:[136,108],tR:[140,100]};
const hh1=P(hh0,{h:[42,106],s:[56,111],wL:[30,100],wR:[30,100],aL:[136,104],aR:[136,104],tL:[140,96],tR:[140,96]});
const ad0={h:[36,111],s:[50,116],eL:[50,123],wL:[62,123],eR:[56,104],wR:[66,112],p:[96,118],kL:[122,120],aL:[148,121],tL:[153,114],kR:[114,104],aR:[110,121],tR:[118,122]};
const ad1=P(ad0,{kL:[122,113],aL:[147,107],tL:[152,100]});
const SOFA='<rect x="134" y="96" width="32" height="29" rx="4" fill="var(--line)"/>';
const cp0={h:[40,113],s:[52,118],eL:[52,123],wL:[64,123],eR:[60,108],wR:[72,116],p:[96,121],kR:[120,104],aR:[142,96],tR:[148,90],kL:[114,118],aL:[118,123],tL:[128,123]};
const cp1=P(cp0,{h:[40,92],s:[52,100],p:[96,106],eR:[64,92],wR:[80,100],kL:[116,112],aL:[120,120],tL:[130,121]});
const ANIM={
 squat:{f:[sq0,sq1],t:'Turun 2 dtk, naik 1 dtk'},
 split:{f:[sp0,sp1],t:'Turun lurus ke bawah, lutut belakang hampir sentuh lantai'},
 bulg:{f:[bu0,bu1],x:box(52,98,30,27),t:'Punggung kaki belakang di kursi, turun lurus'},
 bridge:{f:[gb0,gb1],t:'Dorong tumit, tahan 2 dtk di atas'},
 sbridge:{f:[sgb0,sgb1],t:'Satu kaki lurus, angkat pakai kaki yang menapak'},
 thrust:{f:[ht0,ht1],x:box(26,102,32,23),t:'Punggung atas di sofa, satu kaki'},
 stepup:{f:[su0,su1],x:box(108,104,34,21),t:'Dorong kaki yang di atas, turun pelan'},
 stepknee:{f:[su0,su1,su2],x:box(108,104,34,21),t:'Naik, angkat lutut setinggi pinggul'},
 calf:{f:[cr0,cr1],x:WALL,t:'Naik ke ujung jari, turun pelan'},
 calf1:{f:[cs0,cs1],x:WALL,t:'Satu kaki, naik lurus di atas jempol'},
 plank:{f:[pk0,pk1],t:'Tahan, badan lurus kepala sampai tumit',hold:1},
 ptap:{f:[hp0,hp1,hp0,P(hp0,{eR:[128,104],wR:[136,94]})],t:'Sentuh bahu bergantian, pinggul diam'},
 side:{f:[sp_0,sp_1],t:'Angkat pinggul sampai lurus, tahan'},
 incline:{f:[ip0,ip1],x:TABLE,t:'Dada turun ke meja, siku ±45°'},
 pushup:{f:[pu0,pu1],t:'Turun bersama, dada dan pinggul sejajar'},
 towel:{f:[tw0,tw1],x:DOOR,t:'Tarik dengan siku, rapatkan belikat'},
 trow:{f:[tr0,tr1],x:DESK,t:'Tarik dada ke meja, turun pelan'},
 trowL:{f:[ts0,ts1],x:DESK,t:'Kaki lurus, badan seperti papan'},
 birddog:{f:[bd0,bd1],t:'Tangan dan kaki berlawanan lurus, tahan'},
 birdknee:{f:[bd0,bd1,bd2,bd1],t:'Lurus, lalu siku ke lutut di bawah badan'},
 rdlwall:{f:[rw0,rw1],x:WALL2,t:'Condong dari pinggul, satu tangan di dinding'},
 rdl:{f:[rd0,rd1],t:'Pinggul ke belakang, kaki belakang lurus'},
 deadbug:{f:[db0,db1,db0,db2],t:'Punggung bawah menempel lantai'},
 hollow:{f:[hh0,hh1],t:'Tahan, punggung bawah menempel',hold:1},
 adduct:{f:[ad0,ad1],t:'Angkat kaki bawah 10–15 cm'},
 copen:{f:[cp0,cp1],x:SOFA,t:'Kaki atas di sofa, angkat pinggul'}};
const BONES=[['s','eR'],['eR','wR'],['p','kR'],['kR','aR'],['aR','tR'],['s','p'],['p','kL'],['kL','aL'],['aL','tL'],['s','eL'],['eL','wL']];
const FAR=new Set(['eR','wR','kR','aR','tR']);
function lerp(a,b,t){const r={};for(const k in a){const B=b[k]||a[k];r[k]=[a[k][0]+(B[0]-a[k][0])*t,a[k][1]+(B[1]-a[k][1])*t]}return r}
function figure(q){let s='';for(const [a,b] of BONES){const far=FAR.has(b);s+=`<line x1="${q[a][0].toFixed(1)}" y1="${q[a][1].toFixed(1)}" x2="${q[b][0].toFixed(1)}" y2="${q[b][1].toFixed(1)}" stroke="${far?'var(--mute)':'var(--red)'}" stroke-width="${a==='s'&&b==='p'?8:6}" stroke-linecap="round"/>`}
 return s+`<circle cx="${q.h[0].toFixed(1)}" cy="${q.h[1].toFixed(1)}" r="8.5" fill="var(--red)"/>`}
function animFrame(key,ms){const A=ANIM[key];const n=A.f.length,seg=A.hold?1800:1500,mv=A.hold?1400:900;const tt=ms%(seg*n),i=Math.floor(tt/seg),u=Math.min(1,(tt%seg)/mv);const e=.5-.5*Math.cos(Math.PI*u);return lerp(A.f[i],A.f[(i+1)%n],e)}
function animSVG(key,q){const A=ANIM[key];return `<svg viewBox="0 0 180 132" role="img" aria-label="${A.t}"><line x1="4" x2="176" y1="125" y2="125" stroke="var(--line)" stroke-width="2"/>${A.x||''}<g class="fig-g">${figure(q)}</g></svg>`}
// ANIM-END
const EX={A:[
{a:['squat','split','bulg'],n:['Squat','Split squat','Bulgarian split squat'],d:['2 × 12','3 × 10 /kaki','3 × 8–10 /kaki'],s:['Kaki selebar bahu, ujung kaki sedikit serong keluar.','Dorong pinggul ke belakang lalu tekuk lutut, dada tetap tegak.','Turun sampai paha sejajar lantai, atau sedalam yang nyaman.','Dorong lantai dengan seluruh telapak untuk berdiri.'],l:['Squat biasa, dua kaki.','Satu kaki di depan, satu di belakang (±1 langkah besar). Turunkan lutut belakang hampir ke lantai.','Punggung kaki belakang di atas kursi/sofa, kaki depan ±60 cm dari kursi.'],c:'Lutut searah jari kaki kedua.',x:'Lutut jatuh ke dalam, tumit terangkat.',y:'Paha dan bokong kuat menjaga langkah stabil di km 15+ saat kaki mulai lelah.'},
{a:['bridge','sbridge','thrust'],n:['Glute bridge','Single-leg glute bridge','Single-leg hip thrust'],d:['2 × 15','3 × 10 /kaki','3 × 10 /kaki'],s:['Berbaring telentang, lutut ditekuk, telapak kaki rata di lantai.','Kencangkan perut, dorong tumit, angkat pinggul sampai bahu–pinggul–lutut lurus.','Tahan 2 detik di atas sambil meremas bokong.','Turunkan perlahan.'],l:['Dua kaki di lantai.','Satu kaki diluruskan di udara, angkat dengan kaki lainnya.','Punggung atas bersandar di tepi sofa, satu kaki.'],c:'Rasakan di bokong, bukan di punggung bawah.',x:'Melengkungkan punggung di posisi atas.',y:'Bokong adalah mesin utama lari dan membantu mencegah nyeri lutut & punggung bawah.'},
{a:['stepup','stepup','stepknee'],n:['Step-up anak tangga','Step-up kursi','Step-up kursi + angkat lutut'],d:['2 × 10 /kaki','3 × 10 /kaki','3 × 10 /kaki'],s:['Berdiri menghadap anak tangga atau kursi kokoh.','Letakkan satu kaki seluruhnya di atas.','Naik dengan mendorong kaki yang di atas, jangan melompat dari kaki bawah.','Turun perlahan dengan kaki yang sama.'],l:['Anak tangga ±20 cm.','Kursi kokoh setinggi lutut, pastikan tidak bergeser.','Di atas, angkat lutut kaki satunya setinggi pinggul seperti gerakan lari.'],c:'Badan sedikit condong ke depan, tekan lewat tumit.',x:'Kursi beroda atau lantai licin.',y:'Meniru dorongan kaki di tanjakan Benhil dan km 16–19.'},
{a:['calf','calf1','calf1'],n:['Calf raise 2 kaki','Calf raise 1 kaki','Calf raise 1 kaki di tangga'],d:['2 × 15','3 × 12 /kaki','3 × 12 /kaki'],s:['Berdiri tegak, pegang dinding untuk keseimbangan.','Naik ke ujung jari setinggi mungkin.','Tahan 1 detik.','Turun perlahan.'],l:['Dua kaki, di lantai.','Satu kaki, di lantai.','Satu kaki, ujung telapak di tepi anak tangga. Turunkan tumit di bawah anak tangga selama 3 detik.'],c:'Naik lurus di atas jempol kaki, jangan miring ke kelingking.',x:'Memantul cepat tanpa kontrol.',y:'Betis dan tendon Achilles menahan beban berkali-kali lipat berat badan di setiap langkah.'},
{a:['plank','plank','ptap'],n:['Plank','Plank','Plank + shoulder tap'],d:['2 × 30 dtk','3 × 40 dtk','3 × 20 tap'],s:['Bertumpu pada lengan bawah dan ujung kaki, siku di bawah bahu.','Kencangkan perut dan bokong, badan lurus dari kepala ke tumit.','Napas biasa, jangan ditahan.'],l:['Boleh bertumpu di lutut kalau belum kuat 30 detik.','Plank penuh.','Posisi push-up atas, sentuh bahu kiri dan kanan bergantian tanpa pinggul bergoyang.'],c:'Bayangkan menarik siku ke arah ujung kaki.',x:'Pinggul melorot atau terlalu tinggi.',y:'Core stabil menjaga postur tetap tegak saat lelah, napas lebih lega.'},
{a:['side','side','side'],n:['Side plank lutut','Side plank','Side plank + hip dip'],d:['2 × 20 dtk /sisi','3 × 30 dtk /sisi','3 × 10 /sisi'],s:['Berbaring miring, siku tepat di bawah bahu.','Angkat pinggul sampai badan lurus.','Tahan, lalu ganti sisi.'],l:['Lutut ditekuk sebagai tumpuan.','Bertumpu pada sisi telapak kaki.','Turunkan pinggul hampir ke lantai lalu angkat lagi.'],c:'Pinggul didorong ke depan, jangan menekuk.',x:'Bahu naik ke arah telinga.',y:'Otot samping pinggul menahan pinggul supaya tidak turun di tiap langkah, sumber umum nyeri lutut luar.'}],
B:[
{a:['incline','pushup','pushup'],n:['Incline push-up (meja)','Push-up','Push-up tempo 3 dtk'],d:['2 × 10','3 × 8–10','3 × 10'],s:['Tangan sedikit lebih lebar dari bahu.','Badan lurus seperti plank.','Turunkan dada mendekati tumpuan, siku ±45° dari badan.','Dorong kembali ke atas.'],l:['Tangan di tepi meja yang kokoh.','Di lantai. Boleh bertumpu lutut di set terakhir.','Turun selama 3 detik, naik 1 detik.'],c:'Dada dan pinggul bergerak bersamaan.',x:'Pinggul melorot, siku melebar 90°.',y:'Bahu dan lengan kuat menjaga ayunan lengan tetap ritmis di akhir lomba.'},
{a:['towel','trow','trowL'],n:['Towel row di pintu','Table row, lutut ditekuk','Table row, kaki lurus'],d:['2 × 12','3 × 8','3 × 10'],s:['Pastikan tumpuan benar-benar kokoh sebelum mulai.','Badan lurus, tarik dada ke arah tumpuan.','Rapatkan tulang belikat di posisi atas.','Turunkan perlahan.'],l:['Lilitkan handuk di kedua gagang pintu yang tertutup rapat, condong ke belakang lalu tarik badan.','Berbaring di bawah meja makan yang kokoh, pegang tepinya, tarik dada ke meja.','Sama, kaki diluruskan.'],c:'Tarik dengan siku, bukan dengan tangan.',x:'Meja ringan atau goyang: jangan dipakai.',y:'Punggung atas kuat mencegah bahu membungkuk, napas lebih lapang.'},
{a:['birddog','birddog','birdknee'],n:['Bird dog','Bird dog tahan 2 dtk','Bird dog + siku ke lutut'],d:['2 × 8 /sisi','3 × 10 /sisi','3 × 10 /sisi'],s:['Posisi merangkak, tangan di bawah bahu, lutut di bawah pinggul.','Luruskan tangan kanan ke depan dan kaki kiri ke belakang.','Tahan sebentar, kembali, ganti sisi.'],l:['Gerak perlahan.','Tahan 2 detik di posisi lurus.','Di antara repetisi, sentuhkan siku ke lutut di bawah badan.'],c:'Bayangkan ada gelas air di punggung.',x:'Pinggul ikut berputar.',y:'Melatih koordinasi silang lengan–kaki seperti saat lari.'},
{a:['rdlwall','rdl','rdl'],n:['Single-leg RDL pegang dinding','Single-leg RDL','Single-leg RDL lambat'],d:['2 × 8 /kaki','3 × 8 /kaki','3 × 10 /kaki'],s:['Berdiri satu kaki, lutut sedikit ditekuk.','Condongkan badan ke depan dari pinggul, kaki satunya lurus ke belakang.','Turun sampai terasa tarikan di paha belakang.','Kembali berdiri sambil meremas bokong.'],l:['Satu tangan menyentuh dinding.','Tanpa pegangan.','Turun 3 detik, tahan 1 detik di bawah.'],c:'Pinggul tetap menghadap lantai.',x:'Punggung membungkuk.',y:'Lari adalah rangkaian lompatan satu kaki: hamstring dan keseimbangan harus kuat.'},
{a:['deadbug','deadbug','hollow'],n:['Dead bug','Dead bug','Hollow hold'],d:['2 × 8 /sisi','3 × 10 /sisi','3 × 20–30 dtk'],s:['Berbaring telentang, tangan lurus ke atas, lutut 90° di atas pinggul.','Tekan punggung bawah ke lantai.','Turunkan tangan kanan dan kaki kiri perlahan, kembali, ganti sisi.'],l:['Gerak sependek yang bisa dikontrol.','Jangkauan penuh, buang napas saat menurunkan.','Kedua tangan dan kaki lurus, bahu dan kaki sedikit terangkat, punggung bawah tetap menempel. Tekuk lutut kalau terlalu berat.'],c:'Punggung bawah tidak boleh terangkat.',x:'Menahan napas.',y:'Core depan kuat menjaga panggul netral saat kaki lelah.'},
{a:['adduct','copen','copen'],n:['Angkat kaki dalam (miring)','Copenhagen plank lutut','Copenhagen plank lutut, lebih lama'],d:['2 × 10 /sisi','3 × 15 dtk /sisi','3 × 25 dtk /sisi'],s:['Berbaring miring dengan siku di bawah bahu.','Ikuti variasi level di bawah.','Gerak perlahan. Berhenti kalau terasa nyeri tajam di selangkangan.'],l:['Kaki atas ditekuk di depan badan, angkat kaki bawah yang lurus 10–15 cm.','Side plank dengan lutut kaki atas di atas sofa/kursi, angkat pinggul. Kaki bawah menggantung.','Sama, tahan lebih lama.'],c:'Badan lurus dari kepala ke lutut.',x:'Memaksa durasi; mulai pendek.',y:'Otot paha dalam ikut menstabilkan lutut dan panggul.'}]};
const LV_NAMES=['Level 1 · Fondasi','Level 2 · Membangun','Level 3 · Spesifik & Puncak'];
