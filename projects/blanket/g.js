const f=mkFrame("Blanket G — Motto green",-2150,5100,PAL.green);
await motto(f,{color:PAL.black,x:100,y:110,w:1100,size:150});
await sph("checker",f,{cx:960,cy:1250,h:1000,color:PAL.purple,back:PAL.green});
await sph("vlines",f,{cx:330,cy:1170,h:640,color:PAL.white});
await logo2(f,{color:PAL.black,bg:PAL.green,x:100,y:1570,w:460});
return f.id;
