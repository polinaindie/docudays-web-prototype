const old=page.findOne(n=>n.name==="TEST2"); if(old) old.remove();
const f=mkFrame("TEST2",3000,-1500,PAL.white); f.resize(1300,900);
const a=await sphF("stripes",f,{cx:450,cy:420,h:700,rot:-35,color:PAL.cyan});
const b=await sphF("checker",f,{cx:850,cy:450,h:700,rot:20,color:PAL.cyan});
const c=await sphF("O",f,{cx:300,cy:600,h:500,rot:-35,color:PAL.black});
const d=await sphF("rings",f,{cx:1050,cy:250,h:500,rot:30,color:PAL.cyan});
const ov=overlaps(f,[{node:a,color:PAL.cyan},{node:b,color:PAL.cyan},{node:c,color:PAL.black},{node:d,color:PAL.cyan}],PAL.black,PAL.cyan);
return {id:f.id,ov:ov.length};
