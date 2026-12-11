const out=[];
for (const n of dd.section('B').children.filter(x=>x.type==='FRAME')) { const c = n.findOne(x=>x.name==='Content'); const last=c.children[c.children.length-1];
 const rings = n.findAll(x=>x.name.startsWith('focus ')).length;
 out.push(n.name+' | rings '+rings+' | y '+Math.round(n.y)+' x '+Math.round(n.x)+' | used '+Math.round(last.y+last.height)+'/'+Math.round(c.height)); }
const b = dd.section('B').children.find(n=>n.name.endsWith('Добірку оновлено'));
const bt = b.findOne(x=>x.name.startsWith('Button'));
out.push('updated main btn: '+bt.name);
return out.join('\n');
