const f=mkFrame("Blanket I — Motto black",850,5100,PAL.black);
await motto(f,{color:PAL.white,x:100,y:110,w:1000,size:140});
await sph("O",f,{cx:500,cy:1150,h:780,color:GR});
await sph("rings",f,{cx:900,cy:1040,h:880,color:PAL.pink});
await logo2(f,{color:PAL.white,bg:PAL.black,x:560,y:1560,w:640});
return f.id;
