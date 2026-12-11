const s = dd.section('E');
return s.children.filter(n => n.type === 'FRAME').map(n => [n.id, n.name]);
