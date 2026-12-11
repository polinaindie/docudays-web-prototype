// ---- W-series helpers (refs: split inversion, broken arcs, sunburst, op-art bars) ----
// rectangle of length len x thickness t, starting at pivot (cx,cy) (+ offset r0 along the ray), pointing at angle deg (0 = right, 90 = down)
function ray(f,cx,cy,r0,r1,t,angDeg,c,name="Ray"){
  const r=rect(f,0,0,r1-r0,t,c); r.name=name; const a=angDeg*Math.PI/180, co=Math.cos(a), si=Math.sin(a);
  // local point (0,t/2) -> pivot + r0 along ray
  const px=cx+r0*co, py=cy+r0*si; const tx=px-(co*0 - si*(t/2)), ty=py-(si*0 + co*(t/2));
  r.relativeTransform=[[co,-si,tx],[si,co,ty]]; return r;}
function polyPath(f,pts,c,name){ const d=pts.map((p,i)=>(i?"L":"M")+" "+p[0]+" "+p[1]).join(" ")+" Z"; return vec(f,d,c,name);}
// colour-inversion across a region: part of S inside R -> cIn, part outside R -> cOut
function invertAcross(f,S,R,cIn,cOut,name){
  const a=S.clone(), b=R.clone(); f.appendChild(a); f.appendChild(b);
  const i1=figma.intersect([a,b],f); const vi=figma.flatten([i1],f); vi.fills=paint(cIn); vi.name=name+" in";
  const a2=S.clone(), b2=R.clone(); f.appendChild(a2); f.appendChild(b2);
  const s2=figma.subtract([a2,b2],f); const vo=figma.flatten([s2],f); vo.fills=paint(cOut); vo.name=name+" out";
  S.remove(); return [vi,vo];}
// our ellipse outline (mask of the vlines sphere in Styleguide)
async function ourEllipse(f,{cx,cy,h,c}){
  const src=await figma.getNodeByIdAsync("2:9"); const m=src.children[0].children[0].children[0].clone(); f.appendChild(m);
  m.fills=paint(c); m.strokes=[]; m.rescale(h/m.height); place(m,f,cx-m.width/2,cy-m.height/2); m.name="Our ellipse"; return m;}
function barsUnion(f,x0,x1,y0,y1,period,bar,phase,c,name="Bars"){
  const bs=[]; for(let x=x0+phase;x<x1;x+=period) bs.push(rect(f,x,y0,Math.min(bar,x1-x),y1-y0,c));
  const u=figma.union(bs,f); const v=figma.flatten([u],f); v.fills=paint(c); v.name=name; return v;}
