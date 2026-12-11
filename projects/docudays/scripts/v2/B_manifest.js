// returns [id, name] of section B blocks (for manifest_B.json)
return dd.section('B').children.filter(n => n.type === 'FRAME').map(n => [n.id, n.name]);
