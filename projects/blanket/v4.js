const f=await vyt("Blanket V4 — Christmas tree",[-2150,17100],{bg:PAL.white,accent:PAL.green,logo:[270,1390],logoW:760,build:async(f,add)=>{
  const A=PAL.green,K=PAL.black;
  const trunk=rect(f,620,1180,60,130,K); trunk.name="Trunk"; add(trunk,false,K);
  for(const [y,len] of [[330,450],[720,560],[1050,620]]){ add(leaf(f,650,y,len,60,-112,K),false,K); add(leaf(f,650,y,len,60,112,K),false,K); }
  add(await sphF("stripes",f,{cx:650,cy:290,h:400,color:A}),true);
  add(await sphF("O",f,{cx:650,cy:680,h:540,color:A}),true);
  add(await sphF("stripes",f,{cx:650,cy:1020,h:560,color:A}),true);
  add(star(f,650,95,85,38,K),false,K);
}});
return f.id;
