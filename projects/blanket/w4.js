// W4: diagonal split, big half-rings invert across it (ref: Delaunay rug)
const f=mkFrame("Blanket W4 — Diagonal",-2150,21100,PAL.white);
const A=PAL.pink, L=PAL.white;
const tri=polyPath(f,[[0,0],[W,0],[0,H]],A,"Accent triangle");
const R=polyPath(f,[[0,0],[W,0],[0,H]],A,"Region");
const o=await sphF("O",f,{cx:560,cy:640,h:980,color:A});
const s=await sphF("stripes",f,{cx:330,cy:1130,h:560,color:A});
invertAcross(f,o,R,L,A,"O"); invertAcross(f,s,R,L,A,"Stripes"); R.remove();
await logoFull(f,{color:PAL.black,bg:L,x:450,y:1380,w:760});
return f.id;
