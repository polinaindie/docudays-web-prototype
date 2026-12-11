const f=mkFrame("Blanket K — Forms pink",-650,7100,PAL.lpink);
await sph("rings",f,{cx:560,cy:640,h:900,color:PAL.purple});
await sph("checker",f,{cx:1010,cy:1150,h:1000,color:GR,back:PAL.lpink});
await sph("vlines",f,{cx:270,cy:1330,h:700,color:PAL.white});
return f.id;
