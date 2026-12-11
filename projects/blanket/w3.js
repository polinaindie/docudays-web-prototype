// W3: broken arcs (ref: black rug with segmented rings): rings cut by radial gaps, white on purple, overlaps black
const f=mkFrame("Blanket W3 — Broken arcs",850,19100,PAL.purple);
const items=[]; const spec=[{cx:360,cy:470,h:900,cuts:[20,100,215,300]},{cx:980,cy:880,h:900,cuts:[60,150,250,330]}];
for(const s of spec){
  const S=await sphF("rings",f,{cx:s.cx,cy:s.cy,h:s.h,color:PAL.white});
  const gaps=s.cuts.map(a=>ray(f,s.cx,s.cy,0,700,54,a,PAL.white,"Gap"));
  const sub=figma.subtract([S,...gaps],f); const v=figma.flatten([sub],f); v.fills=paint(PAL.white); v.name="Broken rings"; items.push({node:v,color:PAL.white});
}
overlaps(f,items,PAL.black,PAL.white);
await logoFull(f,{color:PAL.black,bg:PAL.purple,x:270,y:1370,w:760});
return f.id;
