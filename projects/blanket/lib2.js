// real brand spheres cloned from Styleguide & Inspiration (frame 2:9)
const SPH={stripes:[1,14],rings:[14,21],checker:[21,22],O:[22,48],vlines:[0,1],dots:[67,68],meridians:[48,67]};
async function sph(kind,f,{cx,cy,h,color,minDot=4,stroke=14,back,thick=0}){
  const src=await figma.getNodeByIdAsync("2:9"); const [a,b]=SPH[kind];
  const cl=src.children.slice(a,b).map(n=>n.clone());
  cl.forEach(n=>f.appendChild(n));
  const g=figma.group(cl,f); g.name="Sphere "+kind;
  const vs=g.findAll(n=>n.type==="VECTOR");
  if(kind==="dots"){ for(const v of vs){ if(Math.min(v.width,v.height)<minDot) v.remove(); } }
  for(const v of g.findAll(n=>n.type==="VECTOR")){
    if(v.fills&&v.fills.length) v.fills=paint(color);
    if(v.strokes&&v.strokes.length) v.strokes=paint(color);
  }
  let lines=kind==="vlines"?g.findAll(n=>n.type==="VECTOR"&&n.width<50):[];
  if(kind==="vlines"){ lines.sort((p,q)=>(p.absoluteBoundingBox.x+p.width/2)-(q.absoluteBoundingBox.x+q.width/2));
    lines.forEach((v,i)=>{ if(i%2) v.remove(); }); lines=lines.filter((v,i)=>!(i%2)); }
  const k=h/g.height; g.rescale(k);
  if(kind==="vlines"){ const xs=lines.map(v=>v.absoluteBoundingBox.x+v.absoluteBoundingBox.width/2); const sp=(Math.max(...xs)-Math.min(...xs))/(lines.length-1);
    for(const v of lines){v.strokes=paint(color);v.strokeWeight=Math.round(sp*0.5);v.strokeAlign="CENTER";} }
  if(kind==="meridians"){ // thicken hairlines, then outline them
    const outs=[]; for(const v of g.findAll(n=>n.type==="VECTOR")){ v.strokeWeight=stroke; }
  }
  place(g,f,cx-g.width/2,cy-g.height/2);
  if(back){ const e=ell(f,cx-g.width/2,cy-g.height/2,g.width,g.height,back); e.name="Backing"; f.insertChild(f.children.indexOf(g),e);} 
  return g;}
