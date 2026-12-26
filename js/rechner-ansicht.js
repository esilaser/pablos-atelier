/* Preisrechner für Druckdateien: Datei lesen, drehen, Preis zeigen. */
starte('Preisrechner', () => {
// Studio-Licht aus Leuchtflächen
function studio(re){const T=THREE,s=new T.Scene();s.background=new T.Color(.16,.16,.17);
  for(const[x,y,z,w,h,i]of[[-9,7,7,7,9,5],[10,3,3,3,11,4],[0,12,-1,12,6,3],[-6,3,-10,10,4,2.5]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  return new T.PMREMGenerator(re).fromScene(s,.03).texture}
let letztePos=null,teil=null,rf=F('schwarz'),V3=null;
const fmt=(n,s=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:s});
$('rFil').innerHTML=SHOP.druck.filamente.map((f,i)=>`<label><input type="radio" name="fil" id="fil-${f.id}" value="${f.id}" ${i?'':'checked'}>${f.name}</label>`).join('');
$('rFuell').innerHTML=Object.entries(SHOP.druck.staerken).map(([k,s])=>`<option value="${k}" ${k==='alltag'?'selected':''}>${s.name}</option>`).join('');
$('rPunkte').innerHTML=SHOP.farben.filter(f=>f.lieferbar).map(f=>`<button type="button" class="punkt" data-rf="${f.id}" style="--c:${f.hex}" aria-label="${f.name}" title="${f.name}"><i></i></button>`).join('');
const filament=()=>SHOP.druck.filamente.find(f=>f.id===document.querySelector('[name=fil]:checked').value);
let lauf=0,uhr=0;
const wahl=()=>({f:filament(),n:cl(Math.round(+$('rStk').value)||1,1,50),k:$('rFuell').value,st:SHOP.druck.staerken[$('rFuell').value]});
const zeige=(fix,je,preis)=>{$('rF').textContent=fix;$('rJ').textContent=je;$('rP').textContent=preis};
function rechne(){
  const{f,st}=wahl();
  $('rInfo').textContent=f.info;$('rFarbe').textContent=rf.name;$('rStark').textContent=st.info;
  $('rPunkte').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rf===rf.id));
  $('rMass').textContent=teil.mass.map(v=>fmt(v,1)).join(' × ')+' mm';
  if(V3){V3.m.color.set(rf.hex);V3.neu=1}
  const nr=++lauf;clearTimeout(uhr);if(!nah)return;uhr=setTimeout(()=>holePreis(nr),vorschauModus?0:250);
}
// Der Preis kommt vom Server, damit die Kalkulation geheim bleibt. Verschickt werden nur Maße und Volumen.
let nah=false;
async function holePreis(nr){
  const{f,n,k}=wahl();
  try{const e=await api('druckpreis',{m:{V:teil.V,A:teil.A,flach:teil.flach,mass:[...teil.mass]},filament:f.id,staerke:k,menge:n});if(nr!==lauf)return;
    if(e.passt)zeige(euro(e.fix),euro(e.je),euro(e.preis));else zeige('–','–','auf Anfrage');
    melde($('rFehl'),e.passt?'':'Das Teil ist größer als der Druckraum von '+SHOP.druck.bauraum.join(' × ')+' mm. Frag es an, vielleicht lässt es sich teilen.')}
  catch(x){if(nr!==lauf)return;zeige('–','–','auf Anfrage');melde($('rFehl'),x.message)}
}
function ladeTeil(pos,name){
  const m=vermesse(pos);if(!(m.V>1)||m.mass.some(v=>!(v>0)))throw Error('In der Datei steckt kein geschlossener Körper. Schick sie als Anfrage, dann wird sie geprüft.');
  teil=m;letztePos=pos;$('rName').textContent=name;$('rFehl').hidden=true;
  if(V3){const T=THREE,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.computeVertexNormals();g.center();g.computeBoundingSphere();
    if(V3.o){V3.g.remove(V3.o);V3.o.geometry.dispose()}V3.o=new T.Mesh(g,V3.m);V3.o.scale.setScalar(1/g.boundingSphere.radius);V3.o.rotation.x=-Math.PI/2;V3.g.add(V3.o)}
  rechne();
}
function vorschau(){
  const T=THREE,c=$('rc'),re=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true});re.outputEncoding=T.sRGBEncoding;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,50),g=new T.Group();sc.environment=studio(re);const l=new T.DirectionalLight(0xffffff,.6);l.position.set(-4,8,6);sc.add(l,g);g.rotation.set(.5,-.7,0);
  V3={m:new T.MeshPhysicalMaterial({roughness:.55,side:2,specularIntensity:.5}),g,o:null,neu:1};
  const mass=()=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;re.setPixelRatio(Math.min(devicePixelRatio,2));re.setSize(w,h,false);cam.aspect=w/h;cam.position.z=5*Math.max(1,h/w);cam.updateProjectionMatrix();V3.neu=1};
  const beob=new ResizeObserver(mass);beob.observe(c);mass();
  let z=null;c.onpointerdown=e=>{z=[e.clientX,e.clientY,g.rotation.y,g.rotation.x];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(z){g.rotation.y=z[2]+(e.clientX-z[0])*.009;g.rotation.x=cl(z[3]+(e.clientY-z[1])*.006,-1.4,1.4);V3.neu=1}};c.onpointerup=c.onpointercancel=()=>z=null;
  (function f(){requestAnimationFrame(f);if(V3.neu){V3.neu=0;re.render(sc,cam)}})();
}
// Winkel als Dreiecke, kommt ohne 3D-Bibliothek aus
function beispielteil(){
  const u=[[0,0],[60,0],[60,6],[22,6]];for(let k=1;k<24;k++){const t=k/24;u.push([(1-t)**2*22+2*(1-t)*t*6+t*t*6,(1-t)**2*6+2*(1-t)*t*6+t*t*22])}u.push([6,22],[6,45],[0,45]);
  const p=[],n=u.length;for(let k=0;k<n;k++){const[a,b]=u[k],[c,d]=u[(k+1)%n];p.push(a,b,0,c,d,0,c,d,30,a,b,0,c,d,30,a,b,30);if(k&&k<n-1){const[e,f]=u[k];p.push(0,0,30,e,f,30,c,d,30,0,0,0,c,d,0,e,f,0)}}
  return new Float32Array(p)}
