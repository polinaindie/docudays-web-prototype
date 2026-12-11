const s = dd.section('E'); const out=[];
for (const b of s.children.filter(n=>n.type==='FRAME')) {
  const sc = b.findOne(n=>n.name==='Screen'); const c = sc.findOne(n=>n.name==='Content');
  const sp = c.findOne(n=>n.name==='spacer');
  const kids = c.children; const last = kids[kids.length-1];
  out.push([b.name, Math.round(b.x)+','+Math.round(b.y), 'spacer', sp&&Math.round(sp.height), 'overflow', Math.round(last.y+last.height - c.height + 16), 'tx', b.findAll(n=>n.type==='TEXT'&&n.height>0&&n.width===0).length].join(' | '));
}
return out;
