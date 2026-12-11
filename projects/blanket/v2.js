const f=await vyt("Blanket V2 — Star rosette",[-650,15100],{bg:PAL.cyan,accent:PAL.white,logo:[270,1370],logoW:760,build:async(f,add)=>{
  const A=PAL.white, cx=650, cy=780;
  for(let k=0;k<8;k++){ add(leaf(f,cx,cy,570,100,22.5+k*45,A)); }
  add(await sphF("rings",f,{cx,cy,h:820,color:A}),true);
  add(star(f,cx,cy,480,235,A),false);
  const s=await sphF("stripes",f,{cx:140,cy:160,h:420,color:A}); add(s,true); add(mirror(s,f),true);
}});
return f.id;