async function nimm(d){
  if(!d)return;
  try{if(!/\.stl$/i.test(d.name))throw Error('Automatisch berechnet werden nur STL-Dateien. STEP und 3MF bitte über die Anfrage nennen.');
    if(d.size>8e7)throw Error('Die Datei ist größer als 80 MB. Bitte über die Anfrage melden.');
    ladeTeil(leseSTL(await d.arrayBuffer()),d.name)}
  catch(x){$('rFehl').textContent=x.message;$('rFehl').hidden=false}
}
$('rDatei').onchange=e=>{nimm(e.target.files[0]);e.target.value=''};
const ab=$('ablage');ab.ondragover=e=>{e.preventDefault();ab.classList.add('drauf')};ab.ondragleave=()=>ab.classList.remove('drauf');ab.ondrop=e=>{e.preventDefault();ab.classList.remove('drauf');nimm(e.dataTransfer.files[0])};
$('rFil').onchange=$('rFuell').onchange=$('rStk').oninput=rechne;
$('rPunkte').onclick=e=>{const b=e.target.closest('[data-rf]');if(b){rf=F(b.dataset.rf);rechne()}};
$('rAnfr').onclick=()=>{const{f,n,st}=wahl();$('art3').checked=true;$('f-farbe').value=rf.name;
  $('f-text').value=`Druck von ${$('rName').textContent}\n${$('rMass').textContent}, ${n} Stück\n${f.name} in ${rf.name}, ${st.name}\nRichtpreis: ${$('rP').textContent}`;
  $('anfrage').scrollIntoView({behavior:ruhig?'auto':'smooth'})};
// Die 3D-Vorschau kommt erst dran, wenn der Rechner in die Nähe rückt. Ohne sie rechnet der Shop trotzdem.
function los(){
  if(window.THREE)THREE.ColorManagement.legacyMode=false; // Hexwerte als sRGB lesen, sonst wird Rot zu Rosa
  ladeTeil(beispielteil(),'Beispielteil: Winkel');
  const seh=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;seh.disconnect();nah=true;rechne();if(window.THREE)try{vorschau();ladeTeil(letztePos,$('rName').textContent)}catch(x){V3=null;console.error('3D-Vorschau ausgefallen:',x)}},{rootMargin:'600px'});seh.observe($('rechner'))}
addEventListener('DOMContentLoaded',()=>starte('Preisrechner',los));
}, () => { $('rechner').hidden = true; });
