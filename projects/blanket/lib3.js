// flattened, rotatable brand spheres + overlap logic (Frame 28972 principle)
async function sphF(kind,f,{cx,cy,h,rot=0,color,name}){
  const src=await figma.getNodeByIdAsync("2:9"); const [a,b]=SPH[kind];
  const cl=src.children.slice(a,b).map(n=>{const c=n.clone(); f.appendChild(c); return c;});
  const parts=[];
  for(const n of cl){
    if(n.type==="GROUP"&&n.children.length===2&&n.children[0].isMask){
      const mask=n.children[0].children[0], content=n.children[1];
      if(kind==="vlines"){
        let ls=content.children.filter(c=>c.type==="VECTOR");
        ls.sort((p,q)=>(p.absoluteBoundingBox.x+p.absoluteBoundingBox.width/2)-(q.absoluteBoundingBox.x+q.absoluteBoundingBox.width/2));
        ls.forEach((v,i)=>{ if(i%2) v.remove(); }); ls=ls.filter((v,i)=>!(i%2));
        const xs=ls.map(v=>v.absoluteBoundingBox.x+v.absoluteBoundingBox.width/2); const sp=(Math.max(...xs)-Math.min(...xs))/(ls.length-1);
        for(const v of ls){ v.strokes=paint(color); v.strokeWeight=sp*0.5; v.strokeAlign="CENTER"; const o=v.outlineStroke(); v.strokes=[]; if(o){content.appendChild(o);} }
      }
      if(kind==="checker"){ // clip by ellipse test on cell centres (keeps grid-aligned squares, no boolean on touching corners)
        const mb=mask.absoluteBoundingBox, ecx=mb.x+mb.width/2, ecy=mb.y+mb.height/2, rx=mb.width/2, ry=mb.height/2;
        for(const v of content.children.slice()){ const b=v.absoluteBoundingBox; const px=(b.x+b.width/2-ecx)/rx, py=(b.y+b.height/2-ecy)/ry; if(px*px+py*py>1) v.remove(); }
        f.appendChild(content); parts.push(content); try{n.remove();}catch(e){}
      } else { const bo=figma.intersect([content,mask],f); parts.push(bo); try{n.remove();}catch(e){} }
    } else parts.push(n);
  }
  const g=figma.group(parts,f);
  const vec=figma.flatten([g],f); vec.fills=paint(color); vec.strokes=[]; vec.name=name||("Sphere "+kind);
  vec.rescale(h/vec.height);
  if(rot) vec.rotation=rot;
  place(vec,f,cx-vec.width/2,cy-vec.height/2);
  return vec;}
// intersections: same colour -> black, black vs accent -> accent
function overlaps(f,items,K,A){ // items: [{node,color}]
  const out=[];
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
    const a=items[i],b=items[j]; const ba=a.node.absoluteBoundingBox, bb=b.node.absoluteBoundingBox;
    if(ba.x>bb.x+bb.width||bb.x>ba.x+ba.width||ba.y>bb.y+bb.height||bb.y>ba.y+ba.height) continue;
    try{ const ca=a.node.clone(), cb=b.node.clone(); f.appendChild(ca); f.appendChild(cb);
      const bo=figma.intersect([ca,cb],f); if(!bo||bo.width<2||bo.height<2){ if(bo)bo.remove(); continue; }
      const v=figma.flatten([bo],f); v.name="Overlap "+i+"-"+j; v.fills=paint(a.color===b.color?K:A); out.push(v);
    }catch(e){ }
  }
  return out;}

// full logo: Pro Bono Program + OPENTECH + Founded by SoftServe, single colour
async function logoFull(f,{color,bg,x,y,w=900,name="Logo full"}){
  const src=await figma.getNodeByIdAsync("5857:4"); const K=src.children;
  const wm=K[1].clone(); f.appendChild(wm); wm.children[0].remove();
  for(const v of wm.findAll(n=>n.type==="VECTOR")) v.fills=paint(v.fills[0].color.r>0.5?bg:color);
  const t=K[2].clone(); f.appendChild(t); const pb=figma.flatten([t],f); pb.fills=paint(color);
  const s1=K[0].clone(), s2=K[3].clone(); f.appendChild(s1); f.appendChild(s2);
  for(const g of [s1,s2]) for(const v of g.findAll(n=>n.type==="VECTOR")) v.fills=paint(color);
  const g=figma.group([wm,pb,s1,s2],f); g.rescale(w/g.width); g.name=name; place(g,f,x,y); return g;}

async function blanket(name,pos,{bg,accent,K=PAL.black,spheres,logo,logoColor,logoW=900}){
  const f=mkFrame(name,pos[0],pos[1],bg); const items=[];
  for(const s of spheres){ const col=s.color||accent; const node=await sphF(s.kind,f,{cx:s.cx,cy:s.cy,h:s.h,rot:s.rot||0,color:col}); items.push({node,color:col}); }
  overlaps(f,items,K,accent===bg?K:accent);
  await logoFull(f,{color:logoColor||K,bg,x:logo[0],y:logo[1],w:logoW});
  return f;}
