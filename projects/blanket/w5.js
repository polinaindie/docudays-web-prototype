// W5: sunburst of bars with a ring gap (refs: radial bar posters), black stripes sphere in the centre
const f=mkFrame("Blanket W5 — Sunburst",850,21100,PAL.yellow);
const cx=650, cy=690, A=PAL.purple;
const n=28; for(let k=0;k<n;k++){ const a=k*360/n; ray(f,cx,cy,235,405,46,a,A,"Inner ray"); }
for(let k=0;k<n;k++){ const a=(k+0.5)*360/n; ray(f,cx,cy,475,640,46,a,A,"Outer ray"); }
await sphF("stripes",f,{cx,cy,h:520,color:PAL.black});
await logoFull(f,{color:PAL.black,bg:PAL.yellow,x:270,y:1390,w:760});
return f.id;
