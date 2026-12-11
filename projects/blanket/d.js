const f=mkFrame("Blanket D — Rings gray",-2150,3100,GR);
await sph("rings",f,{cx:650,cy:900,h:950,color:PAL.cyan});
await sph("stripes",f,{cx:1010,cy:450,h:400,color:PAL.green});
await logo2(f,{color:PAL.white,bg:GR,x:90,y:90,w:760});
return f.id;
