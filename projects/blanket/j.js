const f=mkFrame("Blanket J — Forms orange",-2150,7100,PAL.orange);
await sph("O",f,{cx:470,cy:560,h:900,color:PAL.black});
await sph("stripes",f,{cx:330,cy:1250,h:700,color:PAL.yellow});
await sph("checker",f,{cx:940,cy:1100,h:1000,color:PAL.white,back:PAL.orange});
return f.id;
