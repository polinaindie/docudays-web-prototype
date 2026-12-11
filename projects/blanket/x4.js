// X4: vertical line field, phase flips inside our ellipse (ref Aperture), black panel below holds the logo
const f=mkFrame("Blanket X4 — Aperture arc",-2150,25100,Y.black);
const PH=1290, P=100, B=50;
rect(f,0,0,W,PH,Y.mint).name="Mint panel";
const bA=barsUnion(f,0,W,0,PH,P,B,25,Y.cream,"Bars A");
const bB=barsUnion(f,0,W,0,PH,P,B,75,Y.cream,"Bars B");
const E1=await ourEllipse(f,{cx:650,cy:PH,h:1500,c:Y.cream});
const E2=await ourEllipse(f,{cx:650,cy:PH,h:760,c:Y.cream});
boolPiece(f,"s",[bA,E1],Y.cream,"Outer bars");
{ const m=boolPiece(f,"i",[bB,E1],Y.cream,"mid0"); boolPiece(f,"s",[m,E2],Y.cream,"Middle bars"); m.remove(); }
boolPiece(f,"i",[bA,E2],Y.cream,"Inner bars");
[bA,bB,E1,E2].forEach(n=>n.remove());
await logoFull(f,{color:Y.cream,bg:Y.black,x:90,y:1380,w:LOGO_W});
return f.id;
