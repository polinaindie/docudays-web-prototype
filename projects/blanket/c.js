const f=mkFrame("Blanket C — Ring",850,1100,PAL.purple);
await sph("checker",f,{cx:1000,cy:560,h:1000,color:PAL.lpink,back:PAL.purple});
await sph("O",f,{cx:540,cy:900,h:1000,color:PAL.white});
await logo(f,{color:PAL.black,bg:PAL.purple,pb:false});
return f.id;
