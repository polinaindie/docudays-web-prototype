const old=page.findOne(n=>n.name==="TEST2"); if(old) old.remove();
const f=mkFrame("TEST2",3000,-1500,PAL.white); f.resize(1300,900);
const res={};
for(const k of ["stripes","checker","O","vlines","rings"]){ try{ await sphF(k,f,{cx:600,cy:450,h:400,color:PAL.cyan}); res[k]="ok"; }catch(e){ res[k]=String(e.message).slice(0,120);} }
return res;
