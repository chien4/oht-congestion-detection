const NS = 'http://www.w3.org/2000/svg';
const C = { navy: '#1B2A4A', blue: '#1F4899', blue2: '#8FB1DE', grey: '#C3CBD0', orange: '#E07A1F', red: '#C0392B', ink: '#1F2A30', mute: '#5A6670', line: '#E3E6EA' };
function el(tag, attrs = {}, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

/* ---------- before / after slider ---------- */
(() => {
  const ba = document.getElementById('ba');
  const top = ba.querySelector('.ba-top'), topImg = top.querySelector('img');
  const handle = ba.querySelector('.ba-handle'), input = ba.querySelector('input');
  const fit = () => { topImg.style.width = ba.clientWidth + 'px'; };
  const set = v => { top.style.width = v + '%'; handle.style.left = v + '%'; };
  input.addEventListener('input', () => set(input.value));
  window.addEventListener('resize', fit); ba.querySelector('img').addEventListener('load', fit); fit(); set(50);
})();

/* ---------- congestion definition: one trip, four steps ---------- */
(() => {
  const svg = document.getElementById('defanim');
  const cap = document.getElementById('dcap'), prev = document.getElementById('dprev'), next = document.getElementById('dnext');
  const dots = [...document.querySelectorAll('#ddots i')];
  const j = svg.querySelector('.j'), q1 = svg.querySelector('.q1'), q2 = svg.querySelector('.q2');
  // x positions of each vehicle per step 0..4
  const pos = { j: [160, 160, 486, 700, 700], q1: [552, 552, 552, 960, 960], q2: [630, 630, 630, 1040, 1040] };
  const caps = [
    'OHT j is about to enter segment s, where a queue is already waiting. Press <b>Next</b>.',
    'At entry, each rule g judges whether segment s is congested, giving <b class="g">X<sub>j</sub></b>.',
    'It enters and waits behind the queue ahead.',
    'The queue clears, and OHT j leaves the segment.',
    'At exit, OHT j is delayed if A<sub>j</sub> / I<sub>s</sub> ≥ R<sub>0</sub>, giving <b class="o">Y<sub>j</sub> = 1</b>.'
  ];
  let k = 0;
  const set = n => {
    k = Math.max(0, Math.min(4, n));
    j.style.transform = `translateX(${pos.j[k]}px)`;
    q1.style.transform = `translateX(${pos.q1[k]}px)`;
    q2.style.transform = `translateX(${pos.q2[k]}px)`;
    svg.dataset.step = k;
    cap.innerHTML = caps[k];
    dots.forEach((d, i) => d.classList.toggle('on', i < k));
    prev.disabled = k === 0;
    next.textContent = k === 4 ? 'Replay ↺' : 'Next ›';
  };
  next.addEventListener('click', () => set(k === 4 ? 0 : k + 1));
  prev.addEventListener('click', () => set(k - 1));
  svg.addEventListener('click', () => set(k === 4 ? 0 : k + 1));
  set(0);
})();

/* ---------- results bars ---------- */
(() => {
  const rows = [
    { m: 'Direct rule', c: C.grey, all: .709, lu: .826, br: .330, mg: .242 },
    { m: 'Basic model', c: C.blue2, all: .826, lu: .864, br: .444, mg: .558 },
    { m: 'Proposed model', c: C.blue, all: .886, lu: .907, br: .671, mg: .762, best: 1 },
  ];
  const box = document.getElementById('bars');
  let k = 'all';
  const draw = () => {
    box.innerHTML = rows.map(r => `<div class="brow${r.best ? '' : ' dim'}"><span${r.best ? ' style="font-weight:700;color:' + C.blue + '"' : ''}>${r.m}</span><div class="btrack"><div class="bfill" style="width:0;background:${r.c}" data-w="${r[k] * 100}"></div></div><span class="bval">${r[k].toFixed(2)}</span></div>`).join('');
    requestAnimationFrame(() => box.querySelectorAll('.bfill').forEach(f => f.style.width = f.dataset.w + '%'));
  };
  document.querySelectorAll('#metricTabs .tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#metricTabs .tab').forEach(x => x.classList.remove('on')); b.classList.add('on'); k = b.dataset.k; draw();
  }));
  draw();
})();

