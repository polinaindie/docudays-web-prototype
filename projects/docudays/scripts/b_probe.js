const out = {};
for (const k of ['search','keyboard','spinner']) {
  const s = await figma.getNodeByIdAsync(dd.C[k]);
  out[k] = { type: s.type, n: s.children ? s.children.length : 0, names: s.children ? s.children.slice(0,12).map(c => c.name + ' ' + Math.round(c.width) + 'x' + Math.round(c.height)) : [], props: s.componentPropertyDefinitions ? Object.keys(s.componentPropertyDefinitions) : null };
}
return out;
