const PAL={pink:"#ff0065",yellow:"#fff200",cyan:"#00d6f2",green:"#00ff3b",orange:"#ff6d27",lpink:"#ff8ed8",purple:"#c457ff",black:"#000000",white:"#ffffff"};
const page=figma.root.children.find(p=>p.name==="Blanket"), W=1300, H=1700; // always build on the Blanket page, whichever page is open
const paint=c=>[{type:"SOLID",color:h.hex(c)}];
function rect(p,x,y,w,hh,c){const r=figma.createRectangle();p.appendChild(r);r.x=x;r.y=y;r.resize(w,hh);r.fills=paint(c);return r;}
function ell(p,x,y,w,hh,c){const e=figma.createEllipse();p.appendChild(e);e.x=x;e.y=y;e.resize(w,hh);e.fills=paint(c);return e;}
function mkFrame(name,x,y,bg){
  const old=page.findOne(n=>n.name===name&&n.type==="FRAME"); if(old) old.remove();
  const f=figma.createFrame();page.appendChild(f);f.name=name;f.x=x;f.y=y;f.resize(W,H);f.fills=paint(bg);f.clipsContent=true;return f;}
function merge(p,nodes,name,op,c){
  const b=(op==="i"?figma.intersect:figma.union)(nodes,p);
  const v=figma.flatten([b],p); v.name=name; v.fills=paint(c); return v;}
function checker(p,cx,cy,w,hh,s,c,name,back){
  if(back)ell(p,cx-w/2,cy-hh/2,w,hh,back).name="Backing";
  const x0=cx-w/2,y0=cy-hh/2,cols=Math.ceil(w/s),rows=Math.ceil(hh/s),sq=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if((i+j)%2===0)sq.push(rect(p,x0+i*s,y0+j*s,s,s,c));
  const u=figma.union(sq,p); const e=ell(p,x0,y0,w,hh,c);
  return merge(p,[u,e],name,"i",c);}
function vlines(p,cx,cy,w,hh,bar,gap,c,name){
  const x0=cx-w/2,y0=cy-hh/2,bs=[];
  for(let x=x0+gap/2;x<x0+w;x+=bar+gap)bs.push(rect(p,x,y0,bar,hh,c));
  const u=figma.union(bs,p); const e=ell(p,x0,y0,w,hh,c);
  return merge(p,[u,e],name,"i",c);}
function hrows(p,cx,cy,R,rowH,gap,c,name){ // sphere of stacked ellipses
  const per=rowH+gap,n=Math.floor((2*R)/per),top=cy-(n*per-gap)/2,es=[];
  for(let i=0;i<n;i++){const ry=top+i*per,mid=ry+rowH/2,dy=Math.abs(mid-cy)+rowH/2;
    let hw=Math.sqrt(Math.max(R*R-dy*dy,0)); if(i%2)hw*=0.78;
    es.push(ell(p,cx-hw,ry,hw*2,rowH,c));}
  return merge(p,es,name,"u",c);}
function dotRings(p,cx,cy,radii,dot,step,c,name){
  const ds=[ell(p,cx-dot*0.8,cy-dot*0.8,dot*1.6,dot*1.6,c)];
  for(const r of radii){const n=Math.round(2*Math.PI*r/step);
    for(let k=0;k<n;k++){const a=k/n*2*Math.PI;ds.push(ell(p,cx+r*Math.cos(a)-dot/2,cy+r*Math.sin(a)-dot/2,dot,dot,c));}}
  return merge(p,ds,name,"u",c);}
async function logo(f,{color,bg,pb,wmY=1478,wmW=1100}){
  const src=await figma.getNodeByIdAsync("5857:4"); const s=wmW/1536;
  const wm=src.children[1].clone(); f.appendChild(wm); wm.children[0].remove();
  for(const v of wm.findAll(n=>n.type==="VECTOR")) v.fills=paint(v.fills[0].color.r>0.5?bg:color);
  wm.rescale(s); wm.x=(W-wmW)/2; wm.y=wmY; wm.name="Logo OPENTECH";
  if(pb){const t=src.children[2].clone(); f.appendChild(t);
    const v=figma.flatten([t],f); v.fills=paint(color); v.rescale(s);
    v.x=wm.x+(828-0)*s; v.y=wm.y+(-13-124)*s; v.name="Logo Pro Bono Program";}
}

// ---- v2 helpers ----
const GR="#4d5155";
function place(n,f,x,y){const fb=f.absoluteTransform, bb=n.absoluteBoundingBox; n.x+=(fb[0][2]+x)-bb.x; n.y+=(fb[1][2]+y)-bb.y;}
async function logo2(f,{color,bg,pb=false,x,y,w=1100,rot=0,name="Logo"}){
  const src=await figma.getNodeByIdAsync("5857:4"); const s=w/1536;
  const wm=src.children[1].clone(); f.appendChild(wm); wm.children[0].remove();
  for(const v of wm.findAll(n=>n.type==="VECTOR")) v.fills=paint(v.fills[0].color.r>0.5?bg:color);
  const parts=[wm];
  if(pb){const t=src.children[2].clone(); f.appendChild(t); const v=figma.flatten([t],f); v.fills=paint(color);
    v.x=wm.x+828; v.y=wm.y-137; parts.push(v);}
  const g=figma.group(parts,f); g.rescale(s); g.name=name; if(rot) g.rotation=rot; place(g,f,x,y); return g;}
async function motto(f,{color,x,y,w=1100,size=150,align="LEFT",lines="CHANGING\nTHE WORLD\nTHROUGH\nTECHNOLOGY"}){
  const fn={family:"Proxima Nova",style:"Black"}; await figma.loadFontAsync(fn);
  const t=figma.createText(); f.appendChild(t); t.fontName=fn; t.fontSize=size; t.characters=lines;
  t.lineHeight={unit:"PERCENT",value:92}; t.letterSpacing={unit:"PERCENT",value:-1}; t.textAlignHorizontal=align;
  t.textAutoResize="HEIGHT"; t.resize(w,t.height); t.x=x; t.y=y; t.fills=paint(color);
  const v=figma.flatten([t],f); v.name="Motto"; v.fills=paint(color); return v;}
function ringsC(p,cx,cy,Rmax,t,gap,c,name){
  const rs=[]; for(let R=Rmax;R>t*1.2;R-=t+gap){const e=ell(p,cx-R,cy-R,2*R,2*R,c);
    if(R-t>t*0.5) e.arcData={startingAngle:0,endingAngle:Math.PI*2,innerRadius:(R-t)/R}; rs.push(e);}
  return merge(p,rs,name,"u",c);}
function meridians(p,cx,cy,w,hh,t,gap,c,name){
  const rs=[]; for(let wi=w;wi>t;wi-=2*(t+gap)){
    const o=ell(p,cx-wi/2,cy-hh/2,wi,hh,c);
    if(wi-2*t>2*t){const i=ell(p,cx-(wi-2*t)/2,cy-hh/2,wi-2*t,hh,c); rs.push(figma.subtract([o,i],p));} else rs.push(o);}
  const u=figma.union(rs,p); const clip=ell(p,cx-w/2,cy-hh*0.43,w,hh*0.86,c);
  return merge(p,[u,clip],name,"i",c);}
function disc(p,cx,cy,d,c,name){const e=ell(p,cx-d/2,cy-d/2,d,d,c); e.name=name||"Disc"; return e;}
