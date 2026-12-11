// Мінімальний DOM-морфінг: оновлює дерево на місці, щоб не губити фокус, прокрутку і каретку.
const keyOf = (n) => (n.nodeType === 1 ? (n.getAttribute('data-k') || n.id || null) : null);

function syncAttrs(o, n) {
  for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
  for (const { name, value } of [...n.attributes]) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
}

export function morphChildren(o, n) {
  const oc = [...o.childNodes], nc = [...n.childNodes];
  const keyed = new Map();
  for (const c of oc) { const k = keyOf(c); if (k) keyed.set(k, c); }
  const plain = oc.filter((c) => !keyOf(c));
  const used = new Set();
  let i = 0;
  for (const c of nc) {
    const k = keyOf(c);
    let m = null;
    if (k) { m = keyed.get(k); if (m && (m.nodeName !== c.nodeName || used.has(m))) m = null; }
    else {
      const idx = plain.findIndex((p) => !used.has(p) && p.nodeType === c.nodeType && p.nodeName === c.nodeName);
      if (idx >= 0) m = plain[idx];
    }
    let node;
    if (m) { used.add(m); morph(m, c); node = m; } else node = c;
    if (o.childNodes[i] !== node) o.insertBefore(node, o.childNodes[i] || null);
    i++;
  }
  for (const c of [...o.childNodes]) if (!used.has(c) && !nc.includes(c)) o.removeChild(c);
}

export function morph(o, n) {
  if (o.nodeType === 3 || o.nodeType === 8) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
  syncAttrs(o, n);
  if (o.nodeName === 'INPUT') {
    if (o.type === 'checkbox') o.checked = n.hasAttribute('checked');
    else if (document.activeElement !== o) o.value = n.getAttribute('value') ?? '';
    return;
  }
  morphChildren(o, n);
  if (o.nodeName === 'SELECT') {
    const s = n.querySelector('option[selected]');
    if (s) o.value = s.value;
  }
}

export function patch(container, html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  morphChildren(container, t.content);
}
