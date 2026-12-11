// ---- X-series: muted WoolKrafts yarn palette, refs: OC Emblème rays/blocks, Aperture line fields, concentric tones ----
const Y={cream:"#f8efd9",black:"#1d1f1d",lav:"#7e75b8",sage:"#818a73",blue:"#526e8e",mint:"#b4ddd7",mustard:"#c2a94f",terra:"#b77150"};
// rectangle len x t centred at (px,py), rotated by deg
function barC(f,px,py,len,t,deg,c,name="Bar"){
  const r=rect(f,0,0,len,t,c); r.name=name; const a=deg*Math.PI/180, co=Math.cos(a), si=Math.sin(a);
  const tx=px-(co*len/2-si*t/2), ty=py-(si*len/2+co*t/2); r.relativeTransform=[[co,-si,tx],[si,co,ty]]; return r;}
function barsH(f,x0,x1,y0,y1,period,bar,phase,c,name="Bars H"){
  const bs=[]; for(let y=y0+phase;y<y1;y+=period) bs.push(rect(f,x0,y,x1-x0,Math.min(bar,y1-y),c));
  const u=figma.union(bs,f); const v=figma.flatten([u],f); v.fills=paint(c); v.name=name; return v;}
function boolPiece(f,op,nodes,c,name){ const cl=nodes.map(n=>{const k=n.clone(); f.appendChild(k); return k;}); const b=(op==="i"?figma.intersect:figma.subtract)(cl,f); const v=figma.flatten([b],f); v.fills=paint(c); v.name=name; return v;}
const LOGO_W=520;
