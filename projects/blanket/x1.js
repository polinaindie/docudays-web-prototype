// X1: progressive rays from a hub at the lower left (ref OC Emblème mblm4/mblm9), hub = our O sphere
const f=mkFrame("Blanket X1 — Rays",-2150,23100,Y.lav);
const cx=210, cy=1230, n=13;
for(let k=0;k<n;k++){ const a=-172+k*14.5; const r0=370, r1=760+420*Math.sin(Math.PI*k/(n-1)), t=34+k*4.5; ray(f,cx,cy,r0,r1,t,a,Y.black,"Ray"); }
await sphF("O",f,{cx,cy,h:640,color:Y.cream});
await logoFull(f,{color:Y.black,bg:Y.lav,x:700,y:1470,w:LOGO_W});
return f.id;
