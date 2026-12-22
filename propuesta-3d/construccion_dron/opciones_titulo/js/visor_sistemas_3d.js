'use strict';

window.VisorSistemas3D = function (options) {
  const { config, state, live, history, select, resetCamera, stopIntro, clearLoop, getAnchor, project, pumpCount, ultra, getFreeMode } = options;
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const panel = $('presentationPanel'), nav = $('mvBar'), tags = $('mvTags'), alerts = $('mvAlerts');
  const directory = $('mvDirectory'), controls = $('controlsPanel'), mode = $('mvModeToggle');
  const data = n => n[5] ? live.get(n[5]) : null;
  const valid = v => (typeof v === 'number' || typeof v === 'string' && v.trim() !== '') && Number.isFinite(Number(v));
  const flowNumber = new Intl.NumberFormat('es-MX',{maximumFractionDigits:2});
  const fmt = (value, digits = 2) => valid(value) ? Number(value).toLocaleString('es-MX', {maximumFractionDigits:digits,minimumFractionDigits:digits}) : '—';
  const unit = u => /^(lps|l\/s)$/i.test(u) ? 'L/s' : u || '';
  const exists = q => q && (valid(q.value) || typeof q.value === 'string' && q.value.trim() !== '');
  const extras = s => Array.isArray(s?.extra) ? s.extra.filter(exists) : [];
  const formatExtra = q => {
    if (!q) return '—';
    const u = unit(q.unit);
    const value = !valid(q.value) ? q.value : ['%','kg/cm²','Mm³','V'].includes(u) ? fmt(q.value) : flowNumber.format(q.value);
    return (value + ' ' + u).trim();
  };
  const typeNames = {tank:'Tanque',reservoir:'Presa',well:'Pozo',pump:'Estación de bombeo',meter:'Medidor',facility:'Instalación'};
  const labels = {com:'Sin comunicación',obs:'Observación',zero:'Flujo 0',stale:'Sin datos',ref:'Referencia',ok:'En línea'};
  let connection = 'loading', layer = 'levels', stamp = '', frameKey = '', dirty = true, lastNotice = '', timer = 0, currentAlert = 0;
  const liveNodes = config.nodes.filter(n => n[5]);
  const alertItems = [];
  const logo = new Image();
  logo.className = 'mv-panorama-logo';
  logo.alt = 'Servicios de Agua y Drenaje de Monterrey';
  logo.onload = () => document.querySelector('.mv-brand-drop')?.replaceWith(logo);
  logo.src = '/Telemetria/imagenes/logo_ayd_telemetria.png';
  const dateFormat = new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',day:'2-digit',month:'short',year:'numeric'});
  const timeFormat = new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  function clock() {
    const now = new Date();
    $('mvDate').textContent = dateFormat.format(now).replace(/\./g,'').toUpperCase();
    $('mvPanoramaClock').textContent = timeFormat.format(now);
    $('mvPanoramaClock').dateTime = now.toISOString();
  }
  clock();
  setInterval(clock,1000);
  const dayModeHtml = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg><span>Modo día</span>';
  const nightModeHtml = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/></svg><span>Modo noche</span>';
  let MV_HISTORY_WINDOW_MS = 60 * 6e4;
  const mvHistoryNumber = new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: 1
  });
  const mvHistoryClock = new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Monterrey'
  });
  const mvHistoryFormatTime = ms => mvHistoryClock.format(new Date(ms));
  function mvHistoryEmpty(plot, message) {
    plot.replaceChildren();
    const el = document.createElement('div');
    el.className = 'mv-dh-empty';
    el.textContent = message;
    plot.appendChild(el);
  }
  function mvHistoryChart(plot, samples, unit, hue) {
    const endTime = Date.now();
    const startTime = endTime - MV_HISTORY_WINDOW_MS;
    const recent = samples.filter(item => Array.isArray(item) && Number.isFinite(item[0]) && Number.isFinite(item[1]) && item[0] >= startTime && item[0] <= endTime + 6e4).sort((a, b) => a[0] - b[0]);
    if (!recent.length) return null;
    const isFlow = hue === 'flow';
    const fmt = v => unit !== 'L/s' ? v.toFixed(2) : mvHistoryNumber.format(v);
    const color = isFlow ? '#4a5560' : '#1d4f91';
    const values = recent.map(point => point[1]);
    const minValue = Math.min(...values), maxValue = Math.max(...values);
    const spread = Math.max(unit !== 'L/s' ? .06 : 3, (maxValue - minValue) * .18);
    const rawLow = Math.max(0, minValue - spread), rawHigh = maxValue + spread;
    const niceStep = span => {
      const raw = span / 4, magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
      const n = raw / magnitude;
      return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * magnitude;
    };
    const step = niceStep(Math.max(rawHigh - rawLow, unit !== 'L/s' ? .04 : 4));
    const low = Math.max(0, Math.floor(rawLow / step + 1e-9) * step), high = Math.max(low + step, Math.ceil(rawHigh / step - 1e-9) * step);
    const decimals = unit !== 'L/s' ? Math.max(1, Math.min(3, (String(+step.toPrecision(4)).split('.')[1] || '').length)) : 0;
    const tickText = v => unit !== 'L/s' ? v.toFixed(decimals) : mvHistoryNumber.format(Math.round(v));
    const ticks = [];
    for (let v = low; v <= high + step * .001; v += step) ticks.push(v);
    const tagText = fmt(recent[recent.length - 1][1]);
    const tagW = Math.round(tagText.length * 6.6 + 14);
    const W = Math.max(200, Math.round(plot.clientWidth || 380)), H = Math.max(128, Math.round(plot.clientHeight || 145));
    const L = Math.max(30, Math.max(...ticks.map(v => tickText(v).length)) * 5.9 + 10), R = tagW + 20, T = 12, B = 21;
    const pw = W - L - R, ph = H - T - B, base = T + ph;
    const xAt = t => L + (t - startTime) / (endTime - startTime) * pw;
    const yAt = v => T + (high - v) / (high - low) * ph;
    const coords = recent.map(point => [xAt(point[0]), yAt(point[1])]);
    const n2 = v => v.toFixed(2);
    const axisFont = 'font-size="10" fill="#5f6f7a" style="font-variant-numeric:tabular-nums"';
    let grid = '';
    for (const v of ticks) {
      const y = yAt(v);
      grid += `<line x1="${n2(L)}" x2="${n2(L + pw)}" y1="${n2(y)}" y2="${n2(y)}" stroke="${Math.abs(y - base) < .5 ? '#c5d0d8' : '#edf1f4'}" stroke-width="1"/>`;
      grid += `<text x="${n2(L - 8)}" y="${n2(y + 3.5)}" text-anchor="end" ${axisFont}>${tickText(v)}</text>`;
    }
    const minuteOptions = [5, 10, 15, 20, 30, 60, 120];
    const maxLabels = Math.max(2, Math.floor(pw / 64));
    const spanMinutes = (endTime - startTime) / 6e4;
    const stepMinutes = minuteOptions.find(m => spanMinutes / m <= maxLabels) || 120;
    const stepMs = stepMinutes * 6e4;
    for (let t = Math.ceil(startTime / stepMs) * stepMs; t <= endTime; t += stepMs) {
      const x = xAt(t);
      if (x < L + 12 || x > L + pw - 12) continue;
      grid += `<line x1="${n2(x)}" x2="${n2(x)}" y1="${n2(base)}" y2="${n2(base + 4)}" stroke="#c5d0d8" stroke-width="1"/>`;
      grid += `<text x="${n2(x)}" y="${H - 5}" text-anchor="middle" ${axisFont}>${mvHistoryFormatTime(t)}</text>`;
    }
    const smoothPath = pts => {
      if (pts.length < 3) return pts.map((p, i) => (i ? 'L' : 'M') + n2(p[0]) + ',' + n2(p[1])).join(' ');
      const count = pts.length, slopes = [], tangents = [];
      for (let i = 0; i < count - 1; i++) slopes.push((pts[i + 1][1] - pts[i][1]) / Math.max(.001, pts[i + 1][0] - pts[i][0]));
      tangents[0] = slopes[0];
      tangents[count - 1] = slopes[count - 2];
      for (let i = 1; i < count - 1; i++) tangents[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
      for (let i = 0; i < count - 1; i++) {
        if (slopes[i] === 0) {
          tangents[i] = 0;
          tangents[i + 1] = 0;
          continue;
        }
        const a = tangents[i] / slopes[i], b = tangents[i + 1] / slopes[i], s = a * a + b * b;
        if (s > 9) {
          const k = 3 / Math.sqrt(s);
          tangents[i] = k * a * slopes[i];
          tangents[i + 1] = k * b * slopes[i];
        }
      }
      let d = 'M' + n2(pts[0][0]) + ',' + n2(pts[0][1]);
      for (let i = 0; i < count - 1; i++) {
        const h = pts[i + 1][0] - pts[i][0];
        d += ' C' + n2(pts[i][0] + h / 3) + ',' + n2(pts[i][1] + tangents[i] * h / 3) + ' ' + n2(pts[i + 1][0] - h / 3) + ',' + n2(pts[i + 1][1] - tangents[i + 1] * h / 3) + ' ' + n2(pts[i + 1][0]) + ',' + n2(pts[i + 1][1]);
      }
      return d;
    };
    let areas = '', strokes = '', segment = [];
    const flush = () => {
      if (!segment.length) return;
      if (segment.length > 1) {
        const path = smoothPath(segment);
        areas += `<path d="${path} L${n2(segment[segment.length - 1][0])},${n2(base)} L${n2(segment[0][0])},${n2(base)} Z" fill="${color}" fill-opacity=".08"/>`;
        strokes += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      } else {
        strokes += `<circle cx="${n2(segment[0][0])}" cy="${n2(segment[0][1])}" r="3" fill="${color}"/>`;
      }
      segment = [];
    };
    for (let i = 0; i < coords.length; i++) {
      if (i && recent[i][0] - recent[i - 1][0] > 20 * 6e4) flush();
      segment.push(coords[i]);
    }
    flush();
    const last = coords[coords.length - 1];
    const tagX = L + pw + 8, tagY = Math.min(base - 9, Math.max(T + 9, last[1]));
    const lastDot = `<line x1="${n2(last[0] + 6)}" x2="${n2(tagX)}" y1="${n2(last[1])}" y2="${n2(tagY)}" stroke="${color}" stroke-width="1" stroke-dasharray="3 2"/><circle cx="${n2(last[0])}" cy="${n2(last[1])}" r="4" fill="${color}" stroke="#ffffff" stroke-width="1.5"/><path d="M${n2(tagX)},${n2(tagY)} l6,-8 h${tagW + 3} v16 h-${tagW + 3} z" fill="${color}"/><text x="${n2(tagX + 7 + tagW / 2)}" y="${n2(tagY + 4)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" style="font-variant-numeric:tabular-nums">${tagText}</text>`;
    plot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="presentation">${grid}${areas}${strokes}${lastDot}<g class="mv-dh-cursor" visibility="hidden"><line x1="0" x2="0" y1="${T}" y2="${base}" stroke="#8795a1" stroke-width="1"/><circle cx="0" cy="0" r="4" fill="#ffffff" stroke="${color}" stroke-width="2"/></g></svg><div class="mv-dh-tooltip" hidden><b></b><span></span></div>`;
    plot.dataset.mvChartSize = W + 'x' + H;
    const svg = plot.querySelector('svg');
    const cursor = svg.querySelector('.mv-dh-cursor');
    const guide = cursor.querySelector('line');
    const circle = cursor.querySelector('circle');
    const tooltip = plot.querySelector('.mv-dh-tooltip');
    const tooltipValue = tooltip.querySelector('b');
    const tooltipTime = tooltip.querySelector('span');
    const hide = () => {
      cursor.setAttribute('visibility', 'hidden');
      tooltip.hidden = true;
    };
    svg.addEventListener('pointermove', event => {
      const bounds = svg.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / Math.max(1, bounds.width) * W;
      if (x < L - 6 || x > L + pw + 6) return hide();
      const selectedTime = startTime + (x - L) / pw * (endTime - startTime);
      let left = 0, right = recent.length - 1;
      while (left < right) {
        const middle = left + right >>> 1;
        if (recent[middle][0] < selectedTime) left = middle + 1; else right = middle;
      }
      let index = left;
      if (index > 0 && Math.abs(recent[index - 1][0] - selectedTime) < Math.abs(recent[index][0] - selectedTime)) index--;
      if (Math.abs(recent[index][0] - selectedTime) > 20 * 6e4) return hide();
      const point = coords[index];
      cursor.setAttribute('visibility', 'visible');
      guide.setAttribute('x1', n2(point[0]));
      guide.setAttribute('x2', n2(point[0]));
      circle.setAttribute('cx', n2(point[0]));
      circle.setAttribute('cy', n2(point[1]));
      tooltipValue.textContent = fmt(recent[index][1]) + ' ' + unit;
      tooltipTime.textContent = mvHistoryFormatTime(recent[index][0]);
      const px = point[0] / W * bounds.width;
      tooltip.style.left = Math.min(bounds.width - 44, Math.max(44, px)) + 'px';
      tooltip.style.top = Math.max(36, point[1] / H * bounds.height) + 'px';
      tooltip.hidden = false;
    });
    svg.addEventListener('pointerleave', hide);
    return {
      count: recent.length,
      latest: recent[recent.length - 1][0],
      latestValue: recent[recent.length - 1][1]
    };
  }
  function pumpMiniature(state) {
    const icon = document.createElement('div');
    icon.className = 'presentation-pump-model';
    const colors = state === true ? {
      base: '#267744',
      baseEdge: '#19542f',
      foot: '#2c7147',
      body: '#39bb61',
      bodyEdge: '#187742',
      middle: '#249b4f',
      stripes: '#27a754',
      bright: '#a9f2bb',
      rail: '#61d885',
      light: '#d3f9dc',
      top: '#57c879',
      topEdge: '#18633a',
      inlet: '#207b46',
      inletEdge: '#155a35',
      core: '#70eb94'
    } : {
      base: '#52616a',
      baseEdge: '#64747f',
      foot: '#8d9ba3',
      body: '#aab4bb',
      bodyEdge: '#64747f',
      middle: '#7d8e98',
      stripes: '#7d8e98',
      bright: '#d9e0e4',
      rail: '#4c5d67',
      light: '#bac4c9',
      top: '#7b8b96',
      topEdge: '#4d5e68',
      inlet: '#6b7e89',
      inletEdge: '#4d5b65',
      core: '#84939c'
    };
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 64" aria-hidden="true" focusable="false">\n <rect x="7" y="56" width="40" height="5" rx="1" fill="${colors.base}"/>\n <rect x="12" y="53" width="31" height="3" fill="${colors.foot}"/>\n <rect x="13" y="16" width="29" height="37" rx="4" fill="${colors.body}" stroke="${colors.bodyEdge}" stroke-width="1.4"/>\n <path d="M16 20h23v6H16zM16 31h23v5H16zM16 41h23v6H16z" fill="${colors.middle}"/>\n <path d="M17 18h5v33h-5zM33 18h5v33h-5z" fill="${colors.bright}" opacity=".8"/>\n <path d="M11 24h33v5H11zM11 45h33v5H11z" fill="${colors.rail}" stroke="${colors.topEdge}" stroke-width=".6"/>\n <rect x="21" y="8" width="13" height="9" rx="2" fill="${colors.top}" stroke="${colors.topEdge}"/>\n <ellipse cx="27" cy="7" rx="11" ry="4.4" fill="${colors.top}" stroke="${colors.topEdge}" stroke-width="1.2"/>\n <ellipse cx="27" cy="7" rx="6" ry="2.2" fill="${colors.topEdge}"/>\n <rect x="41" y="31" width="7" height="15" rx="1.2" fill="${colors.inlet}" stroke="${colors.inletEdge}" stroke-width="1"/>\n <path d="M45 33h2m-2 4h2m-2 4h2" stroke="${colors.light}" stroke-width=".7"/>\n <rect x="13" y="52" width="28" height="2" fill="${colors.baseEdge}"/>\n <rect class="pump-operation-core" x="24.5" y="31" width="5" height="13" rx="1" fill="${colors.core}"/>\n </svg>`;
    return icon;
  }
  function status(n) {
    const s = data(n);
    if (!n[5]) return 'ref';
    if (s?.status === 'sin_comunicacion') return 'com';
    if (!s || !['operando','actual'].includes(s.status)) return 'stale';
    if (s.observation) return 'obs';
    if (n[2] === 'pump' && valid(s.flow) && Number(s.flow) === 0) return 'zero';
    return 'ok';
  }
  function statusText(n) {
    if (!n[5]) return labels.ref;
    return connection === 'error' ? 'Sin conexión' : connection === 'loading' ? 'Conectando…' : labels[status(n)];
  }
  function measure(n, flow = false) {
    const s = data(n), extra = extras(s);
    if (!s || connection==='error' || status(n)==='com' || status(n)==='stale') return flow?'':'—';
    const current = valid(s?.flow) ? {value:s.flow,unit:'L/s',label:n[2] === 'pump' ? 'Flujo de salida' : 'Flujo'} : extra.find(q => unit(q.unit) === 'L/s');
    if (!flow) {
      if (valid(s?.level)) return fmt(s.level) + (n[2] === 'reservoir' ? ' msnm' : ' m');
      const pct = extra.find(q => q.unit === '%');
      if (pct) return formatExtra(pct);
      if (n[2] === 'well' && typeof s?.pumps?.[0]?.on === 'boolean' && status(n) !== 'com') return s.pumps[0].on ? 'Operando' : 'Apagado';
    }
    if (current) return formatExtra(current);
    if (flow) return '';
    const other = extra.find(q => q.unit === 'kg/cm²') || extra[0];
    return other ? formatExtra(other) : '—';
  }
  const rows = config.nodes.map(n => {
    const item = document.createElement('button'), tag = document.createElement('button'), leader = document.createElement('i');
    item.type = tag.type = 'button';
    item.innerHTML = '<span></span><small></small><b></b>';
    tag.innerHTML = '<span class="mv-tag-name"></span><span class="mv-tag-main"><b></b><small></small></span><span class="mv-tag-note"></span>';
    item.firstElementChild.textContent = tag.firstElementChild.textContent = n[1];
    tag.className = 'mv-tag';
    tag.dataset.kind = n[2];
    leader.className = 'mv-tether';
    leader.setAttribute('aria-hidden','true');
    tag.hidden = leader.hidden = true;
    item.onclick = tag.onclick = () => inspect(n[0]);
    $('mvDirectoryList').append(item);
    tags.append(leader,tag);
    return { n, item, tag, leader, anchor:getAnchor(n), rank:0 };
  });
  function mvFormatoLectura(tag) {
    const valor = tag.children[1].firstElementChild;
    const texto = valor.textContent;
    const dato = texto.match(/^([+−-]?[\d.,]+)(\s+(?:m|msnm|L\/s|kg\/cm²|%|m³))$/i);
    if (dato) {
      const unidad = document.createElement('span');
      unidad.className = 'mv-unit';
      unidad.textContent = dato[2];
      valor.replaceChildren(document.createTextNode(dato[1]), unidad);
    }
    tag.classList.toggle('mv-missing', (!texto || texto === '—') && !tag.lastElementChild.hidden);
    tag.classList.toggle('mv-verbal', /^[A-Za-zÁ-ú]/.test(texto));
  }
  function refreshCards() {
    const flows = state.flowNames;
    for (const row of rows) {
      const {n,tag,item} = row, s = data(n), flag = status(n);
      const note = statusText(n), missing = ['com','stale','ref'].includes(flag);
      const val = measure(n,flows), main = tag.children[1], delta = main.lastElementChild;
      const trend = valid(s?.level) && !missing && !flows ? options.trend(history.get(n[5])?.level) : null;
      row.enabled = (state.names || state.levels || flows) && (!flows || !!val || !!n[5] && ['pump','meter','well'].includes(n[2]));
      row.rank = missing && flag !== 'ref' || flag === 'obs' || flag === 'zero' ? 0 : n[2] === 'well' ? 2 : 1;
      item.dataset.status = tag.dataset.status = flag;
      item.children[1].textContent = note + (s?.updated ? ' · ' + s.updated : '');
      item.lastElementChild.textContent = val || measure(n);
      tag.classList.toggle('mv-flow-tag',flows);
      tag.firstElementChild.hidden = !state.names && !flows;
      tag.title = n[1] + ' · ' + note + (s?.updated ? ' · ' + s.updated : '') + ' · Abrir ficha';
      main.hidden = !flows && !state.levels || flag === 'ref';
      main.firstElementChild.textContent = val || '—';
      delta.textContent = Number.isFinite(trend) ? options.trendText(trend).replace(' m','') : '';
      delta.dataset.direction = options.trendDirection(trend) || '';
      const info = missing || state.alerts && flag !== 'ok' ? note : (flows && !val ? 'Sin lectura' : '');
      tag.lastElementChild.textContent = info;
      tag.lastElementChild.hidden = !info;
      mvFormatoLectura(tag);
      row.w = row.h = 0;
    }
    dirty = false;
    frameKey = '';
  }
  const terreno = options.terrain;
  const rangos = (options.ranges||[]).map(([titulo,puntos,angulo])=>{
    const t=document.createElement('span');
    t.className='mv-sierra';
    t.textContent=titulo;
    t.hidden=true;
    tags.prepend(t);
    const rad=(angulo||0)*Math.PI/180;
    t.style.setProperty('--angulo',rad+'rad');
    return {t,rad, puntos:puntos.map(([x,z])=>[x,terreno(x,z)+.55,z])};
  });
  function trasRelieve(p){
    const ojo=options.eye();
    if (!ojo) return false;
    const dx=ojo[0]-p[0],dz=ojo[2]-p[2],dy=ojo[1]-p[1];
    const distancia=Math.hypot(dx,dz);
    if (distancia<2) return false;
    const fin=dy>0?Math.min(.995,(55-p[1])/dy):.995;
    const paso=Math.max(1.15/distancia,fin/145);
    for(let t=paso;t<fin;t+=paso){
      const x=p[0]+dx*t,z=p[2]+dz*t;
      if(Math.abs(x)>198 || Math.abs(z)>143)break;
      if (terreno(x,z)>p[1]+dy*t+.22) return true;
    }
    return false;
  }
  function rotular(mat,w,h,top,bottom,ocupados,area) {
    for(const r of rangos) {
      const t=r.t;
      t.hidden=!state.names||w<580||h<330;
      if (t.hidden) continue;
      const a=Math.abs(Math.cos(r.rad)),b=Math.abs(Math.sin(r.rad));
      const dw=t.offsetWidth,dh=t.offsetHeight;
      const u=(a*dw+b*dh)*.5+4,v=(a*dh+b*dw)*.5+3;
      let lugar=null;
      for (const punto of r.puntos) {
        const pos=project(punto,mat,w,h);
        if (!pos || pos[0]<u+6 || pos[0]>w-u-6 || pos[1]<top+v || pos[1]>bottom-v || trasRelieve(punto)) continue;
        const marco={l:pos[0]-u,r:pos[0]+u,t:pos[1]-v,b:pos[1]+v};
        if (ocupados.some(q=>area(q,marco)>0)) continue;
        lugar=pos;
        ocupados.push(marco);
        break;
      }
      if(lugar) t.style.transform='translate3d('+Math.round(lugar[0])+'px,'+Math.round(lugar[1])+'px,0) translate(-50%,-50%) rotate(var(--angulo))';
      else t.hidden=true;
    }
  }
  function position(mat,w,h,arriba) {
    const compact = w <= 700 || h <= 474, scale = Math.min(1.95,Math.max(compact ? .76 : .82,Math.min(w/1540,h/856)));
    const top = $('mvHeader').getBoundingClientRect().bottom + 7, bottom = nav.getBoundingClientRect().top - 8;
    const occupied = [], bodies = [], visible = [], margin = (state.flowNames ? 4.9 : 6.7) * scale;
    const badge = alerts.getBoundingClientRect();
    if (badge.width && badge.top < bottom) occupied.push({l:badge.left,t:badge.top,r:badge.right,b:badge.bottom});
    tags.dataset.density = state.flowNames ? 'flow' : rows.length>20 ? 'high' : 'normal';
    tags.style.setProperty('--scale',scale);
    for (const row of rows) {
      const {anchor,tag,leader} = row;
      const pos = project(anchor,mat,w,h);
      leader.hidden = true;
      tag.hidden = !arriba || !row.enabled || !pos || pos[0]<0 || pos[0]>w || pos[1]<top-20 || pos[1]>bottom+20 || trasRelieve(anchor);
      if (tag.hidden) continue;
      const [x,y] = pos;
      const radius = Math.max(scale*4,Math.min(scale*46,(row.n[2] === 'well' ? 1.2 : 3.65)*h/pos[2]));
      bodies.push({l:x-radius,t:y-radius*.15,r:x+radius,b:y+radius*1.68});
      visible.push({row,x,y});
    }
    for (const {row} of visible) {
      row.w = row.w || row.tag.offsetWidth;
      row.h = row.h || row.tag.offsetHeight;
    }
    const area=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
    const lista=visible.map(({row,x,y})=>({
      tag:row.tag,leader:row.leader,x,y,w:row.w,h:row.h,rango:row.rank,id:row.n[0],tipo:row.n[2],
      separacion:row.n[2]==='well'?13:18
    }));
    const clave=config.nodes[0][0];
    const normal=w>900 && h>506 && options.vistaNormal() && state.pitch<1.1 && Math.abs(state.yaw-1.6)<.19;
    if(normal) {
      const porId=new Map(lista.map(c=>[c.id,c]));
      const fija=(id,x,y,peso=2.1)=>{
        const p=porId.get(id);
        if(p){p.meta=[x,y];p.peso=peso;}
      };
      const fila=(elementos,cy,centro=null,pasoMin=0)=>{
        const grupo=elementos.slice().sort((a,b)=>a.x-b.x);
        if(!grupo.length)return;
        const medio=centro??(grupo[0].x+grupo[grupo.length-1].x)*.5;
        const paso=Math.max(pasoMin,Math.max(...grupo.map(p=>p.w))+margin*2+3,(grupo[grupo.length-1].x-grupo[0].x)/Math.max(1,grupo.length-1));
        grupo.forEach((p,i)=>fija(p.id,medio+(i-(grupo.length-1)*.5)*paso,cy,3));
      };
      if(clave==='li00') {
        const bombas=lista.filter(p=>/^li0[123]a?$/.test(p.id));
        if(bombas.length) {
          const arriba=Math.min(...bombas.map(p=>p.y))-.066*h;
          const abajo=Math.max(...bombas.map(p=>p.y))+.108*h;
          for(const p of bombas)fija(p.id,p.x,['li03','li02'].includes(p.id)?arriba:abajo,3.3);
        }
        const rom=porId.get('li05'),tan=porId.get('li04a');
        if(rom)fija(rom.id,rom.x-rom.w*.5-29*scale,rom.y-13*scale);
        if(tan)fija(tan.id,tan.x-28*scale,tan.y+h*.105);
      }
      if(clave==='cu00') {
        const a=lista.filter(p=>/^a[0-4]$/.test(p.id)),b=lista.filter(p=>/^b[0-4]$/.test(p.id)),t=lista.filter(p=>/^t[0-4]$/.test(p.id));
        if(a.length)fila(a,Math.min(...a.map(p=>p.y))-h*.065);
        if(b.length) {
          const medio=(b[0].x+b[b.length-1].x)*.5;
          const paso=Math.max(...[...b,...t].map(p=>p.w))+2*margin+10*scale;
          const yb=Math.max(...b.map(p=>p.y))+h*.104;
          fila(b,yb,medio,paso);
          if(t.length)fila(t,yb+Math.max(...[...b,...t].map(p=>p.h))+margin*2+7*scale,medio+paso*.5,paso);
        }
      }
      if(clave==='sa00') {
        const norte=lista.filter(p=>['l1','l2'].includes(p.id));
        if(norte.length)fila(norte,Math.min(...norte.map(p=>p.y))-.076*h);
        const tuneles=lista.filter(p=>['ts','c1','c2'].includes(p.id)).sort((a,b)=>a.y-b.y);
        if(tuneles.length){
          const x=Math.min(...tuneles.map(p=>p.x-p.w*.5))-scale*36;
          const y=(tuneles[0].y+tuneles[tuneles.length-1].y)*.5;
          const paso=Math.max(...tuneles.map(p=>p.h))+margin*2+4;
          tuneles.forEach((p,i)=>fija(p.id,x,y+(i-(tuneles.length-1)*.5)*paso));
        }
        for(const p of lista){
          if(p.id==='a2'||p.id==='pp')fija(p.id,p.x,p.y+h*.104);
          if(p.id==='te')fija(p.id,p.x+p.w*.5+40*scale,p.y+8*scale);
          if(p.id==='a1')fija(p.id,p.x-p.w*.5-28*scale,p.y+48*scale);
        }
      }
      const pozos=lista.filter(p=>p.tipo==='well');
      if(clave==='ba00' && config.nodes[0][5]==='ACUEM001' && pozos.length>8) {
        const izq=pozos.filter(p=>Number(p.id.slice(1))%2).sort((a,b)=>a.x-b.x);
        const der=pozos.filter(p=>!(Number(p.id.slice(1))%2)).sort((a,b)=>a.y-b.y || b.x-a.x);
        const cima=Math.min(...pozos.map(p=>p.y));
        if(izq.length>=5) {
          const x=izq[0].x;
          fila(izq.slice(-5),cima-h*.074,(x+izq[izq.length-1].x)*.5);
          for(const [i,p] of izq.slice(0,-5).entries()) {
            fija(p.id,x-(i===0?44:84)*scale,izq[0].y+scale*(50-i*54),1.48);
          }
        }
        if (der.length>=5) {
          const paso=Math.max(...der.map(p=>p.h))+margin*2+2;
          const extremo=Math.max(...der.map(p=>p.x));
          const arriba=(der[0].y+der[der.length-1].y)*.5-3*paso;
          const lateral=der.filter((p,i)=>i<5 || i%2===0);
          const adentro=der.filter(p=>!lateral.includes(p));
          lateral.forEach((p,i)=>fija(p.id,extremo+scale*(83+Math.min(i,6-i)*9),arriba+i*paso,1.52));
          adentro.forEach((p,i)=>fija(p.id,p.x-91*scale,p.y+scale*(18+i*24),1.28));
        }
      }
      if(clave==='ba00' && config.nodes[0][5]==='BATOTAL'){
        for(const p of pozos) {
          const k=Number(p.id.slice(1)),signo=[0,1,4,5,7,9,11,13,15,17].includes(k)?-1:1;
          fija(p.id,p.x+signo*scale*14,p.y+signo*scale*56,1.2);
        }
        for(const p of lista.filter(p=>['vp','dt','mo'].includes(p.id)))fija(p.id,p.x,p.y+scale*64);
      }
    }
    mvColocaLecturas(lista,occupied,bodies,{ancho:w,alto:h,arriba:top,abajo:bottom,escala:scale,margen:margin,densa:rows.length>18});
    rotular(mat,w,h,top,bottom,occupied,area);
  }
  function mvColocaLecturas(lista, ocupados, cuerpos, limites) {
    const {ancho, alto, arriba, abajo, escala, margen, densa} = limites;
    const compacto = ancho < 850 || alto < 500;
    const borde = Math.max(4, Math.ceil(margen));
    const visibles = [];
    const cruce = (x,y,a,b,c,d) => (a-x)*(d-y)-(b-y)*(c-x);
    const dentro = (r,x,y,a,b) => {
      if (Math.max(x,a)<=r.l || Math.min(x,a)>=r.r || Math.max(y,b)<=r.t || Math.min(y,b)>=r.b) return false;
      if (x===a || y===b) return true;
      const dx=a-x, dy=b-y;
      const u=(r.l-x)/dx, v=(r.r-x)/dx, s=(r.t-y)/dy, t=(r.b-y)/dy;
      return Math.max(Math.min(u,v),Math.min(s,t),0)<Math.min(Math.max(u,v),Math.max(s,t),1);
    };
    const orden = (a,b) => (a.grupo||0)-(b.grupo||0) || (compacto ? a.rango-b.rango : 0) || a.y-b.y || a.x-b.x;
    lista.sort(orden);
    for (const p of lista) {
      const {x,y,w,h,tag,leader}=p;
      if (w>ancho-borde*2 || h>abajo-arriba) { tag.hidden=true;continue; }
      let elegido=null, costo=Infinity;
      const separacion = Math.max(5,p.separacion*escala);
      const limite = Math.min(Math.max(ancho,alto)*.36,(compacto ? 165 : densa ? 345 : 284)*escala);
      let espacio=margen;
      function prueba(cx,cy,sesgo) {
        const l = Math.round(Math.max(borde,Math.min(ancho-w-borde,cx-w*.5)));
        const t = Math.round(Math.max(arriba,Math.min(abajo-h,cy-h*.5)));
        const ax = Math.max(l,Math.min(l+w,x)), ay=Math.max(t,Math.min(t+h,y));
        const dx = Math.abs(l+w*.5-x), distancia = Math.hypot(ax-x,ay-y);
        if (distancia<Math.max(3,escala*4) || distancia>limite) return;
        let precio=distancia+sesgo*escala+dx*.19;
        if (p.meta) precio+=Math.hypot(l+w*.5-p.meta[0],t+h*.5-p.meta[1])*(p.peso||1.54);
        if (precio>=costo) return;
        const r={l:l-espacio,r:l+w+espacio,t:t-espacio,b:t+h+espacio};
        for(const q of ocupados) if(r.l<q.r && r.r>q.l && r.t<q.b && r.b>q.t)return;
        for(const a of lista) {
          if (a===p)continue;
          if (a.x>r.l && a.x<r.r && a.y>r.t && a.y<r.b) precio+=1700*escala;
          if(distancia>separacion*1.5 && Math.abs(cruce(x,y,ax,ay,a.x,a.y))<distancia*6*escala) {
            const avance=(ax-x)*(a.x-x)+(ay-y)*(a.y-y);
            if(avance>0 && avance<distancia*distancia)precio+=180*escala;
          }
          if(precio>=costo)return;
        }
        for (const q of cuerpos) {
          if(r.l>=q.r || r.r<=q.l || r.t>=q.b || r.b<=q.t)continue;
          const area=(Math.min(q.r,r.r)-Math.max(q.l,r.l))*(Math.min(q.b,r.b)-Math.max(q.t,r.t));
          precio+=(q.peso||290)*escala*area/Math.max(1,Math.min(w*h,(q.r-q.l)*(q.b-q.t)));
          if(precio>=costo)return;
        }
        const caja={l:l-1,r:l+w+1,t:t-1,b:t+h+1};
        for(const q of visibles) {
          if(dentro(q.caja,x,y,ax,ay) || dentro(caja,q.x,q.y,q.ax,q.ay)) precio+=335*escala;
          else if (cruce(x,y,ax,ay,q.x,q.y)*cruce(x,y,ax,ay,q.ax,q.ay)<0 &&
                   cruce(q.x,q.y,q.ax,q.ay,x,y)*cruce(q.x,q.y,q.ax,q.ay,ax,ay)<0) precio+=95*escala;
          if (precio>=costo)return;
        }
        if (precio<costo) {
          elegido={l,t,x,y,r,caja,ax,ay,distancia};
          costo=precio;
        }
      }
      if (p.meta) {
        const [mx,my]=p.meta;
        prueba(mx,my,0);
        for(const s of [-1,1]){
          prueba(mx+s*w*.22,my,2);
          prueba(mx,my+s*h*.42,3);
          prueba(mx+s*w*.52,my,5);
        }
      }
      for(const factor of [0,-.4,.4,-.84,.84]) {
        const m=x+factor*w, sesgo=Math.abs(factor)*7;
        prueba(m,y-separacion-h*.5,sesgo);
        prueba(m,y+separacion+h*.5,sesgo+(p.inferior||18));
        prueba(m,y-separacion-h*1.5-2*margen,sesgo+9);
        if (p.cuerpo) prueba(m,p.cuerpo.b+separacion+h*.5,sesgo+13);
      }
      for (const lado of [-1,1]) {
        const px=x+lado*((p.radio||0)+separacion+w*.5);
        for (const delta of [0,-.55,.55,-1.15,1.15]) prueba(px,y+h*delta,13+Math.abs(delta)*6);
      }
      if (costo>50*escala || !elegido) {
        for(let d=separacion+6*escala;d<=limite && d<costo;d+=Math.max(9*escala,h*.51)) {
          for(let j=0;j<16;j++) {
            const a=j*Math.PI/8;
            prueba(x+Math.cos(a)*(w*.5+d),y+Math.sin(a)*(h*.5+d),10+d*.04/escala);
          }
        }
      }
      if (!elegido) {
        espacio=1;
        for (const q of ocupados) {
          for(const a of [q.l-w*.5-2,q.r+w*.5+2,x]){
            for (const b of [q.t-h*.5-2,q.b+h*.5+2,y]) prueba(a,b,0);
          }
        }
      }
      if (!elegido) {tag.hidden=true;continue;}
      const {l,t,ax,ay,distancia}=elegido;
      ocupados.push(elegido.r);
      visibles.push(elegido);
      tag.style.transform='translate3d('+l+'px,'+t+'px,0)';
      leader.hidden=false;
      leader.style.width=distancia+'px';
      leader.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(ay-y,ax-x)+'rad)';
    }
  }
  const mvPuntosGuia = [[-30, 0, -17], [30, 0, -17], [-30, 0, 17], [30, 0, 17], [0, 0, 0]];
  const mvSeguimiento = { previa: null, instante: 0, movida: 0, quieta: false, presionado: false, colocada: null, medidas: null, vista: null, visible: null };
  $('scene').addEventListener('pointerdown', () => {
    mvSeguimiento.presionado = true;
  });
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, () => {
    mvSeguimiento.presionado = false;
  }, true);
  let mvAgarre = null;
  tags.addEventListener('wheel', e => {
    e.preventDefault();
    $('scene').dispatchEvent(new WheelEvent('wheel', e));
  }, { passive: false });
  tags.addEventListener('pointerdown', e => {
    mvAgarre = e;
  });
  tags.addEventListener('pointermove', e => {
    if (!mvAgarre || !e.buttons || e.pointerId !== mvAgarre.pointerId || Math.hypot(e.clientX - mvAgarre.clientX, e.clientY - mvAgarre.clientY) < 6) return;
    const inicio = mvAgarre;
    mvAgarre = null;
    $('scene').dispatchEvent(new PointerEvent('pointerdown', inicio));
  });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => {
    mvAgarre = null;
  }, true);
  function mvCorrimiento(a, b, w, h) {
    let mayor = 0;
    for (const [x, y, z] of mvPuntosGuia) {
      const pa = a[3] * x + a[7] * y + a[11] * z + a[15], pb = b[3] * x + b[7] * y + b[11] * z + b[15];
      if (pa < 1 && pb < 1) continue;
      if (pa < 1 || pb < 1) return Infinity;
      const dx = (a[0] * x + a[4] * y + a[8] * z + a[12]) / pa - (b[0] * x + b[4] * y + b[8] * z + b[12]) / pb;
      const dy = (a[1] * x + a[5] * y + a[9] * z + a[13]) / pa - (b[1] * x + b[5] * y + b[9] * z + b[13]) / pb;
      mayor = Math.max(mayor, Math.hypot(dx * w * .5, dy * h * .5));
    }
    return mayor;
  }
  function mvCamaraQuieta(matriz, w, h) {
    const s = mvSeguimiento, ahora = performance.now();
    const lapso = Math.max(1, ahora - s.instante) / 1e3;
    if (!s.previa || mvCorrimiento(s.previa, matriz, w, h) / lapso > 1.5 || s.presionado && !s.quieta) s.movida = ahora;
    s.previa = Float32Array.from(matriz);
    s.instante = ahora;
    s.quieta = ahora - s.movida > 170;
    return s.quieta;
  }
  function mvAnotarMedidas(lista) {
    mvSeguimiento.medidas = lista.map(([activa, nodo]) => [!!activa, nodo.offsetWidth, nodo.offsetHeight]);
  }
  function mvMismoAcomodo(lista) {
    const antes = mvSeguimiento.medidas;
    return !!antes && antes.length === lista.length && lista.every(([activa, nodo], i) => {
      const [era, w, h] = antes[i];
      return era === !!activa && (!activa || nodo.hidden || Math.abs(nodo.offsetWidth - w) <= Math.max(6, w * .14) && Math.abs(nodo.offsetHeight - h) <= 3);
    });
  }
  function mvMostrarTarjetas(visible) {
    if (mvSeguimiento.visible === visible) return;
    mvSeguimiento.visible = visible;
    tags.classList.toggle('mv-oculta', !visible);
    tags.inert = !visible;
  }
  function mvCercaDe(yaw, pitch) {
    const giro = Math.atan2(Math.sin(state.yaw - yaw), Math.cos(state.yaw - yaw));
    return state.pitch <= pitch + .06 && Math.abs(giro) < .12;
  }
  function vistaArriba() {
    return !!state.vista && mvCercaDe(state.vista.yaw, state.vista.pitch);
  }
  function draw(mat,w,h,fade) {
    const surface = !state.auto && !getFreeMode() && fade > 0 && (state.levels || state.names || state.flowNames);
    const quieta = mvCamaraQuieta(mat,w,h);
    if (tags.hidden === surface) {
      tags.hidden = !surface;
      frameKey = '';
    }
    if (dirty) refreshCards();
    if (!surface || !quieta || fade < 1) {
      mvMostrarTarjetas(false);
      return surface;
    }
    if (tags.style.opacity) tags.style.opacity = '';
    const arriba = vistaArriba(), key = w+'|'+h+'|'+arriba;
    const lista = () => rows.map(row => [row.enabled,row.tag]);
    if (key !== mvSeguimiento.vista || mvCorrimiento(mvSeguimiento.colocada,mat,w,h) > 3 || !frameKey && !mvMismoAcomodo(lista())) {
      for (const row of rows) if (row.width !== w || row.height !== h) {
        row.width=w; row.height=h; row.w=0; row.h=0;
      }
      position(mat,w,h,arriba);
      mvSeguimiento.colocada = Float32Array.from(mat);
      mvSeguimiento.vista = key;
      mvAnotarMedidas(lista());
    }
    frameKey = key;
    mvMostrarTarjetas(true);
    return true;
  }
  function drawChart(kind,series,u,show) {
    const card = $('mvLn'+kind+'Card');
    card.hidden = !show;
    if (!show) return;
    const plot = $('mvLn'+kind+'Plot'), last = $('mvLn'+kind+'Latest'), count = $('mvLn'+kind+'Count'), time = $('mvLn'+kind+'Time');
    MV_HISTORY_WINDOW_MS = (series || []).filter(p => p[0] >= Date.now() - 36e5).length >= 2 ? 36e5 : 216e5;
    const result = series?.length && mvHistoryChart(plot,series,u,kind.toLowerCase());
    card.querySelector('.mv-dh-card-name').dataset.range = result ? (MV_HISTORY_WINDOW_MS === 36e5 ? '· 1 h' : '· 6 h') : '';
    if (!result) {
      mvHistoryEmpty(plot,'Sin lecturas recientes');
      count.textContent = time.textContent = last.textContent = '';
      return;
    }
    last.textContent = (u === 'L/s' ? flowNumber.format(result.latestValue) : fmt(result.latestValue))+' '+u;
    count.textContent = result.count+' lecturas';
    time.textContent = 'Última '+mvHistoryFormatTime(result.latest);
  }
  function showReadings(n) {
    const s=data(n), flag=status(n), code=n[5], historyItem=history.get(code), reservoir=n[2] === 'reservoir';
    const extra=extras(s), filling=extra.find(q=>q.unit==='%'), storage=extra.find(q=>q.unit==='Mm³');
    const hasLevel=valid(s?.level), hasFlow=valid(s?.flow), trend=hasLevel ? options.trend(historyItem?.level) : null;
    const current = ['ok','zero','obs'].includes(flag), used = new Set();
    const stamp = $('presentationUpdated');
    stamp.textContent=statusText(n)+(s?.updated?' · '+s.updated:'');
    stamp.classList.toggle('warn',flag!=='ok');
    stamp.dataset.status = current ? flag : 'stale';
    const index = options.order.indexOf(n[0]);
    $('presentationCount').textContent = typeNames[n[2]].toUpperCase() + (index<0 ? '' : ' · '+(index+1)+' DE '+options.order.length);
    if ($('presentationName').textContent !== n[1]) $('presentationContent').scrollTop = 0;
    $('presentationName').textContent=n[1];
    const first=$('mvLnV1'), second=$('mvLnV2');
    first.className=second.className='presentation-primary-value';
    let title, value, side, detail;
    if (hasLevel || n[2]==='tank') {
      title=reservoir?'Elevación':hasLevel && !current?'Último nivel':'Nivel actual';
      value=hasLevel?fmt(s.level)+(reservoir?' msnm':' m'):'—';
      if (reservoir && filling) {
        side='Llenado'; detail=formatExtra(filling); used.add(filling);
      } else {
        side='Tendencia'; detail=current&&Number.isFinite(trend)?options.trendText(trend):'—';
        second.classList.add(options.trendDirection(current ? trend : null)||'flat');
      }
    } else if (reservoir && (filling || storage)) {
      title='Llenado'; value=formatExtra(filling);
      side='Almacenamiento'; detail=formatExtra(storage); used.add(filling); used.add(storage);
    } else if (!hasFlow && extra.length) {
      const q=extra[0], r=extra[1];
      title=q.label; value=formatExtra(q); used.add(q);
      if (r) {side=r.label;detail=formatExtra(r);used.add(r);}
    } else {
      title=code ? n[2]==='pump'?'Flujo de salida': 'Flujo' : 'Instalación';
      value=code?(hasFlow?flowNumber.format(s.flow)+' L/s':'—'):'Referencia';
    }
    $('mvLnL1').textContent=title;
    first.textContent=value;
    $('mvLnL2').textContent=side || 'Comunicación';
    second.textContent=detail || (code ? statusText(n) : 'Sin sensor');
    first.classList.toggle('long',value.length>11);
    first.classList.toggle('warn',!current && !!code);
    second.classList.toggle('long',second.textContent.length>12);
    const readings=$('mvLnFlows');
    readings.replaceChildren();
    const addRow = (k,v) => {
      const row=document.createElement('div'), label=document.createElement('span'), b=document.createElement('strong');
      row.className='presentation-flow-row';
      label.textContent=k;
      b.textContent=v;
      b.classList.toggle('stale',!current);
      row.append(label,b);
      readings.append(row);
    };
    if (hasLevel && hasFlow) addRow('Flujo',flowNumber.format(s.flow)+' L/s');
    for (const q of extra) if (!used.has(q)) addRow(q.label,formatExtra(q));
    $('mvLnFlowHead').textContent='Lecturas';
    $('mvLnFlowSec').hidden=!readings.childElementCount;
    $('mvLnLevelName').textContent=reservoir?'ELEVACIÓN':'NIVEL';
    drawChart('Level',historyItem?.level,reservoir?'msnm':'m',!!code && (hasLevel || n[2]==='tank' || !!historyItem?.level?.length));
    drawChart('Flow',historyItem?.flow,'L/s',!!code && (hasFlow || !!historyItem?.flow?.length));
    const list=$('mvLnPumpList'), count=Math.max(pumpCount(n),s?.pumps?.length||0);
    list.replaceChildren();
    $('mvLnPumps').hidden=!count;
    $('mvLnPumpNote').hidden=current || !s?.pumps;
    if (!count) return;
    const grid=document.createElement('div');
    grid.className='presentation-pump-grid mv-pump-count-'+count;
    for (let i=0;i<count;i++) {
      const on=s?.pumps?.[i]?.on;
      const cat=typeof on!=='boolean'?'unknown':on?'on':'off';
      const box=document.createElement('div'), eq=document.createElement('span'), msg=document.createElement('span');
      box.className='presentation-pump-item '+cat;
      eq.className='presentation-pump-item-eq';
      eq.textContent='Equipo '+String(i+1).padStart(2,'0');
      msg.className='presentation-pump-status '+cat;
      msg.textContent=cat==='unknown'?'Sin dato':on?'Operando':'Apagado';
      box.append(pumpMiniature(typeof on==='boolean'?on:null),eq,msg);
      grid.append(box);
    }
    list.append(grid);
  }
  function setMenu(open) {
    controls.classList.toggle('is-open',open);
    controls.setAttribute('aria-hidden',String(!open));
    $('mvMenu').setAttribute('aria-expanded',String(open));
    $('mvMenu').title = open ? 'Ocultar controles' : 'Mostrar controles';
  }
  function setBar(open) {
    const heading = $('mvPanoramaHeading');
    root.classList.toggle('mv-bar-open',open);
    heading.setAttribute('aria-controls','mvBar');
    heading.setAttribute('aria-expanded',String(open));
    heading.title = open ? 'Ocultar opciones' : 'Mostrar opciones';
    if (!open) {
      setMenu(false);
      setDirectory(false);
    }
  }
  function setDirectory(open) {
    directory.hidden = !open;
    $('mvBrowse').setAttribute('aria-expanded',String(open));
    if (open) refreshCards();
  }
  function setAlerts(open) {
    $('mvAlertsPanel').hidden=!open;
    $('mvAlertsToggle').setAttribute('aria-expanded',String(open));
  }
  function close() {
    setMenu(false);
    setAlerts(false);
    setDirectory(false);
  }
  function inspect(id) {
    close();
    clearLoop();
    stopIntro();
    collapse(false);
    select(id);
  }
  function alertButton(n,full) {
    const btn=document.createElement('button'), flag=status(n);
    btn.type='button';
    btn.className=(full?'mv-alert-item ':'mv-alert-line ')+'mv-alert-'+flag;
    btn.innerHTML=full?'<span class="mv-alert-pin"></span><span class="mv-alert-item-body"><span class="mv-alert-item-title"><strong></strong><span></span></span><small></small></span>':'<span class="mv-alert-pin"></span><span class="mv-alert-marquee-copy"><strong></strong><span class="mv-alert-label"></span></span>';
    btn.querySelector('strong').textContent=n[1];
    btn.querySelector('strong').nextElementSibling.textContent=labels[flag];
    if (full) btn.querySelector('small').textContent=[measure(n,flag==='zero'),data(n)?.updated].filter(Boolean).join(' · ');
    btn.title = n[1]+' · '+labels[flag];
    btn.onclick=()=>inspect(n[0]);
    return btn;
  }
  function ticker() {
    clearTimeout(timer);
    const strip=$('mvAlertsTicker');
    if (!alertItems.length) {
      strip.innerHTML='<div class="mv-alerts-normal"><span class="mv-alert-pin"></span><span></span></div>';
      strip.firstElementChild.classList.toggle('is-waiting',connection!=='ready');
      strip.querySelector('span:last-child').textContent=connection==='ready'?'Sin alertas activas':'Sin verificación';
      return;
    }
    currentAlert %= alertItems.length;
    strip.replaceChildren(alertButton(alertItems[currentAlert],false));
    if (alertItems.length>1 && state.alerts) timer=setTimeout(()=>{currentAlert++;ticker();},6000);
  }
  function updateAlerts() {
    alerts.hidden=!state.alerts;
    alertItems.length=0;
    for (const n of liveNodes) if (['com','obs','zero'].includes(status(n))) alertItems.push(n);
    alerts.classList.toggle('has-active-alerts',!!alertItems.length);
    alerts.dataset.severity=alertItems.some(n=>status(n)==='com')?'com':alertItems.length?'obs':'normal';
    $('mvAlertsCount').hidden=!alertItems.length;
    $('mvAlertsCount').textContent=String(alertItems.length);
    $('mvAlertsFreshness').textContent=connection==='ready'?'Revisión · '+stamp:connection==='loading'?'Esperando lecturas':'Sin revisión disponible';
    const list=$('mvAlertsList');
    list.replaceChildren(...alertItems.map(n=>alertButton(n,true)));
    if (!alertItems.length) list.textContent=connection==='ready'?'Sin alertas activas.':'Sin lecturas verificadas.';
    const key=[connection,state.alerts,...alertItems.map(n=>n[0]+status(n))].join('|');
    if (key!==lastNotice) {lastNotice=key;currentAlert=0;ticker();}
    if (!state.alerts) setAlerts(false);
  }
  function receive(ok) {
    const total=liveNodes.length;
    const actual=liveNodes.filter(n=>['ok','obs','zero'].includes(status(n))).length;
    const hasRecords=liveNodes.some(n=>status(n)!=='stale');
    connection=!ok?'error':hasRecords?'ready':'empty';
    stamp=timeFormat.format(new Date());
    const statusBox=$('mvLiveStatus');
    statusBox.dataset.state=connection==='ready'?'ok':'error';
    statusBox.classList.toggle('partial',connection==='ready'&&actual<total);
    statusBox.textContent=!ok?'Sin conexión':hasRecords?actual+'/'+total+' lecturas actuales':'Sin lecturas';
    statusBox.title='Última consulta · '+stamp;
    updateAlerts();
    dirty=true;
    if (state.selected) showReadings(config.nodes.find(n=>n[0]===state.selected));
  }
  function sync() {
    const active=state.auto==='presentation';
    root.classList.toggle('mv-night',state.night);
    root.classList.toggle('mv-inspecting',active);
    root.classList.toggle('mv-alerts-off',!state.alerts);
    mode.title=state.night?'Cambiar a modo día':'Cambiar a modo noche';
    mode.setAttribute('aria-label',mode.title);
    mode.setAttribute('aria-pressed',String(state.night));
    if (mode.dataset.active!==String(state.night)) {
      mode.dataset.active=String(state.night);
      mode.innerHTML=state.night?nightModeHtml:dayModeHtml;
    }
    $('mvClockSlot').hidden=!state.date;
    $('mvDateTimeControlText').textContent='Fecha y hora: '+(state.date?'activadas':'desactivadas');
    document.querySelector('.mv-alerts-control-label').textContent='Alertas: '+(state.alerts?'activadas':'desactivadas');
    for (const b of nav.querySelectorAll('[data-map]')) b.setAttribute('aria-pressed',String(!state.auto && !getFreeMode() && b.dataset.map===layer));
    $('mvTour').setAttribute('aria-pressed',String(active));
    $('mvTour').querySelector('span').textContent=active?'Salir':'Recorrido';
    $('hideInfo').disabled=!active;
    $('hideInfo').textContent=state.showInfo?'Ocultar información':'Mostrar información';
    $('flowSpeed').textContent='Velocidad visual ×'+state.speed;
    for (const [id,on] of Object.entries({spin:state.auto==='spin',around:state.auto==='around',free:getFreeMode(),presentationToggle:active,hideInfo:active && state.showInfo,water:state.water,flowLabelsToggle:state.flowNames,levelsToggle:state.levels,labelsToggle:state.names,alertsToggle:state.alerts,dateToggle:state.date,mvQuality:ultra})) {
      $(id).classList.toggle('active',!!on);
      $(id).setAttribute('aria-pressed',String(!!on));
    }
    dirty=true;
  }
  function choose(key) {
    layer=key;
    state.levels=key==='levels';
    state.flowNames=key==='flows';
    state.names=key!=='landscape';
    sync();
  }
  function collapse(on) {
    panel.classList.toggle('mv-presentation-collapsed',on);
    $('presentationMobileCollapse').textContent=on?'Ampliar':'Reducir';
    $('presentationMobileCollapse').setAttribute('aria-expanded',String(!on));
  }
  function toggleMenu() {
    const open=!controls.classList.contains('is-open');
    close();
    setMenu(open);
  }
  $('mvPanoramaHeading').onclick=()=>setBar(!root.classList.contains('mv-bar-open'));
  $('mvMenu').onclick=$('controlsToggle').onclick=toggleMenu;
  $('mvMax').onclick=()=>$('full').click();
  $('mvBrowse').onclick=()=>{const open=directory.hidden;close();setDirectory(open);};
  $('mvDirectoryClose').onclick=()=>setDirectory(false);
  $('mvAlertsToggle').onclick=()=>{const open=$('mvAlertsPanel').hidden;close();setAlerts(open);};
  $('mvAlertsClose').onclick=()=>setAlerts(false);
  $('mvCloseInspector').onclick=()=>{$('reset').click();};
  $('presentationMobileCollapse').onclick=()=>collapse(!panel.classList.contains('mv-presentation-collapsed'));
  $('mvTour').onclick=()=>{clearLoop();stopIntro();close();$('presentationToggle').click();};
  $('presentationToggle').addEventListener('click',()=>{collapse(false);close();});
  $('mvQuality').textContent='Calidad: '+(ultra?'Ultra':'Estándar');
  $('mvQuality').title='Cambiar la nitidez y recargar la página';
  $('mvQuality').onclick=()=>{
    const u=new URL(location.href);
    u.searchParams.delete('4k');
    u.searchParams.set('calidad',ultra?'std':'ultra');
    try {localStorage.setItem('mvCalidad',ultra?'std':'ultra');} catch {}
    location.replace(u.href);
  };
  for (const b of nav.querySelectorAll('[data-map]')) b.onclick=()=>{
    clearLoop(); stopIntro(); close();
    $('reset').click();
    choose(b.dataset.map);
    if (layer==='landscape') resetCamera(true);
  };
  for (const id of ['reset','top']) $(id).addEventListener('click',()=>{
    close();choose('levels');collapse(false);
  });
  for (const id of ['levelsToggle','flowLabelsToggle','labelsToggle']) $(id).addEventListener('click',()=>{
    layer='custom';sync();
    setTimeout(()=>{
      if ($(id).classList.contains('active') && !state.auto && !getFreeMode() && !vistaArriba()) resetCamera();
    });
  });
  for (const id of ['spin','around','free','mvReplayBuild','full']) $(id).addEventListener('click',close);
  controls.addEventListener('click',e=>{
    if (e.target.closest('button')?.id!=='mvReplayBuild') stopIntro();
  },true);
  document.addEventListener('pointerdown',e=>{
    if (!e.target.closest('#controlsPanel,#mvMenu,#mvPanoramaHeading')) setMenu(false);
    if (!e.target.closest('#mvDirectory,#mvBrowse')) setDirectory(false);
    if (!e.target.closest('#mvAlerts')) setAlerts(false);
  });
  window.addEventListener('keydown',e=>{
    if (e.target?.id === 'mvBusca') return;
    if (e.key==='Escape' && (!directory.hidden || !$('mvAlertsPanel').hidden || controls.classList.contains('is-open'))) {
      close();e.preventDefault();e.stopPropagation();
    }
  },true);
  $('mvModeToggle').onclick=()=>{state.night=!state.night;sync();};
  $('alertsToggle').onclick=()=>{state.alerts=!state.alerts;updateAlerts();sync();};
  $('dateToggle').onclick=()=>{state.date=!state.date;sync();};
  const order=['reset','top','zoomIn','zoomOut','full','spin','spinSpeed','around','mvReplayBuild','free','presentationToggle','hideInfo','water','flowSpeed','flowLabelsToggle','levelsToggle','labelsToggle','alertsToggle','dateToggle','mvQuality','mvRegresarAnilloPanel'];
  for (const id of order) controls.append($(id));
  for (const id of ['spin','mvReplayBuild']) $(id).hidden=true;
  setBar(false);
  state.alerts=false;
  updateAlerts();
  choose('levels');
  return {sync,draw,receive,showReadings,inspect,refresh(){dirty=true;}};
};
