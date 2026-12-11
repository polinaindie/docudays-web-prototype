const f=mkFrame("Blanket E — Side logo",-650,3100,PAL.yellow);
await sph("stripes",f,{cx:770,cy:480,h:760,color:PAL.black});
await sph("vlines",f,{cx:810,cy:1250,h:700,color:PAL.orange});
await sph("stripes",f,{cx:1100,cy:1000,h:340,color:PAL.pink});
await logo2(f,{color:PAL.black,bg:PAL.yellow,x:90,y:300,w:1100,rot:90});
return f.id;
