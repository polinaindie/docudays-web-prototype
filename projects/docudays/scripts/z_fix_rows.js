let n1 = 0, n2 = 0;
const rows = dd.page.findAll(n => n.type === 'INSTANCE' && n.name.startsWith('Row'));
for (const r of rows) {
  for (const t of r.findAll(n => n.type === 'TEXT' && n.name === 'Subtitle')) { t.fills = dd.paint('label2'); n1++; }
  for (const t of r.findAll(n => n.type === 'TEXT' && n.name === 'Title')) { t.fills = dd.paint('label'); }
  const tr = r.findOne(n => n.type === 'INSTANCE' && n.name === 'Contents - Trailing');
  if (tr) { const d = tr.findOne(n => n.name === 'Detail'); if (d && d.characters === 'Detail') { dd.setProps(tr, { 'Show Detail': false, 'Show Info': false, 'Show Symbol': false, 'Show Checkmark': false }); n2++; } }
}
return { rows: rows.length, subtitles: n1, detailFixed: n2 };
