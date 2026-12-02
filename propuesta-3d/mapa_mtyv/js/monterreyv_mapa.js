(() => {
  'use strict';
  const CFG = {"tanks":[{"n":"FRAILE 5","lat":25.905,"lon":-100.575},{"n":"FRAILE 4","lat":25.905,"lon":-100.54},{"n":"FRAILE 3","lat":25.89,"lon":-100.522},{"n":"FRAILE 1","lat":25.88,"lon":-100.565},{"n":"FRAILE 2","lat":25.88,"lon":-100.49},{"n":"GARCÍA 1","lat":25.86,"lon":-100.445},{"n":"LA CRUZ","lat":25.875,"lon":-100.405},{"n":"GARCÍA 2","lat":25.848,"lon":-100.395},{"n":"ALIANZA REAL","lat":25.805,"lon":-100.372},{"n":"NUEVA CASTILLA / AMP","lat":25.824,"lon":-100.322},{"n":"NUEVA CASTILLA 1","lat":25.79,"lon":-100.336},{"n":"RECTANGULAR","lat":25.832,"lon":-100.266},{"n":"CIRCULAR","lat":25.856,"lon":-100.242},{"n":"SANTA ROSA 2","lat":25.8,"lon":-100.203}],"links":[{"s":"FRAILE 4","t":"FRAILE 5","flows":[],"pumps":[]},{"s":"FRAILE 4","t":"FRAILE 3","flows":[],"pumps":[]},{"s":"FRAILE 1","t":"FRAILE 2","flows":[{"k":"fraile1_salida","n":"SALIDA FRAILE 1","t":0.46},{"k":"fraile2_llegada","n":"LLEGADA A FRAILE 2","t":0.76}],"pumps":[{"g":"FRAILE 1 → FRAILE 3","n":4,"t":0.34}]},{"s":"FRAILE 3","t":"FRAILE 1","flows":[],"pumps":[]},{"s":"FRAILE 1","t":"ALIANZA REAL","flows":[],"pumps":[{"g":"BOMB. REAL DE MINAS","n":1,"t":0.88}]},{"s":"FRAILE 2","t":"GARCÍA 2","flows":[],"pumps":[{"g":"FRAILE 2 → GARCÍA 1","n":4,"t":0.26},{"g":"GARCÍA 1 → GARCÍA 2","n":4,"t":0.69}]},{"s":"LA CRUZ","t":"GARCÍA 2","flows":[],"pumps":[]},{"s":"FRAILE 2","t":null,"flows":[{"k":"fraile2_salida_red","n":"SALIDA A RED FRAILE 2","t":0.97}],"pumps":[],"dir":[0.669,-0.743]},{"s":"GARCÍA 1","t":null,"flows":[{"k":"garcia1_red","n":"GASTO GARCIA 1 A RED 24","t":1.0}],"pumps":[],"dir":[0.925,-0.38]},{"s":"GARCÍA 2","t":null,"flows":[{"k":"garcia2_red","n":"GASTO GARCIA 2 A RED 24","t":1.0}],"pumps":[],"dir":[0.764,-0.645]},{"s":"ALIANZA REAL","t":"FRAILE 1","flows":[{"k":"alianza_fraile1","n":"GASTO ALIANZA REAL A FRAILE 1","t":0.77}],"pumps":[{"g":"ENTRADA ALIANZA REAL","n":5,"t":0.77}]},{"s":"ALIANZA REAL","t":"RECTANGULAR","flows":[{"k":"castilla_amp_alianza","n":"GASTO NUEVA CASTILLA I AMP A ALIANZA REAL","t":0.29},{"k":"castilla3_amp","n":"GASTO NUEVA CASTILLA III A NUEVA CASTILLA I AMP","t":0.72}],"pumps":[{"g":"ALIANZA REAL → NUEVA CASTILLA AMP","n":6,"t":0.2},{"g":"NUEVA CASTILLA AMP → RECTANGULAR","n":6,"t":0.7}]},{"s":"ALIANZA REAL","t":"NUEVA CASTILLA 1","flows":[],"pumps":[]},{"s":"NUEVA CASTILLA 1","t":"ALIANZA REAL","flows":[],"pumps":[{"g":"BOMB. MITRAS PONIENTE","n":2,"t":0.07}]},{"s":"RECTANGULAR","t":null,"flows":[{"k":"zuazua","n":"NUEVA CASTILLA III A RED ZUAZUA","t":1.0}],"pumps":[],"dir":[-0.279,0.96]},{"s":"RECTANGULAR","t":"CIRCULAR","flows":[],"pumps":[]},{"s":"CIRCULAR","t":null,"flows":[{"k":"cienega","n":"NUEVA CASTILLA III A RED CIENEGA DE FLORES","t":1.0}],"pumps":[],"dir":[0.874,0.486]},{"s":"RECTANGULAR","t":"SANTA ROSA 2","flows":[{"k":"santarosa_castilla3","n":"GASTO SANTA ROSA II A NUEVA CASTILLA III","t":0.34}],"pumps":[{"g":"RECTANGULAR → SANTA ROSA 2","n":6,"t":0.53}]},{"s":"SANTA ROSA 2","t":null,"flows":[{"k":"pesqueria","n":"GASTO SANTA ROSA II A RED PESQUERIA","t":1.0}],"pumps":[],"dir":[0.807,0.591]},{"s":"SANTA ROSA 2","t":null,"flows":[{"k":"santarosa_llegada","n":"GASTO DE LLEGADA A SANTA ROSA II","t":0.5},{"k":"derivaciones","n":"DERIVACIONES","t":0.67},{"k":"monterreyv_salida","n":"FLUJO A MONTERREY V","t":0.92}],"pumps":[],"dir":[1.0,0.0]}]};
  const VIAS = { 'ALIANZA REAL|RECTANGULAR': ['NUEVA CASTILLA / AMP'], 'FRAILE 2|GARCÍA 2': ['GARCÍA 1'] };
  const DATA_URL = '/Telemetria/php/monterreyv_3d_datos.php';
  const GEO_URL = '/Telemetria/js/nl_zmm.json?v=1';
  const VIEW_3D = '/MTYV3D';
  const $ = id => document.getElementById(id);
  const canvas = $('map'), ctx = canvas.getContext('2d');
  const tankByName = new Map(CFG.tanks.map(t => [t.n, t]));
  const state = { lon: -100.39, lat: 25.85, scale: 2600, dpr: 1, w: 0, h: 0, geo: null, data: null, flows: {}, pumps: {}, updated: null, ok: false, selected: null, hover: null, layers: { muni: true, rings: true, sweep: true, pipes: true, flows: true, pumps: true, names: true }, t0: performance.now(), lastFetch: 0 };
  const KM_LAT = 110.57, KM_LON = 111.32 * Math.cos(25.85 * Math.PI / 180);
  const center = (() => { let x = 0, y = 0; for (const t of CFG.tanks) { x += t.lon; y += t.lat; } return [x / CFG.tanks.length, y / CFG.tanks.length]; })();
  const toScreen = (lon, lat) => [state.w / 2 + (lon - state.lon) * state.scale * Math.cos(25.85 * Math.PI / 180), state.h / 2 - (lat - state.lat) * state.scale];
  const toGeo = (x, y) => [state.lon + (x - state.w / 2) / (state.scale * Math.cos(25.85 * Math.PI / 180)), state.lat - (y - state.h / 2) / state.scale];
  const num = v => v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
  const fmt = (v, d = 0) => v === null ? 'N/D' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
  const links = CFG.links.map(l => {
    const pts = [l.s, ...(VIAS[l.s + '|' + l.t] || []), l.t].filter(Boolean).map(n => tankByName.get(n)).filter(Boolean).map(t => [t.lon, t.lat]);
    if (!l.t && pts.length === 1) { const d = l.dir, k = 2.4; pts.push([pts[0][0] + d[0] * k / KM_LON, pts[0][1] + d[1] * k / KM_LAT]); }
    return Object.assign({}, l, { pts, names: [l.s, ...(VIAS[l.s + '|' + l.t] || []), l.t].filter(Boolean) });
  });
  function tankInfo(name) {
    const r = state.data && state.data[name];
    if (!r) return { name, level: null, pct: null, status: state.ok ? 'sin_datos' : 'espera', hour: null, cap: null, trend: null };
    const level = num(r.nivel_m), cap = num(r.capacidad_cm), status = r.estado || 'sin_datos';
    const capM = cap ? cap / 100 : null;
    return { name, level, cap: capM, pct: level !== null && capM ? Math.max(0, Math.min(100, level / capM * 100)) : null, status, hour: r.hora || null, trend: num(r.tendencia_m) };
  }
  const okStatus = s => s === 'actual' || s === 'operando';
  const statusLabel = s => s === 'actual' || s === 'operando' ? 'Operando' : s === 'sin_comunicacion' ? 'Sin comunicación' : s === 'espera' ? 'Esperando datos' : s === 'observacion' ? 'Observación' : 'Sin datos';
  const statusColor = s => s === 'actual' || s === 'operando' ? '#3ddc84' : s === 'sin_comunicacion' ? '#ff5c5c' : s === 'observacion' ? '#ffb347' : '#8a949c';
  function flowValue(k) { const f = state.flows[k]; if (!f) return null; if (f.estado === 'sin_datos' || f.estado === 'sin_comunicacion') return null; return num(f.lps); }
  function linkState(l) {
    if (l.flows.length) {
      let best = null;
      for (const f of l.flows) { const v = flowValue(f.k); if (v !== null && (best === null || v > best)) best = v; }
      return { on: best !== null && best > 0, lps: best };
    }
    const s = tankInfo(l.s);
    if (!okStatus(s.status) || !(s.level > 0)) return { on: false, lps: null };
    if (l.t) { const t = tankInfo(l.t); if (t.status === 'sin_datos' || t.status === 'sin_comunicacion') return { on: false, lps: null }; }
    return { on: true, lps: null };
  }
  function pumpState(g) { const a = state.pumps[g]; if (!Array.isArray(a)) return null; return { on: a.filter(Boolean).length, n: a.length }; }
  function resize() {
    const r = canvas.getBoundingClientRect(); state.dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
    state.w = r.width; state.h = r.height; canvas.width = Math.round(r.width * state.dpr); canvas.height = Math.round(r.height * state.dpr);
  }
  function fit(animate) {
    let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
    for (const t of CFG.tanks) { a = Math.min(a, t.lon); b = Math.max(b, t.lon); c = Math.min(c, t.lat); d = Math.max(d, t.lat); }
    const panel = window.innerWidth > 900 ? $('panel').getBoundingClientRect().width + 24 : 0;
    const cosl = Math.cos(25.85 * Math.PI / 180), padX = 140, padY = 150;
    const sx = (state.w - panel - padX * 2) / ((b - a) * cosl), sy = (state.h - padY * 2) / (d - c);
    const target = { scale: Math.max(800, Math.min(sx, sy)), lon: 0, lat: (c + d) / 2 };
    target.lon = (a + b) / 2 - panel / 2 / (target.scale * cosl);
    if (!animate) { Object.assign(state, target); return; }
    flyTo(target);
  }
  let fly = null;
  function flyTo(target, ms = 900) { fly = { from: { lon: state.lon, lat: state.lat, scale: state.scale }, to: target, t: performance.now(), ms }; }
  function stepFly(now) {
    if (!fly) return; const k = Math.min(1, (now - fly.t) / fly.ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    state.lon = fly.from.lon + (fly.to.lon - fly.from.lon) * e; state.lat = fly.from.lat + (fly.to.lat - fly.from.lat) * e;
    state.scale = Math.exp(Math.log(fly.from.scale) + (Math.log(fly.to.scale) - Math.log(fly.from.scale)) * e); if (k >= 1) fly = null;
  }
  function drawGeo() {
    if (!state.geo || !state.layers.muni) return;
    for (const pass of [0, 1, 2]) for (const m of state.geo) {
      if (m.t !== pass) continue;
      ctx.beginPath();
      for (const ring of m.p) { ring.forEach((c, i) => { const p = toScreen(c[0], c[1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
      ctx.fillStyle = m.t === 2 ? 'rgba(214,190,58,.075)' : m.t === 1 ? 'rgba(120,132,140,.10)' : 'rgba(0,0,0,0)';
      ctx.fill('evenodd'); ctx.lineWidth = m.t === 2 ? 1.4 : 1; ctx.strokeStyle = m.t === 2 ? 'rgba(232,206,72,.55)' : 'rgba(150,160,168,.35)'; ctx.stroke();
    }
    if (!state.layers.names) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const m of state.geo) {
      if (m.t === 0 && state.scale < 1500) continue;
      let big = m.p[0], area = 0; for (const r of m.p) if (r.length > big.length) big = r;
      let x = 0, y = 0; for (const c of big) { x += c[0]; y += c[1]; } x /= big.length; y /= big.length;
      const p = toScreen(x, y); if (p[0] < -50 || p[0] > state.w + 50 || p[1] < -20 || p[1] > state.h + 20) continue;
      ctx.font = (m.t === 2 ? '600 12px' : '500 11px') + ' "Segoe UI",Arial,sans-serif'; ctx.fillStyle = m.t === 2 ? 'rgba(240,222,120,.62)' : 'rgba(180,188,194,.42)';
      ctx.fillText(m.n.toUpperCase(), p[0], p[1]);
    }
    ctx.restore();
  }
  function drawRadar(now) {
    const c = toScreen(center[0], center[1]), pxKm = state.scale / KM_LAT;
    if (state.layers.rings) {
      ctx.save(); ctx.strokeStyle = 'rgba(190,200,206,.16)'; ctx.lineWidth = 1; ctx.fillStyle = 'rgba(190,200,206,.42)'; ctx.font = '500 10px "Segoe UI",Arial'; ctx.textAlign = 'left';
      for (let km = 5; km <= 40; km += 5) { const r = km * pxKm; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.stroke(); ctx.fillText(km + ' km', c[0] + r * .707 + 4, c[1] - r * .707 - 4); }
      ctx.beginPath(); ctx.moveTo(c[0] - 40 * pxKm, c[1]); ctx.lineTo(c[0] + 40 * pxKm, c[1]); ctx.moveTo(c[0], c[1] - 40 * pxKm); ctx.lineTo(c[0], c[1] + 40 * pxKm); ctx.stroke();
      ctx.restore();
    }
    if (state.layers.sweep) {
      const a = ((now - state.t0) / 1000 * .55) % (Math.PI * 2), R = 40 * pxKm;
      ctx.save();
      if (ctx.createConicGradient) {
        const g = ctx.createConicGradient(a - .9, c[0], c[1]); g.addColorStop(0, 'rgba(90,230,160,0)'); g.addColorStop(.143, 'rgba(90,230,160,.13)'); g.addColorStop(.1432, 'rgba(90,230,160,0)'); g.addColorStop(1, 'rgba(90,230,160,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.arc(c[0], c[1], R, a - .9, a); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(160,255,200,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R); ctx.stroke();
      ctx.restore();
    }
  }
  function pathScreen(l) { return l.pts.map(p => toScreen(p[0], p[1])); }
  function pointAt(pts, t) {
    let total = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    let target = total * t; for (let i = 0; i < seg.length; i++) { if (target <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, target / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } target -= seg[i]; }
    return [pts[0][0], pts[0][1], 0];
  }
  function drawLinks(now) {
    if (!state.layers.pipes) return;
    const z = Math.max(.7, Math.min(1.6, state.scale / 2600));
    for (const l of links) {
      if (l.pts.length < 2) continue;
      const pts = pathScreen(l), st = linkState(l);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = 'rgba(10,14,18,.85)'; ctx.lineWidth = 9 * z; ctx.stroke();
      if (st.on) {
        ctx.strokeStyle = 'rgba(40,150,255,.30)'; ctx.lineWidth = 9 * z; ctx.stroke();
        ctx.strokeStyle = '#2f9bff'; ctx.lineWidth = 4 * z; ctx.stroke();
        const speed = st.lps ? Math.min(70, 14 + st.lps / 45) : 22;
        ctx.setLineDash([6 * z, 14 * z]); ctx.lineDashOffset = -(now - state.t0) / 1000 * speed; ctx.strokeStyle = 'rgba(210,240,255,.9)'; ctx.lineWidth = 2 * z; ctx.stroke();
      } else {
        ctx.setLineDash([5 * z, 6 * z]); ctx.strokeStyle = 'rgba(140,150,158,.75)'; ctx.lineWidth = 3 * z; ctx.stroke();
      }
      ctx.restore();
      if (!l.t) {
        const e = pts[pts.length - 1], a = Math.atan2(e[1] - pts[pts.length - 2][1], e[0] - pts[pts.length - 2][0]);
        ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(a); ctx.fillStyle = st.on ? '#2f9bff' : '#8c969e'; ctx.beginPath(); ctx.moveTo(8 * z, 0); ctx.lineTo(-5 * z, -6 * z); ctx.lineTo(-5 * z, 6 * z); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
  }
  const placed = [];
  function measurePill(lines, z) { ctx.save(); const w0 = Math.max(...lines.map((s, i) => { ctx.font = (i ? '500 ' : '700 ') + Math.round((i ? 9 : 11) * z) + 'px "Segoe UI",Arial'; return ctx.measureText(s).width; })); ctx.restore(); return { w: w0 + 16 * z, h: (lines.length > 1 ? 30 : 19) * z }; }
  function place(x, y, lines, color, z, accent, force) {
    const m = measurePill(lines, z), r = { x: x - m.w / 2 - 2, y: y - m.h / 2 - 2, w: m.w + 4, h: m.h + 4 };
    if (!force && placed.some(q => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y)) return null;
    placed.push(r); return pill(x, y, lines, color, z, accent);
  }
  function pill(x, y, lines, color, z, accent) {
    ctx.save(); ctx.font = '700 ' + Math.round(11 * z) + 'px "Segoe UI",Arial'; const w0 = Math.max(...lines.map((s, i) => { ctx.font = (i ? '500 ' : '700 ') + Math.round((i ? 9 : 11) * z) + 'px "Segoe UI",Arial'; return ctx.measureText(s).width; }));
    const w = w0 + 16 * z, h = (lines.length > 1 ? 30 : 19) * z; ctx.fillStyle = 'rgba(20,26,31,.92)'; ctx.strokeStyle = color; ctx.lineWidth = 1.2;
    const r = 5 * z; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h / 2, w, h, r) : ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); ctx.stroke();
    if (accent) { ctx.fillStyle = accent; ctx.fillRect(x - w / 2 + 3 * z, y - h / 2 + 4 * z, 2.5 * z, h - 8 * z); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((s, i) => { ctx.font = (i ? '500 ' : '700 ') + Math.round((i ? 9 : 11) * z) + 'px "Segoe UI",Arial'; ctx.fillStyle = i ? 'rgba(200,212,220,.85)' : '#fff'; ctx.fillText(s, x + 2 * z, y + (lines.length > 1 ? (i ? 7 : -6) * z : 0)); });
    ctx.restore(); return { x: x - w / 2, y: y - h / 2, w, h };
  }
  const hits = [];
  function drawLabels() {
    const z = Math.max(.75, Math.min(1.35, state.scale / 2600));
    const detail = state.scale > 4200;
    if (state.layers.flows) for (const l of links) {
      if (l.pts.length < 2) continue; const pts = pathScreen(l);
      l.flows.forEach((f, i) => {
        const tt = l.flows.length > 1 ? .25 + .5 * i / (l.flows.length - 1) : (l.t ? Math.max(.25, Math.min(.75, f.t)) : .7);
        const p = pointAt(pts, tt), v = flowValue(f.k), on = v !== null && v > 0;
        const side = i % 2 ? -1 : 1, off = 20 * z * side, nx = -Math.sin(p[2]) * off, ny = Math.cos(p[2]) * off;
        const b = place(p[0] + nx, p[1] + ny, detail ? [fmt(v) + (v === null ? '' : ' LPS'), short(f.n)] : [fmt(v) + (v === null ? '' : ' LPS')], on ? 'rgba(60,170,255,.9)' : 'rgba(150,160,168,.7)', z, on ? '#2f9bff' : '#7a848c');
        if (b) hits.push({ type: 'flow', f, v, rect: b });
      });
    }
    if (state.layers.pumps) for (const l of links) {
      if (l.pts.length < 2) continue; const pts = pathScreen(l);
      for (const g of l.pumps) {
        const ps = pumpState(g.g), p = pointAt(pts, Math.max(.15, Math.min(.85, g.t))), on = ps && ps.on > 0;
        const b = place(p[0] - Math.sin(p[2]) * -16 * z, p[1] + Math.cos(p[2]) * -16 * z, ['⚙ ' + (ps ? ps.on + '/' + ps.n : '—')], on ? 'rgba(90,220,120,.85)' : 'rgba(150,160,168,.6)', z * .9, on ? '#3ddc84' : '#7a848c');
        if (b) hits.push({ type: 'pump', g, ps, rect: b });
      }
    }
  }
  function drawTankNames() {
    if (!state.layers.names) return;
    const z = Math.max(.75, Math.min(1.6, state.scale / 2600));
    const order = CFG.tanks.slice().sort((a, b) => (b.n === state.selected) - (a.n === state.selected));
    for (const t of order) {
      const p = toScreen(t.lon, t.lat), info = tankInfo(t.n), col = statusColor(info.status), R = 17 * z;
      let b = null;
      for (const dy of [-R - 15 * z, R + 15 * z]) { b = place(p[0], p[1] + dy, [t.n], col, z * .92, col, t.n === state.selected); if (b) break; }
      if (!b) for (const dx of [1, -1]) { const m = measurePill([t.n], z * .92); b = place(p[0] + dx * (R + m.w / 2 + 6 * z), p[1], [t.n], col, z * .92, col); if (b) break; }
      if (b) hits.push({ type: 'tank', n: t.n, rect: b });
    }
  }
  function short(s) { return s.replace(/^GASTO\s+/i, '').replace(/NUEVA CASTILLA/gi, 'NC').replace(/SANTA ROSA/gi, 'SR').slice(0, 34); }
  function drawTanks(now) {
    const z = Math.max(.75, Math.min(1.6, state.scale / 2600));
    for (const t of CFG.tanks) {
      const p = toScreen(t.lon, t.lat), info = tankInfo(t.n), col = statusColor(info.status), R = 17 * z;
      const sel = state.selected === t.n, hov = state.hover === t.n;
      ctx.save();
      if (!okStatus(info.status) && info.status !== 'espera') { const k = .5 + .5 * Math.sin((now - state.t0) / 300); ctx.beginPath(); ctx.arc(p[0], p[1], R + 6 * z + 4 * k * z, 0, Math.PI * 2); ctx.strokeStyle = info.status === 'sin_comunicacion' ? 'rgba(255,92,92,' + (.35 + .3 * k) + ')' : 'rgba(150,160,168,.35)'; ctx.lineWidth = 2; ctx.stroke(); }
      if (sel || hov) { ctx.beginPath(); ctx.arc(p[0], p[1], R + 9 * z, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, Math.PI * 2); ctx.fillStyle = '#121820'; ctx.fill();
      ctx.lineWidth = 4 * z; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(p[0], p[1], R - 2 * z, 0, Math.PI * 2); ctx.stroke();
      if (info.pct !== null && okStatus(info.status)) { ctx.strokeStyle = info.pct < 25 ? '#ffb347' : '#35a8ff'; ctx.beginPath(); ctx.arc(p[0], p[1], R - 2 * z, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * info.pct / 100); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(p[0] + R * .72, p[1] - R * .72, 4 * z, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#121820'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(10 * z) + 'px "Segoe UI",Arial';
      ctx.fillText(info.level === null || !okStatus(info.status) ? 'N/D' : fmt(info.level, 2), p[0], p[1] - 1 * z);
      ctx.font = '500 ' + Math.round(7.5 * z) + 'px "Segoe UI",Arial'; ctx.fillStyle = 'rgba(200,212,220,.8)'; ctx.fillText(info.pct !== null && okStatus(info.status) ? Math.round(info.pct) + '%' : 'm', p[0], p[1] + 9 * z);
      ctx.restore();
      placed.push({ x: p[0] - R - 3, y: p[1] - R - 3, w: 2 * R + 6, h: 2 * R + 6 });
      hits.push({ type: 'tank', n: t.n, circle: [p[0], p[1], R + 6 * z] });
    }
  }
  function frame(now) {
    stepFly(now);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    const g = ctx.createRadialGradient(state.w * .55, state.h * .45, 50, state.w * .55, state.h * .45, Math.max(state.w, state.h) * .8); g.addColorStop(0, '#22272c'); g.addColorStop(1, '#14171a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, state.w, state.h);
    hits.length = 0;
    placed.length = 0;
    drawGeo(); drawRadar(now); drawLinks(now); drawTanks(now); drawTankNames(); drawLabels();
    if (now - state.lastFetch > 10000) load();
    requestAnimationFrame(frame);
  }
  async function load() {
    state.lastFetch = performance.now();
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(DATA_URL + '?t=' + Date.now(), { cache: 'no-store', signal: ctl.signal }); clearTimeout(to);
      const body = await r.json(); if (!body || body.ok !== true) throw new Error('sin datos');
      state.data = body.tanques || {}; state.flows = body.flujos || {}; state.pumps = body.bombas || {}; state.updated = body.consultado || null; state.ok = true;
      $('conn').textContent = 'EN LÍNEA'; $('conn').className = 'conn ok';
    } catch (e) { state.ok = !!state.data; $('conn').textContent = 'SIN CONEXIÓN'; $('conn').className = 'conn bad'; }
    renderPanel();
  }
  function renderPanel() {
    const infos = CFG.tanks.map(t => tankInfo(t.n)), ok = infos.filter(i => okStatus(i.status)), pcts = ok.map(i => i.pct).filter(v => v !== null);
    $('kTanks').textContent = ok.length + ' / ' + infos.length;
    $('kFill').textContent = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) + ' %' : 'N/D';
    const out = flowValue('monterreyv_salida'); $('kFlow').textContent = out === null ? 'N/D' : fmt(out) + ' LPS';
    const alerts = infos.filter(i => !okStatus(i.status)).map(i => ({ n: i.name, s: i.status }));
    for (const l of links) for (const f of l.flows) { const v = flowValue(f.k); if (v === 0) alerts.push({ n: short(f.n), s: 'flujo0', tank: l.s }); }
    $('kAlerts').textContent = alerts.length; $('kAlertsBox').classList.toggle('hot', alerts.length > 0);
    const list = $('tankList'); list.replaceChildren();
    for (const i of infos) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'trow' + (state.selected === i.name ? ' sel' : '');
      const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = statusColor(i.status);
      const nm = document.createElement('span'); nm.className = 'tn'; nm.textContent = i.name;
      const bar = document.createElement('span'); bar.className = 'bar'; const fill = document.createElement('i'); fill.style.width = (okStatus(i.status) && i.pct !== null ? i.pct : 0) + '%'; bar.appendChild(fill);
      const v = document.createElement('span'); v.className = 'tv'; v.textContent = okStatus(i.status) && i.level !== null ? fmt(i.level, 2) + ' m' : 'N/D';
      b.append(dot, nm, bar, v); b.onclick = () => select(i.name, true); list.appendChild(b);
    }
    const al = $('alertList'); al.replaceChildren();
    if (!alerts.length) { const p = document.createElement('div'); p.className = 'empty'; p.textContent = state.ok ? 'Sin alertas activas' : 'Esperando lecturas'; al.appendChild(p); }
    for (const a of alerts) { const b = document.createElement('button'); b.type = 'button'; b.className = 'arow ' + a.s; b.textContent = a.n + ' · ' + (a.s === 'flujo0' ? 'Flujo 0 LPS' : statusLabel(a.s)); b.onclick = () => select(a.tank || a.n, true); al.appendChild(b); }
    $('updated').textContent = state.updated ? 'Lectura: ' + state.updated : '';
    if (state.selected) renderCard();
  }
  function select(name, focus) {
    state.selected = name; const t = tankByName.get(name); if (!t) return;
    if (focus) { const panel = window.innerWidth > 900 ? $('panel').getBoundingClientRect().width / 2 : 0, sc = Math.max(state.scale, 5200); flyTo({ lon: t.lon - panel / (sc * Math.cos(25.85 * Math.PI / 180)), lat: t.lat, scale: sc }); }
    renderCard(); $('card').hidden = false; renderPanel();
  }
  function renderCard() {
    const i = tankInfo(state.selected), c = $('card');
    $('cName').textContent = i.name; $('cState').textContent = statusLabel(i.status); $('cState').style.color = statusColor(i.status);
    $('cLevel').textContent = okStatus(i.status) && i.level !== null ? fmt(i.level, 2) + ' m' : 'N/D';
    $('cPct').textContent = okStatus(i.status) && i.pct !== null ? Math.round(i.pct) + ' %' : 'N/D';
    $('cCap').textContent = i.cap ? fmt(i.cap, 2) + ' m' : 'N/D';
    $('cTrend').textContent = i.trend === null ? 'N/D' : (i.trend > 0 ? '▲ +' : i.trend < 0 ? '▼ ' : '● ') + fmt(i.trend, 2) + ' m';
    $('cHour').textContent = i.hour || 'N/D';
    const fl = $('cFlows'); fl.replaceChildren();
    for (const l of links) { if (!l.names.includes(i.name)) continue; for (const f of l.flows) { const r = document.createElement('div'); r.className = 'crow'; const a = document.createElement('span'); a.textContent = short(f.n); const b = document.createElement('strong'); const v = flowValue(f.k); b.textContent = v === null ? 'N/D' : fmt(v) + ' LPS'; r.append(a, b); fl.appendChild(r); } for (const g of l.pumps) { const ps = pumpState(g.g); const r = document.createElement('div'); r.className = 'crow'; const a = document.createElement('span'); a.textContent = 'Bombas ' + g.g.toLowerCase(); const b = document.createElement('strong'); b.textContent = ps ? ps.on + ' de ' + ps.n : 'N/D'; r.append(a, b); fl.appendChild(r); } }
    fl.hidden = !fl.childElementCount;
  }
  let drag = null, moved = false, pinch = null;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, lon: state.lon, lat: state.lat }; moved = false; fly = null; });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (drag && !pinch) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) moved = true; const cosl = Math.cos(25.85 * Math.PI / 180); state.lon = drag.lon - dx / (state.scale * cosl); state.lat = drag.lat + dy / state.scale; }
    const h = hitTest(x, y); state.hover = h && h.type === 'tank' ? h.n : null; canvas.style.cursor = h ? 'pointer' : drag ? 'grabbing' : 'grab';
  });
  canvas.addEventListener('pointerup', e => { const r = canvas.getBoundingClientRect(); if (!moved) { const h = hitTest(e.clientX - r.left, e.clientY - r.top); if (h && h.type === 'tank') select(h.n, false); else if (h && h.type === 'flow') { const l = links.find(q => q.flows.includes(h.f)); if (l) select(l.s, false); } else if (!h) { $('card').hidden = true; state.selected = null; renderPanel(); } } drag = null; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  const touches = new Map();
  canvas.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }; } }, { passive: true });
  canvas.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) { const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), r = canvas.getBoundingClientRect(); zoomAt((a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top, d / pinch.d); pinch.d = d; } }, { passive: true });
  canvas.addEventListener('touchend', () => { pinch = null; }, { passive: true });
  function zoomAt(x, y, k) { const g = toGeo(x, y); state.scale = Math.max(700, Math.min(60000, state.scale * k)); const g2 = toGeo(x, y); state.lon += g[0] - g2[0]; state.lat += g[1] - g2[1]; fly = null; }
  function hitTest(x, y) {
    for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (h.circle && Math.hypot(x - h.circle[0], y - h.circle[1]) <= h.circle[2]) return h; if (h.rect && x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h; }
    return null;
  }
  $('zin').onclick = () => zoomAt(state.w / 2, state.h / 2, 1.35);
  $('zout').onclick = () => zoomAt(state.w / 2, state.h / 2, 1 / 1.35);
  $('fit').onclick = () => fit(true);
  $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  $('go3d').onclick = () => window.location.assign(VIEW_3D);
  $('cGo3d').onclick = () => window.location.assign(VIEW_3D);
  $('cClose').onclick = () => { $('card').hidden = true; state.selected = null; renderPanel(); };
  $('panelToggle').onclick = () => document.body.classList.toggle('panel-closed');
  document.querySelectorAll('[data-layer]').forEach(b => { b.classList.toggle('on', state.layers[b.dataset.layer]); b.onclick = () => { state.layers[b.dataset.layer] = !state.layers[b.dataset.layer]; b.classList.toggle('on', state.layers[b.dataset.layer]); }; });
  const clockFmt = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Monterrey', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  setInterval(() => { $('clock').textContent = clockFmt.format(new Date()).replace(/\./g, '').toUpperCase(); }, 1000);
  window.addEventListener('resize', () => { resize(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  resize(); fit(false); renderPanel();
  fetch(GEO_URL).then(r => r.json()).then(g => { state.geo = g; }).catch(() => {});
  load(); requestAnimationFrame(frame);
})();
