const f=mkFrame("Blanket L — Forms white",850,7100,PAL.white);
await sph("stripes",f,{cx:640,cy:500,h:960,color:PAL.black});
await sph("rings",f,{cx:1000,cy:1250,h:1100,color:PAL.green});
await sph("vlines",f,{cx:330,cy:1300,h:700,color:PAL.cyan});
return f.id;
