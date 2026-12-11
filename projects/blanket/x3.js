// X3: tangent web of bars around a hub (ref OC Emblème mblm1), hub = our stripes sphere
const f=mkFrame("Blanket X3 — Web",850,23100,Y.blue);
const cx=1010, cy=1120, r0=340;
for(let k=0;k<13;k++){ const th=95+k*14; const a=th*Math.PI/180; const d=r0+(k%3)*46;
  barC(f,cx+d*Math.cos(a),cy+d*Math.sin(a),980,46,th+90,Y.black,"Tangent bar"); }
await sphF("stripes",f,{cx,cy,h:620,color:Y.cream});
await logoFull(f,{color:Y.cream,bg:Y.blue,x:90,y:1470,w:LOGO_W});
return f.id;
