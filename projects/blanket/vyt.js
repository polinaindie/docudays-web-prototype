// vytynanka toolkit: paper-cut shapes (leaf, 8-point star), mirror symmetry, layered overlaps
function vec(p,d,c,name){const v=figma.createVector(); p.appendChild(v); v.vectorPaths=[{windingRule:"NONZERO",data:d}]; v.fills=paint(c); v.strokes=[]; v.name=name; return v;}
function leaf(f,x,y,len,wid,ang,c,name="Leaf"){ // base at (x,y), tip at angle ang (deg, 0 = up, + = right)
  const w=wid*1.15; const d=`M 0 0 C ${w} ${len*0.28} ${w} ${len*0.72} 0 ${len} C ${-w} ${len*0.72} ${-w} ${len*0.28} 0 0 Z`;
  const v=vec(f,d,c,name); const a=ang*Math.PI/180, dx=Math.sin(a), dy=-Math.cos(a);
  v.relativeTransform=[[dy,dx,x],[-dx,dy,y]]; return v;}
function star(f,cx,cy,R,r,c,pts=8,name="Star"){
  let d=""; for(let i=0;i<pts*2;i++){const a=i*Math.PI/pts-Math.PI/2, rr=i%2?r:R; d+=(i?"L":"M")+" "+(cx+rr*Math.cos(a))+" "+(cy+rr*Math.sin(a))+" ";} d+="Z";
  const v=vec(f,d,c,name); return v;}
function mirror(node,f,axis=650){const c=node.clone(); f.appendChild(c); const t=node.relativeTransform; c.relativeTransform=[[-t[0][0],-t[0][1],2*axis-t[0][2]],[t[1][0],t[1][1],t[1][2]]]; return c;}
async function vyt(name,pos,{bg,accent,logo,logoW=760,logoColor=PAL.black,build}){
  const f=mkFrame(name,pos[0],pos[1],bg); const items=[];
  const add=(node,isSphere,color)=>{items.push({node,color:color||accent,sph:!!isSphere}); return node;};
  await build(f,add);
  // overlaps only where a sphere is involved (layered paper-cut look)
  const sel=items; const out=[];
  for(let i=0;i<sel.length;i++)for(let j=i+1;j<sel.length;j++){ if(!(sel[i].sph||sel[j].sph)) continue;
    const a=sel[i].node,b=sel[j].node,ba=a.absoluteBoundingBox,bb=b.absoluteBoundingBox;
    if(ba.x>bb.x+bb.width||bb.x>ba.x+ba.width||ba.y>bb.y+bb.height||bb.y>ba.y+ba.height) continue;
    try{const ca=a.clone(),cb=b.clone(); f.appendChild(ca); f.appendChild(cb); const bo=figma.intersect([ca,cb],f); if(!bo||bo.width<2||bo.height<2){if(bo)bo.remove();continue;} const ca_=sel[i].color,cb_=sel[j].color; const oc=(ca_===cb_)?(ca_===accent?PAL.black:accent):accent; const v=figma.flatten([bo],f); v.name="Overlap"; v.fills=paint(oc);}catch(e){}
  }
  await logoFull(f,{color:logoColor,bg,x:logo[0],y:logo[1],w:logoW});
  return f;}
