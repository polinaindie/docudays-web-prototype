// X6: concentric tone steps rising from the bottom (ref blue concentric), core = our stripes sphere
const f=mkFrame("Blanket X6 — Concentric",850,25100,Y.cream);
const cx=650, cy=1450, cols=[Y.terra,Y.cream,Y.terra,Y.cream,Y.terra];
[640,540,440,340,240].forEach((r,i)=>{ const e=ell(f,cx-r,cy-r,2*r,2*r,cols[i]); e.name="Step "+(i+1); });
await sphF("stripes",f,{cx,cy,h:440,color:Y.black});
await logoFull(f,{color:Y.black,bg:Y.cream,x:90,y:90,w:LOGO_W});
return f.id;
