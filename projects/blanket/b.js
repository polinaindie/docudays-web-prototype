const f=mkFrame("Blanket B — Rings",-650,1100,PAL.white);
await sph("vlines",f,{cx:420,cy:540,h:900,color:PAL.orange});
await sph("rings",f,{cx:800,cy:870,h:900,color:PAL.cyan});
await logo(f,{color:PAL.black,bg:PAL.white,pb:true});
return f.id;
