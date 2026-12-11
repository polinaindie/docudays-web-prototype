// W6: op-art bars, phase flips inside our ellipse (refs: Vasarely-type bars, circle swap)
const f=mkFrame("Blanket W6 — Op bars",-650,21100,PAL.white);
const A=PAL.orange, K=PAL.black, P=100, B=50, Yb=1330;
const barsA=barsUnion(f,0,W,0,Yb,P,B,25,A,"Bars A");
const barsB=barsUnion(f,0,W,0,Yb,P,B,25+P/2,K,"Bars B");
const E1=await ourEllipse(f,{cx:650,cy:650,h:1100,c:A});
const E2=await ourEllipse(f,{cx:650,cy:650,h:480,c:A});
// outer: bars A minus E1
{ const a=barsA.clone(), e=E1.clone(); f.appendChild(a); f.appendChild(e); const s=figma.subtract([a,e],f); const v=figma.flatten([s],f); v.fills=paint(A); v.name="Outer bars"; }
// middle: bars B inside E1, minus E2 (black)
{ const b=barsB.clone(), e=E1.clone(); f.appendChild(b); f.appendChild(e); const i=figma.intersect([b,e],f); const iv=figma.flatten([i],f); const e2=E2.clone(); f.appendChild(e2); const s=figma.subtract([iv,e2],f); const v=figma.flatten([s],f); v.fills=paint(K); v.name="Middle bars"; }
// inner: bars A inside E2
{ const a=barsA.clone(), e=E2.clone(); f.appendChild(a); f.appendChild(e); const i=figma.intersect([a,e],f); const v=figma.flatten([i],f); v.fills=paint(A); v.name="Inner bars"; }
barsA.remove(); barsB.remove(); E1.remove(); E2.remove();
await logoFull(f,{color:K,bg:PAL.white,x:270,y:1390,w:760});
return f.id;
