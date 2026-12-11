// Frame 1 pattern (30:2666): 19 circles x 7 dotted rings. Keep rings 0,2,4,6, thicken dashes, rotate 90deg, scale to blanket width.
async function pattern(f,{colors,k=3.24,thick=16,offY=500,height=H}){
  const g0=await figma.getNodeByIdAsync("30:2666"); const kids=g0.children; const cl=[]; 
  for(let c=0;c<19;c++){ for(let j=0;j<7;j+=2){ const v=kids[1+c*7+j].clone(); g0.appendChild(v); v.fills=paint(colors[c%colors.length]); cl.push(v);} }
  cl.forEach(v=>f.appendChild(v));
  const g=figma.group(cl,f); g.name="Frame 1 pattern"; g.rescale(k);
  for(const v of g.children){ v.strokes=v.fills; v.strokeWeight=thick; v.strokeAlign="CENTER"; v.strokeJoin="ROUND"; }
  g.rotation=90; place(g,f,0,-offY); return g;}
