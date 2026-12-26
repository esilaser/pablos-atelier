// Liest STL-Dateien und misst das Teil aus. Läuft komplett im Browser, die Datei wird nicht hochgeladen.
function leseSTL(buf){
  const d=new DataView(buf),n=buf.byteLength>84?d.getUint32(80,true):0;
  if(n&&84+n*50===buf.byteLength){const p=new Float32Array(n*9);for(let i=0;i<n;i++)for(let j=0;j<9;j++)p[i*9+j]=d.getFloat32(96+i*50+j*4,true);return p}
  const t=new TextDecoder().decode(buf),p=[];for(const m of t.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g))p.push(+m[1],+m[2],+m[3]);
  if(!p.length||p.length%9||p.some(v=>!isFinite(v)))throw Error('Diese Datei ist keine lesbare STL-Datei.');
  return new Float32Array(p);
}
function vermesse(p){
  let V=0,A=0,flach=0;const lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];
  // relativ zum ersten Punkt rechnen, das hält die Rundungsfehler klein
  const o=[p[0],p[1],p[2]];
  for(let i=0;i<p.length;i+=9){
    const q=[];for(let j=0;j<9;j++){const v=p[i+j],k=j%3;if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;q.push(v-o[k])}
    const[a,b,c,e,f,g,x,y,z]=q;
    V+=(a*(f*z-g*y)-b*(e*z-g*x)+c*(e*y-f*x))/6;
    const ux=e-a,uy=f-b,uz=g-c,vx=x-a,vy=y-b,vz=z-c;const nz=ux*vy-uy*vx,F=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,nz)/2;A+=F;if(Math.abs(nz)/2>.7*F)flach+=F;
  }
  return{V:Math.abs(V),A,flach,mass:hi.map((h,i)=>h-lo[i])};
}
// Formel an 24 echten Bambu-Studio-Ergebnissen (A1, 0,20 mm Standard) ausgerichtet
if(typeof module!=='undefined')module.exports={leseSTL,vermesse};
