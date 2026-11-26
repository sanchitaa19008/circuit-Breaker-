const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
const num = v => Math.max(0, parseFloat(v) || 0);
const crops = [
  {n:'Wheat', base:2650}, {n:'Rice (paddy)', base:2320}, {n:'Onion', base:1850},
  {n:'Potato', base:1250}, {n:'Tomato', base:2100}, {n:'Soybean', base:4700}
];
const markets = [
  {n:'Lucknow (Naka)', km:0, f:0}, {n:'Barabanki', km:30, f:.012}, {n:'Unnao', km:60, f:-.01},
  {n:'Raebareli', km:80, f:-.025}, {n:'Sitapur', km:90, f:.006}, {n:'Kanpur', km:90, f:-.004}, {n:'Hardoi', km:120, f:.03}
];
const ages = [0, 1, 0, 3, 5, 2, 0, 4, 1];
// p0/age0 keep the original sample values so a retyped-identical price keeps its real age
const state = crops.map((c, ci) => markets.map((m, mi) => {
  const p = Math.round(c.base * (1 + m.f + Math.sin(ci * 3 + mi) * .02) / 5) * 5;
  const a = ages[(mi * 2 + ci) % ages.length];
  return {price: p, age: a, p0: p, age0: a};
}));
const transport = markets.map(m => Math.round(m.km * 0.3)); // ₹ per quintal
let cur = 0;

const $ = id => document.getElementById(id);
$('today').textContent = 'Today is ' + new Date().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long', year:'numeric'});

function drawChips() {
  $('chips').innerHTML = '';
  crops.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = c.n; b.setAttribute('aria-pressed', i === cur);
    b.onclick = () => { cur = i; drawChips(); drawRows(); };
    $('chips').appendChild(b);
  });
}

function ageText(a) {
  const d = new Date(); d.setDate(d.getDate() - a);
  const when = a === 0 ? 'Updated today' : a === 1 ? 'Updated yesterday' : 'Updated ' + a + ' days ago';
  return {when, date: d.toLocaleDateString('en-IN', {day:'numeric', month:'short'})};
}

function drawRows() {
  const tb = $('rows'); tb.innerHTML = '';
  markets.forEach((m, mi) => {
    const tr = document.createElement('tr'); tr.id = 'r' + mi;
    tr.innerHTML = `
      <td class="mk">${m.n}<small>about ${m.km} km from Lucknow (sample)</small><span class="tag" id="t${mi}"></span></td>
      <td data-l="Price (₹/qtl)"><input type="number" min="0" step="5" aria-label="Price at ${m.n}" id="p${mi}" value="${state[cur][mi].price}"></td>
      <td data-l="Transport (₹/qtl)"><input type="number" min="0" step="1" aria-label="Transport cost per quintal to ${m.n}" id="c${mi}" value="${transport[mi]}"></td>
      <td data-l="Sale value" id="g${mi}"></td><td data-l="Net profit" class="net" id="n${mi}"></td><td data-l="Per quintal" id="q${mi}"></td>`;
    tb.appendChild(tr);
    tr.querySelector('#p' + mi).oninput = e => {
      const s = state[cur][mi], v = num(e.target.value);
      s.price = v; s.age = (v === s.p0) ? s.age0 : 0;
      calc();
    };
    tr.querySelector('#c' + mi).oninput = e => { transport[mi] = num(e.target.value); calc(); };
  });
  calc();
}

function calc() {
  const qty = num($('qty').value);
  const fee = Math.min(100, num($('fee').value)) / 100;
  const cost = num($('cost').value);
  const sv = parseInt($('stale').value, 10);
  const limit = sv >= 1 ? sv : 2;

  const res = markets.map((m, mi) => {
    const s = state[cur][mi];
    const perQ = s.price * (1 - fee) - transport[mi] - cost;
    return {mi, gross: qty * s.price, net: qty * perQ, perQ, age: s.age};
  });
  const top = Math.max(...res.map(r => r.net));
  const bestSet = qty > 0 ? res.filter(r => r.net === top) : [];

  res.forEach(r => {
    const isBest = bestSet.includes(r);
    $('r' + r.mi).classList.toggle('best', isBest);
    $('g' + r.mi).textContent = fmt(r.gross);
    const n = $('n' + r.mi);
    n.textContent = (r.net < 0 ? '−' : '') + fmt(Math.abs(r.net));
    n.className = 'net' + (r.net < 0 ? ' neg' : '');
    if (isBest) n.insertAdjacentHTML('beforeend', '<span class="badge">Best</span>');
    $('q' + r.mi).textContent = (r.perQ < 0 ? '−' : '') + fmt(Math.abs(r.perQ));
    const t = $('t' + r.mi), a = ageText(r.age);
    if (r.age >= limit + 3) { t.className = 'tag old'; t.textContent = '⚠ Outdated: ' + a.when.toLowerCase() + ' (' + a.date + ')'; }
    else if (r.age >= limit) { t.className = 'tag warn'; t.textContent = '⚠ Old price: ' + a.when.toLowerCase() + ' (' + a.date + ')'; }
    else { t.className = 'tag fresh'; t.textContent = a.when; }
  });

  const b = $('banner');
  if (!bestSet.length) {
    b.className = 'best-banner idle';
    b.innerHTML = '<div class="big">Enter a quantity</div><p>Type how many quintal you plan to sell to see the best market.</p>';
    return;
  }
  b.className = 'best-banner';
  const names = bestSet.map(r => markets[r.mi].n).join(' and ');
  const rest = res.filter(r => r.net < top).sort((a, c) => c.net - a.net)[0];
  let html = `<div class="big">${bestSet.length > 1 ? 'Tied best markets: ' : 'Best market: '}${names}</div>`;
  html += `<p>Net profit ${top < 0 ? '−' : ''}${fmt(Math.abs(top))} for ${qty} quintal of ${crops[cur].n}`;
  if (rest) html += `, ${fmt(top - rest.net)} more than ${markets[rest.mi].n}`;
  html += '.</p>';
  bestSet.filter(r => r.age >= limit).forEach(r => {
    html += `<p><strong>⚠ Check first:</strong> the ${markets[r.mi].n} price is ${r.age} days old and may have changed. Confirm by phone before you load.</p>`;
  });
  b.innerHTML = html;
}

['qty', 'fee', 'cost', 'stale'].forEach(id => $(id).oninput = calc);
drawChips(); drawRows();
