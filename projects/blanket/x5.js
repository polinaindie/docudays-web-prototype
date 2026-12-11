// X5: horizontal line strip with arcs (ref Aperture), cream field on the left
const f=mkFrame("Blanket X5 — Aperture strip",-650,25100,Y.cream);
const X0=760, P=90, B=45;
rect(f,X0,0,W-X0,H,Y.black).name="Black strip";
const bA=barsH(f,X0,W,0,H,P,B,22,Y.mustard,"Bars A");
const bB=barsH(f,X0,W,0,H,P,B,22+P/2,Y.mustard,"Bars B");
const E1=await ourEllipse(f,{cx:1180,cy:760,h:1250,c:Y.mustard});
const E2=await ourEllipse(f,{cx:1180,cy:760,h:640,c:Y.mustard});
boolPiece(f,"s",[bA,E1],Y.mustard,"Outer bars");
{ const m=boolPiece(f,"i",[bB,E1],Y.mustard,"mid0"); boolPiece(f,"s",[m,E2],Y.mustard,"Middle bars"); m.remove(); }
boolPiece(f,"i",[bA,E2],Y.mustard,"Inner bars");
[bA,bB,E1,E2].forEach(n=>n.remove());
await logoFull(f,{color:Y.black,bg:Y.cream,x:90,y:1470,w:LOGO_W});
return f.id;
