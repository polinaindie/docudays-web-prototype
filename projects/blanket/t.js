const old=page.findOne(n=>n.name==="TEST spheres"); if(old) old.remove();
const f=figma.createFrame(); page.appendChild(f); f.name="TEST spheres"; f.x=3000; f.y=-1500; f.resize(3600,700); f.fills=paint("#ffffff");
const kinds=["stripes","checker","O","dots","rings","vlines","meridians"]; let i=0;
for(const k of kinds){ const g=await sph(k,f,{cx:260+i*500,cy:350,h:480,color:"#000000"}); i++; }
return f.id;
