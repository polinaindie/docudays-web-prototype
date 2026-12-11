const f=mkFrame("Blanket F — Centre band",850,3100,PAL.pink);
await sph("stripes",f,{cx:650,cy:40,h:1080,color:PAL.white});
await sph("rings",f,{cx:650,cy:1640,h:1250,color:PAL.cyan});
await logo2(f,{color:PAL.black,bg:PAL.pink,x:100,y:790,w:1100});
return f.id;
