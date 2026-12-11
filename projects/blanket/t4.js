const old=page.findOne(n=>n.name==="TEST2"); if(old) old.remove();
const f=mkFrame("TEST2",3000,-1500,PAL.white); f.resize(1300,900);
const src=await figma.getNodeByIdAsync("2:9"); const clip=src.children[21];
const content=clip.children[1];
const info={n:content.children.length, first:content.children.slice(0,3).map(v=>({w:v.width,h:v.height,x:v.x,y:v.y,fills:v.fills.length,rot:v.rotation,vn:v.vectorPaths.length, path:v.vectorPaths[0].data.slice(0,80), rule:v.vectorPaths[0].windingRule}))};
const c1=content.clone(); f.appendChild(c1); c1.rescale(3.5); c1.x=50; c1.y=50; 
const c2=content.clone(); f.appendChild(c2); c2.rescale(3.5); c2.x=700;c2.y=50; const fl=figma.flatten([c2],f); fl.fills=paint(PAL.cyan);
c1.findAll(n=>n.type==="VECTOR").forEach(v=>v.fills=paint(PAL.black));
return info;