/* ---------- new sites ---------- */
(() => {
  const sites = [
    { img: 'l1_wide.png', name: 'Plant Simulation (training)', info: 'Layout 1: 136 segments, 30 OHTs.<br>Layout 2: 19 segments, 17 OHTs.' },
    { img: 'xms_wide.png', name: 'xMS', info: 'Industrial tool used in practice. 1,191 segments, 250 OHTs.' },
    { img: 'am_wide.png', name: 'AutoMod', info: '184 segments, 50 OHTs.' },
  ];
  const img = document.getElementById('siteImg'), nm = document.getElementById('siteName'), info = document.getElementById('siteInfo');
  let active = null;
  const show = i => { const s = sites[i]; img.src = 'assets/img/' + s.img; img.alt = s.name; nm.textContent = s.name; info.innerHTML = s.info; active = i === 1 ? 'xMS' : i === 2 ? 'AutoMod' : null; drawLine(); };
  document.querySelectorAll('#siteTabs .tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#siteTabs .tab').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(+b.dataset.s);
  }));

  const svg = document.getElementById('line');
  const xs = ['0', '1', '2', '3', '5', '10'];
  const series = [
    { n: 'xMS', c: C.blue, v: [.826, .830, .848, .863, .854, .883], rule: .706 },
    { n: 'AutoMod', c: C.orange, v: [.688, .841, .834, .851, .850, .849], rule: .638 },
  ];
  const W = 640, H = 380, L = 56, R = 140, T = 46, B = 62, y0 = .6, y1 = .9;
  const x = i => L + 26 + i * (W - L - R - 52) / (xs.length - 1);
  const y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
  function drawLine() {
    svg.innerHTML = '';
    for (let v = .6; v <= .901; v += .1) {
      el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: C.line }, svg);
      el('text', { x: L - 10, y: y(v) + 5, 'text-anchor': 'end', 'font-size': 15, fill: C.mute }, svg, v.toFixed(1));
    }
    xs.forEach((t, i) => el('text', { x: x(i), y: H - B + 24, 'text-anchor': 'middle', 'font-size': 15, fill: C.ink }, svg, t));
    el('text', { x: x(0), y: H - B + 42, 'text-anchor': 'middle', 'font-size': 13, fill: C.mute }, svg, '(zero-shot)');
    el('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 15, fill: C.ink }, svg, 'Minutes of labeled data from the new site');
    el('text', { x: 18, y: (T + H - B) / 2, 'text-anchor': 'middle', 'font-size': 15, fill: C.ink, transform: `rotate(-90 18 ${(T + H - B) / 2})` }, svg, 'Time-step F1');
    series.forEach((s, si) => {
      const op = active && active !== s.n ? .18 : 1;
      const g = el('g', { opacity: op }, svg);
      el('line', { x1: L, x2: W - R, y1: y(s.rule), y2: y(s.rule), stroke: s.c, 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
      el('text', { x: W - R + 8, y: y(s.rule) + 5, 'font-size': 13, fill: s.c }, g, s.n + ' rule ' + s.rule.toFixed(3));
      el('polyline', { points: s.v.map((v, i) => x(i) + ',' + y(v)).join(' '), fill: 'none', stroke: s.c, 'stroke-width': 3.5 }, g);
      s.v.forEach((v, i) => {
        const p = el('circle', { cx: x(i), cy: y(v), r: 7, fill: s.c, class: 'pt' }, g);
        const showLabel = active === s.n || (!active && (i === 0 || i === 5));
        const above = si === 0 ? v >= series[1].v[i] : v > series[0].v[i];
        const left = s.n === 'AutoMod' && i === 0;
        const lb = el('text', { x: left ? x(i) + 12 : x(i), y: left ? y(v) + 24 : y(v) + (above ? -14 : 26), 'text-anchor': left ? 'start' : 'middle', 'font-size': 15, 'font-weight': 700, fill: s.c, class: 'tip', visibility: showLabel ? 'visible' : 'hidden' }, g, v.toFixed(3));
        p.addEventListener('mouseenter', () => { lb.setAttribute('visibility', 'visible'); p.setAttribute('r', 10); });
        p.addEventListener('mouseleave', () => { if (!showLabel) lb.setAttribute('visibility', 'hidden'); p.setAttribute('r', 7); });
      });
    });
    // legend
    series.forEach((s, i) => {
      const lx = L + 20 + i * 130;
      el('line', { x1: lx, x2: lx + 34, y1: 22, y2: 22, stroke: s.c, 'stroke-width': 3.5 }, svg);
      el('circle', { cx: lx + 17, cy: 22, r: 6, fill: s.c }, svg);
      el('text', { x: lx + 44, y: 27, 'font-size': 16, fill: C.ink }, svg, s.n);
    });
  }
  show(0);
})();

/* ---------- method: display → segments → OHT boxes → feature table ---------- */
(() => {
  const svg = document.getElementById('methanim');
  if (!svg) return;
  const cap = document.getElementById('mcap'), prev = document.getElementById('mprev'), next = document.getElementById('mnext');
  const dots = [...document.querySelectorAll('#mdots i')];
  const caps = [
    'Every 0.1&nbsp;s, we take one frame of the monitoring display. Press <b>Next</b>.',
    '<b>Track segmentation:</b> the track is cut only at load (L) and unload (U) points, merges and branches.',
    '<b>OHT detection (YOLOv8l):</b> every OHT on the display is boxed in each frame.',
    '<b>Tracking and stop:</b> boxes matched across frames → one row per OHT per 0.1&nbsp;s.'
  ];
  let k = 0;
  const set = n => {
    k = Math.max(0, Math.min(3, n));
    svg.dataset.step = k; cap.innerHTML = caps[k];
    dots.forEach((d, i) => d.classList.toggle('on', i < k));
    prev.disabled = k === 0; next.textContent = k === 3 ? 'Replay ↺' : 'Next ›';
  };
  next.addEventListener('click', () => set(k === 3 ? 0 : k + 1));
  prev.addEventListener('click', () => set(k - 1));
  svg.addEventListener('click', () => set(k === 3 ? 0 : k + 1));
  set(0);
})();

/* ---------- limitations: zoom lens drawn from the main video ---------- */
(() => {
  const m = document.getElementById('zmain'), cv = document.getElementById('zlens');
  if (!m || !cv) return;
  const cx = 295, cy = 235, r = 45;           // source circle in video pixels (942 x 468)
  const ctx = cv.getContext('2d');
  const fit = () => { const w = cv.clientWidth * (window.devicePixelRatio || 1); cv.width = cv.height = Math.round(w); };
  const draw = () => {
    if (m.readyState >= 2) ctx.drawImage(m, cx - r, cy - r, 2 * r, 2 * r, 0, 0, cv.width, cv.height);
    requestAnimationFrame(draw);
  };
  const start = () => { if (m.paused) m.play().catch(() => {}); };
  window.addEventListener('resize', fit); fit();
  m.addEventListener('loadeddata', start); start();
  document.addEventListener('click', start, { once: true });
  draw();
})();
