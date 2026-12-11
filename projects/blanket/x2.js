// X2: scattered rotated blocks on a ring (ref OC Emblème mblm3), hub = our rings sphere
const f=mkFrame("Blanket X2 — Blocks",-650,23100,Y.sage);
const cx=650, cy=1420;
await sphF("rings",f,{cx,cy,h:900,color:Y.cream});
const jit=[0,18,-14,22,-8,16,-20,10,-12,20,-6,14,-16];
for(let k=0;k<13;k++){ const ang=185+k*13.3; const R=620+jit[k]; const a=ang*Math.PI/180;
  const w=90+((k*37)%40), hh=150+((k*53)%50); barC(f,cx+R*Math.cos(a),cy+R*Math.sin(a),hh,w,ang+((k*29)%50)-25,Y.black,"Block"); }
await logoFull(f,{color:Y.black,bg:Y.sage,x:90,y:90,w:LOGO_W});
return f.id;
