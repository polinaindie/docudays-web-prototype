const f=mkFrame("Blanket H — Motto cyan",-650,5100,PAL.cyan);
await sph("stripes",f,{cx:650,cy:600,h:860,color:PAL.orange});
await motto(f,{color:PAL.white,x:100,y:1070,w:1100,size:150});
await logo2(f,{color:GR,bg:PAL.cyan,x:700,y:70,w:520});
return f.id;
