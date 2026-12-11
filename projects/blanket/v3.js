const f=await vyt("Blanket V3 — Rushnyk",[850,15100],{bg:PAL.yellow,accent:PAL.pink,logo:[270,1390],logoW:760,build:async(f,add)=>{
  const A=PAL.pink,K=PAL.black;
  for(let i=0;i<7;i++){ const y=1260-i*175;
    add(leaf(f,110,y,175,44,-35,K),false,K); add(leaf(f,110,y,175,44,35,K),false,K);
    add(leaf(f,1190,y,175,44,-35,K),false,K); add(leaf(f,1190,y,175,44,35,K),false,K);
    if(i%2===1){ add(star(f,110,y-70,58,26,A),false); add(star(f,1190,y-70,58,26,A),false);} }
  add(await sphF("stripes",f,{cx:650,cy:360,h:600,color:A}),true);
  add(star(f,650,710,110,48,K),false,K);
  add(await sphF("O",f,{cx:650,cy:1020,h:560,color:A}),true);
}});
return f.id;
