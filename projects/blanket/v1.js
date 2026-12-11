const f=await vyt("Blanket V1 — Tree of life",[-2150,15100],{bg:PAL.white,accent:PAL.pink,logo:[270,1370],logoW:760,build:async(f,add)=>{
  const A=PAL.pink;
  const K=PAL.black; const trunk=rect(f,615,540,70,790,K); trunk.cornerRadius=35; trunk.name="Trunk"; add(trunk,false,K);
  for(let i=0;i<5;i++){ const y=1250-i*135, len=290-i*20, wid=64-i*3, ang=52-i*4;
    add(leaf(f,630,y,len,wid,-ang,K),false,K); add(leaf(f,670,y,len,wid,ang,K),false,K); }
  add(star(f,650,150,125,55,A),false);
  add(await sphF("stripes",f,{cx:650,cy:440,h:480,color:A}),true);
  const o=await sphF("O",f,{cx:205,cy:800,h:520,rot:-20,color:A}); add(o,true); add(mirror(o,f),true);
}});
return f.id;
