// Повертає [id, name] усіх блоків секції D (для manifest_D.json)
return dd.section('D').children.filter(n => n.type === 'FRAME').map(n => [n.id, n.name]);
