// W1: horizontal split, colours invert where circles cross the line (refs: Volumes/Pebbles, op-art circle swap)
const f=mkFrame("Blanket W1 — Split inversion",-2150,19100,PAL.white);
const Y=860, A=PAL.cyan, L=PAL.white;
const top=rect(f,0,0,W,Y,A); top.name="Accent half";
const R=rect(f,0,0,W,Y,A); R.name="Region"; // helper, removed below
const o=await sphF("O",f,{cx:330,cy:Y,h:820,color:A});
const c=await sphF("checker",f,{cx:1040,cy:Y+40,h:900,color:A});
invertAcross(f,o,R,L,A,"O"); invertAcross(f,c,R,L,A,"Checker"); R.remove();
await logoFull(f,{color:PAL.black,bg:L,x:270,y:1370,w:760});
return f.id;
