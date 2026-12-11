const f=mkFrame("Blanket A — Spheres",-2150,1100,PAL.black);
await sph("stripes",f,{cx:470,cy:540,h:1000,color:PAL.pink});
await sph("checker",f,{cx:910,cy:900,h:1000,color:PAL.yellow,back:PAL.black});
await logo(f,{color:PAL.white,bg:PAL.black,pb:false});
return f.id;
