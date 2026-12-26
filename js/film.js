/* Die Animation am Anfang. Allein das Scrollen steuert sie.
   Ohne sie läuft der Shop weiter: Dann steht ein normales Produktbild da (Klasse "ohne-film"). */
const Film = { zeige() {} };
function ohneFilm() { document.documentElement.classList.add('ohne-film'); $('kopf').className = 'hellig fest'; Film.aus = true; Film.zeige = (a, i) => { const e = $('ersatz'); e.style.visibility = ''; e.src = `img/o/${a}-${i}-schraeg.webp`; }; if (Film.wahl) Film.zeige(...Film.wahl); }
starte('Animation', () => {
const weich=(x,a,b)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
// d = dunkler Teil (fertig, Kopf kommt, baut ab), h = heller Teil (baut auf, Kopf geht)
const ND=100,NH=110,AB=[.03,.46],WISCH=[.45,.55],AUF=[.53,.88],FERTIG=.885;
const cv=$('cv'),cx=cv.getContext('2d'),hell=document.createElement('canvas'),hx=hell.getContext('2d');
let satz='',roh=[],bit=new Map,arbeit=new Set,lauf=0,pos=-1,letzte=0,neu=1,stand=null,vorher=null,blende=1;
const hoch=()=>innerWidth<innerHeight;
const cache={};
function holeBild(u){return cache[u]??=new Promise((ok,no)=>{const b=new Image();b.onload=()=>b.decode().then(()=>ok(b),()=>ok(b));b.onerror=()=>{delete cache[u];no(Error('Bild fehlt: '+u))};b.src=u})}
window.filmTeil=(s,t)=>{if(s!==satz)return;for(const i in t){const b=atob(t[i]),a=new Uint8Array(b.length);for(let k=0;k<b.length;k++)a[k]=b.charCodeAt(k);roh[i]=new Blob([a],{type:'image/webp'})}neu=1};
async function ladeSatz(){
  const s=hoch()?'hoch':'quer';if(s===satz)return;satz=s;const nr=++lauf;roh=[];bit.forEach(b=>b.close());bit.clear();arbeit.clear();stand=vorher=null;neu=1;
  holeBild(`film/${s}/start.webp`).then(b=>{if(nr===lauf){start=b;neu=1}},ohneFilm);zeigeBild();
  if(ruhig)return;
  for(let n=0;n<PAKETE[s];n++){if(nr!==lauf)return;await new Promise(ok=>{const e=document.createElement('script');e.src=`film/${s}/${n}.js`;e.onload=e.onerror=()=>{e.remove();ok()};document.head.append(e)})}
}
let start=null;
const PAKETE={quer:8,hoch:4};
// Nur die Bilder rund um die aktuelle Stelle liegen entpackt im Speicher
function besorge(i,richtung){
  const nr=lauf,will=[];for(let k=0;k<=12;k++){will.push(i+k*richtung);if(k&&k<5)will.push(i-k*richtung)}
  for(const k of will){if(arbeit.size>3)break;if(roh[k]&&!bit.has(k)&&!arbeit.has(k)){arbeit.add(k);createImageBitmap(roh[k]).then(b=>{if(nr!==lauf)return b.close();arbeit.delete(k);bit.set(k,b);neu=1;
    if(bit.size>34){const weit=[...bit.keys()].sort((a,c)=>Math.abs(c-ziel)-Math.abs(a-ziel))[0];bit.get(weit).close();bit.delete(weit)}},()=>arbeit.delete(k))}}
}
let ziel=0;
function naechstes(i,a,b){let n=null,d=1e9;for(const[k,v]of bit)if(k>=a&&k<b&&Math.abs(k-i)<d){d=Math.abs(k-i);n=v}return n}
// Wo das Teil im gerenderten Bild sitzt (x, y) und wo es auf dem Bildschirm sitzen soll
function lage(b,p){
  const W=cv.width,H=cv.height,q=b.width/b.height,bw=Math.max(W,H*q),bh=bw/q,m=weich(p,.55,FERTIG);
  const mx=(a,b)=>a+(b-a)*m,px=satz==='hoch'?.5:mx(.5,.335),py=satz==='hoch'?mx(.59,.27):mx(.61,.53),zy=satz==='hoch'?mx(.59,.25):mx(.62,.53);
  return[cl(W*px-bw*px,W-bw,0),cl(H*zy-bh*py,H-bh,0),bw,bh]}
function male(p){
  const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2),W=Math.round(w*d),H=Math.round(h*d);
  if(cv.width!==W||cv.height!==H){cv.width=hell.width=W;cv.height=hell.height=H;neu=1}
  if(!neu)return;neu=0;
  const di=ruhig?0:Math.round(cl((p-AB[0])/(AB[1]-AB[0]))*(ND-1)),hi=ND+Math.round(cl((p-AUF[0])/(AUF[1]-AUF[0]))*(NH-1)),wi=cl((p-WISCH[0])/(WISCH[1]-WISCH[0]));
  const z=wi<.5?di:hi,r=z>=ziel?1:-1;ziel=z;besorge(z,r);if(wi>0&&wi<1){besorge(ND-1,-1);besorge(ND,1)}
  cx.clearRect(0,0,W,H);
  if(wi<1){const b=di===0&&start?start:naechstes(di,0,ND)||start;if(b)cx.drawImage(b,...lage(b,p))}
  if(wi>0){
    hx.globalCompositeOperation='source-over';hx.fillStyle='#f6f3ec';hx.fillRect(0,0,W,H);
    if(p>=FERTIG||ruhig){for(const[b,a]of[[vorher,1],[stand,blende]])if(b){hx.globalAlpha=a;hx.drawImage(b,...lage(b,1))}hx.globalAlpha=1}
    else{const b=naechstes(hi,ND,ND+NH);if(b)hx.drawImage(b,...lage(b,p))}
    if(wi<1){ // schräger, weicher Übergang von unten links nach oben rechts
      const l=Math.hypot(W,H),ux=.45,uy=-.893,s=(W*ux+H*-uy)*(-.35+1.35*wi),g=hx.createLinearGradient(ux*s,H+uy*s,ux*(s+l*.32),H+uy*(s+l*.32));g.addColorStop(0,'#000');g.addColorStop(.5,'#0008');g.addColorStop(1,'#0000');
      hx.globalCompositeOperation='destination-in';hx.fillStyle=g;hx.fillRect(0,0,W,H)}
    cx.drawImage(hell,0,0)}
}
function takt(t){
  if(Film.aus)return;requestAnimationFrame(takt);const dt=Math.min(.05,(t-letzte)/1000);letzte=t;const r=$('story').getBoundingClientRect();const k=$('kopf').classList;if(r.bottom<innerHeight-2)k.add('fest');if(r.bottom<-50){k.remove('gross');k.add('hellig');return}
  const soll=cl(-r.top/(r.height-innerHeight));if(pos<0)pos=soll;if(Math.abs(soll-pos)>1e-5){pos=ruhig?soll:pos+(soll-pos)*(1-Math.exp(-dt*11));if(Math.abs(soll-pos)<2e-4)pos=soll;neu=1}
  if(blende<1){blende=Math.min(1,blende+dt/.35);if(blende===1)vorher=null;neu=1}
  const m=weich(pos,.01,.13);$('marke').style.opacity=1-m;$('marke').style.transform=`translateY(${-m*14}svh)`;
  $('auf').classList.toggle('da',pos<.035);const da=pos>FERTIG-.03;for(const i of['wahl','sicht'])$(i).classList.toggle('da',da);
  k.toggle('gross',pos<.09);k.toggle('hellig',pos>.515);k.toggle('fest',(pos>.555&&pos<FERTIG-.01)||r.bottom<innerHeight-2);
  male(pos)}

let nr=0;
async function zeigeBild(){
  if(!Film.wahl)return;const[a,i,wunsch]=Film.wahl,n=++nr,s=satz,sicht=s==='hoch'?'schraeg':wunsch,ort=`film/${s}/${a}-${i}`;
  try{const b=await(sicht==='schraeg'?holeBild(ort+'.webp'):holeBild(`${ort}-${sicht}.webp`).catch(()=>holeBild(ort+'.webp')));if(n!==nr)return;vorher=stand;stand=b;blende=vorher&&!ruhig?0:1;neu=1}
  catch{if(n===nr)ohneFilm()} // lieber das einfache Produktbild als eine falsche Farbe
}
Film.zeige=(a,i,sicht='schraeg')=>{Film.wahl=[a,i,sicht];zeigeBild()};
addEventListener('resize',()=>{neu=1;ladeSatz()});
ladeSatz();requestAnimationFrame(takt);
}, ohneFilm);
