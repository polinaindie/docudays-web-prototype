const s = dd.section('A');
return s.children.filter(n => n.type === 'FRAME').map(n => [n.id, n.name]);
