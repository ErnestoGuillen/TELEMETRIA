(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SYSTEMS = [
    { id: 'mina', name: 'Sistema Mina', short: 'MINA', route: '/CHINA3D', url: '/Telemetria/php/china_3d_datos.php', main: { label: 'Acueductos Mina I + II', codes: ['ACUEM001', 'ACUEM002'] } },
    { id: 'ba', name: 'Sistema Buenos Aires', short: 'BUENOS AIRES', route: '/BUENOSAIRES3D', url: '/Telemetria/php/buenosaires_3d_datos.php', main: { label: 'Cisterna Santa Catarina', codes: ['BATOTAL'] } },
    { id: 'santiago', name: 'Sistema Santiago I y II', short: 'SANTIAGO I Y II', route: '/SANTIAGO3D', url: '/Telemetria/php/santiago_3d_datos.php', main: { label: 'Acueductos Santiago I + II', codes: ['ACSI0001', 'ACSII002'] } },
    { id: 'linares', name: 'Sistema Linares', short: 'LINARES', route: '/LINARES3D', url: '/Telemetria/php/linares_3d_datos.php', main: { label: 'Salida PB1 Linares', codes: ['LINPB001'] } },
    { id: 'cuchillo', name: 'Sistema Cuchillo I y II', short: 'CUCHILLO I Y II', route: '/CUCHILLO3D', url: '/Telemetria/php/cuchillo_3d_datos.php', main: { label: 'Salida PB0 China I + II', codes: ['CHIPB000', 'CHIPB200'] } },
    { id: 'mtyv', name: 'Monterrey V', short: 'MONTERREY V', route: '/MTYV3D', url: '/Telemetria/php/monterreyv_3d_datos.php', tanks: true, main: { label: 'Salida Monterrey V', codes: [] } },
    { id: 'anillo', name: 'Anillo de Transferencia', short: 'ANILLO TV', route: '/ANILLOTV3D', url: '/Telemetria/php/anillo_tv_3d_datos.php', tanks: true, main: { label: 'Llenado promedio de tanques', codes: [] } }
  ];
  const ANTES = [-600, 290, 500, 620, 780, 860, 1000, 1130, 1330, 1530, 1720, 2400], AHORA = [-720, 170, 380, 520, 740, 865, 1072, 1238, 1452, 1662, 1862, 2542];
  const abrirCentro = x => {
    let i = 1;
    while (i < ANTES.length - 1 && x > ANTES[i]) i++;
    return AHORA[i - 1] + (x - ANTES[i - 1]) * (AHORA[i] - AHORA[i - 1]) / (ANTES[i] - ANTES[i - 1]);
  };
  const W = (px, py) => [abrirCentro(950 + (px - 760) * 1.21 * (1 + (400 - py) * .0004)), 545 + (py - 400) * 1.364];

  const ST = [];
  const S = (sys, name, type, px, py, code = null, o = {}) => {
    const s = { sys, name, type, px, py, code, ...o };
    ST.push(s);
    return s;
  };
  const PIPES = [];
  const P = (sys, r, pts, src = null, o = {}) => PIPES.push({ sys, r, pts, src, ...o });

  const MINA_W = [['Pozo 1', 'PMINA001'], ['Pozo 4', 'PMINA004'], ['Pozo 5', 'PMINA005'], ['Pozo 7', 'PMINA007'], ['Pozo 8', 'PMINA008'], ['Pozo 9', 'PMINA009'], ['Pozo 10', 'PMINA010'], ['Pozo 12', 'PMINA012'], ['Pozo 14', 'PMINA014'], ['Pozo 15', 'PMINA015'], ['Pozo 16', 'PMINA016'], ['Pozo 17', 'PMINA017'], ['Pozo 18', 'PMINA018'], ['Pozo 19', 'PMINA019'], ['Pozo 20', 'PMINA020'], ['Pozo 21', 'PMINA021'], ['Pozo 23', 'PMINA023'], ['Pozo 24', 'PMINA024'], ['Pozo 27', 'PMINA027']];
  const BA_W = [['Pozo 1', 'BAPZ0001'], ['Pozo 2', 'BAPZ0002'], ['Pozo 4', 'BAPZ0004'], ['Pozo 5', 'BAPZ0005'], ['Pozo 6', 'BAPZ0006'], ['Pozo 8', 'BAPZ0008'], ['Pozo 10', 'BAPZ0010'], ['Pozo 13', 'BAPZ0013'], ['Pozo 14', 'BAPZ0014'], ['Pozo 17', 'BAPZ0017'], ['Pozo 18', 'BAPZ0018'], ['Pozo 19', 'BAPZ0019'], ['Pozo 19 BIS', 'BAPZ019B'], ['Pozo 25', 'BAPZ0025'], ['Pozo 28', 'BAPZ0028'], ['Pozo 30', 'BAPZ0030'], ['Pozo 33', 'BAPZ0033'], ['Pozo 39', 'BAPZ0039'], ['Pozo Galería 4', 'BAPZ0040']];

  const pxAt = (pts, t) => {
    let L = 0;
    const seg = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      seg.push(l);
      L += l;
    }
    let d = t * L;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        const k = Math.min(1, d / seg[i]), a = pts[i], b = pts[i + 1];
        return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], n: [-(b[1] - a[1]) / seg[i], (b[0] - a[0]) / seg[i]] };
      }
      d -= seg[i];
    }
    return { p: pts[pts.length - 1], n: [0, 1] };
  };
  const pxY = (pts, x) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0])) return a[1] + (b[1] - a[1]) * ((x - a[0]) / ((b[0] - a[0]) || 1));
    }
    return pts[0][1];
  };

  const MC1 = [[505, 93], [540, 93], [580, 95], [620, 94], [658, 99], [684, 124]];
  const MC2 = [[505, 109], [545, 111], [590, 110], [630, 110], [656, 116], [672, 130]];
  P('mina', .42, MC1, 'ACUEM001');
  P('mina', .42, MC2, 'ACUEM002');
  MINA_W.forEach(([name, code], i) => {
    const up = i < 10, k = up ? i : i - 10;
    const px = up ? 512 + k * 15 + ((k * 7) % 5) - 2 : 515 + k * 15 + ((k * 5) % 4) - 2, py = up ? 83 + ((k * 3) % 4) : 120 + ((k * 7) % 3);
    S('mina', name, 'well', px, py, code);
    const cy = pxY(up ? MC1 : MC2, px);
    P('mina', .22, [[px, py], [px, cy]], code, { lat: true });
  });
  P('mina', .78, [[684, 124], [690, 150], [688, 200], [690, 250], [694, 300], [697, 340], [700, 400], [701, 440]], 'ACUEM001');
  P('mina', .78, [[672, 130], [673, 170], [676, 210], [680, 260], [683, 300], [684, 330], [676, 360], [662, 381], [650, 384]], 'ACUEM002');
  S('mina', 'El Carmen Mina I', 'facility', 702, 110, 'SPECMN01');
  S('mina', 'El Carmen Mina II', 'facility', 646, 128, 'SPECMN02');
  S('mina', 'Acueducto Mina I', 'meter', 699, 162, 'ACUEM001');
  S('mina', 'Acueducto Mina II', 'meter', 664, 180, 'ACUEM002');

  const BAP = [[168, 594], [186, 583], [201, 570], [213, 553], [226, 537], [240, 525], [256, 518], [270, 519], [280, 502], [277, 478], [285, 456], [294, 432], [306, 411], [322, 399], [345, 389], [372, 375], [394, 362], [405, 356]];
  P('ba', .5, BAP, 'BATOTAL');
  BA_W.forEach(([name, code], i) => {
    const q = pxAt(BAP, .015 + i * .043), side = i % 2 ? 1 : -1;
    const px = q.p[0] + q.n[0] * 9 * side, py = q.p[1] + q.n[1] * 9 * side;
    S('ba', name, 'well', px, py, code);
    P('ba', .22, [[px, py], q.p], code, { lat: true });
  });
  S('ba', 'Cisterna Santa Catarina', 'facility', 410, 347, 'BATOTAL');
  S('ba', 'Morteros', 'facility', 482, 385, 'BACEM001');
  S('ba', 'Parshall Huasteca', 'facility', 366, 432, 'PAHU0001');
  S('ba', 'Daltile', 'meter', 452, 387, 'MMDT001');
  S('ba', 'Horcones', 'meter', 520, 367, 'MMH001');
  S('ba', 'Las Quintas', 'meter', 446, 441, 'MAFLSC02');
  S('ba', 'Valle Poniente', 'meter', 520, 448, 'VALLEP01');
  P('ba', .7, [[412, 357], [424, 372], [425, 400]], 'BATOTAL');
  P('ba', .7, [[425, 400], [455, 396], [476, 389]], 'BACEM001');
  P('ba', .7, [[488, 386], [520, 379], [567, 372]], 'BACEM001');
  P('ba', .6, [[425, 400], [425, 420], [460, 428], [486, 440]], 'MAFLSC02');
  P('ba', .55, [[460, 428], [505, 438], [527, 456]], 'VALLEP01');
  P('ba', .55, [[505, 438], [530, 436], [551, 435]], 'VALLEP01');
  P('ba', .5, [[374, 430], [400, 422], [425, 420]], 'PAHU0001');

  S('santiago', 'P.P. La Boca', 'facility', 698, 582, 'PPLBOCA');
  S('santiago', 'Presa La Boca', 'reservoir', 750, 576, 'PRESALB');
  S('santiago', 'Acueducto Santiago I', 'meter', 629, 497, 'ACSI0001');
  S('santiago', 'Acueducto Santiago II', 'meter', 645, 552, 'ACSII002');
  S('santiago', 'Llegada Santiago 1 (Satélite)', 'meter', 640, 426, 'ACSI0002');
  S('santiago', 'Llegada Santiago 2 (Contry)', 'meter', 668, 471, 'ACSII001');
  S('santiago', 'Tercera Estación', 'tank', 656, 640, 'EST30001');
  S('santiago', 'Manantial La Estanzuela', 'facility', 515, 562, 'PEST0001');
  S('santiago', 'Túnel San Francisco', 'facility', 562, 622, 'TSFCO001');
  S('santiago', 'Túnel Cola de Caballo II', 'facility', 496, 666, 'TCDC0002');
  S('santiago', 'Túnel Cola de Caballo I', 'facility', 471, 691, 'TCDC0001');
  P('santiago', .8, [[620, 718], [620, 640], [620, 590], [620, 565], [620, 497], [620, 420], [640, 418], [662, 414]], 'ACSI0001');
  P('santiago', .8, [[636, 590], [636, 555], [636, 532], [636, 462], [668, 462], [712, 462]], 'ACSII002');
  P('santiago', .8, [[690, 590], [636, 590]], 'PPLBOCA');
  P('santiago', .8, [[636, 590], [620, 590]], 'PPLBOCA');
  P('santiago', .8, [[748, 581], [712, 584]], 'PPLBOCA');
  P('santiago', .5, [[518, 565], [620, 565]], 'PEST0001');
  P('santiago', .5, [[572, 624], [600, 628], [620, 630]], 'TSFCO001');
  P('santiago', .5, [[503, 668], [550, 668], [600, 690], [620, 700]], 'TCDC0002');
  P('santiago', .5, [[480, 692], [550, 705], [600, 714], [620, 718]], 'TCDC0001');
  P('santiago', .5, [[620, 640], [648, 640]], 'EST30001');

  S('linares', 'Presa Cerro Prieto', 'reservoir', 1172, 690, 'PRESACP');
  S('linares', 'PB1 Linares', 'pump', 1160, 652, 'LINPB001');
  S('linares', 'PB2 Linares', 'pump', 1100, 647, 'LINPB002');
  S('linares', 'PB2A Linares', 'pump', 1037, 641, 'LINPB02A');
  S('linares', 'PB3 Linares', 'pump', 972, 634, 'LINPB003');
  S('linares', 'T. Garrapatas', 'tank', 905, 603, 'TGRP0001');
  S('linares', 'Rompedor de Cargas', 'facility', 872, 579, 'ROMPE001');
  S('linares', 'PB4 Linares', 'pump', 818, 539, 'LINPB004');
  P('linares', .8, [[1172, 690], [1168, 676], [1160, 664], [1100, 659], [1037, 653], [972, 645], [935, 624], [905, 612], [885, 596], [872, 580], [845, 560], [822, 547]], 'LINPB001');
  P('linares', .8, [[822, 547], [838, 532], [845, 505], [850, 480], [858, 462]], 'LINPB004');
  P('linares', .6, [[762, 562], [790, 556], [814, 549]], 'LINPB004');
  P('linares', .6, [[816, 556], [790, 575], [764, 580]]);

  S('cuchillo', 'Presa El Cuchillo', 'reservoir', 1268, 533, 'PRESACU');
  const CH1 = [['PB0 China', 1252, 'CHIPB000'], ['PB1 China', 1175, 'CHIPB001'], ['PB2 China', 1090, 'CHIPB002'], ['PB3 China', 1007, 'CHIPB003'], ['PB4 China', 950, 'CHIPB004']];
  for (const [n, x, c] of CH1) S('cuchillo', n, 'pump', x, 505, c);
  const CH2 = [['PB0 China 2', 1220, 550, 'CHIPB200', 'TS0 China 2', null], ['PB1 China 2', 1135, 551, 'CHIPB201', 'TS1 China 2', 'TSACII01'], ['PB2 China 2', 1050, 551, 'CHIPB202', 'TS2 China 2', 'TSACII02'], ['PB3 China 2', 985, 546, 'CHIPB203', 'TS3 China 2', 'TSACII03'], ['PB4 China 2', 920, 539, 'CHIPB204', 'TS4 China 2', 'TSACII04']];
  for (const [n, x, y, c, tn, tc] of CH2) {
    S('cuchillo', n, 'pump', x, y, c);
    S('cuchillo', tn, 'tank', x + 21, y - 4, tc, { small: true });
  }
  S('cuchillo', 'P.P. San Roque', 'facility', 862, 452, 'PBSRQ005');
  P('cuchillo', .8, [[1272, 532], [1262, 516], [1252, 515], [1175, 516], [1090, 516], [1007, 516], [950, 514], [905, 507], [882, 493], [868, 470]], 'CHIPB000');
  P('cuchillo', .8, [[1252, 568], [1234, 561], [1135, 561], [1050, 561], [985, 556], [920, 549], [886, 547], [872, 521], [864, 478]], 'CHIPB200');
  P('cuchillo', .8, [[874, 455], [915, 452]], 'PBSRQ005');

  S('mtyv', 'PB5', 'facility', 944, 446, null, { big: true });
  P('mtyv', .95, [[932, 466], [932, 478], [1085, 478], [990, 302], [902, 268]]);
  const MT = [['García II', 350, 177, 'GARCÍA 2'], ['García I', 390, 186, 'GARCÍA 1'], ['Fraile II', 432, 191, 'FRAILE 2'], ['Fraile I', 500, 191, 'FRAILE 1'], ['Alianza Real', 555, 191, 'ALIANZA REAL'], ['Nva. Castilla AMP', 645, 196, 'NUEVA CASTILLA / AMP'], ['Nva. Castilla II', 746, 189, 'CIRCULAR'], ['Nva. Castilla I', 715, 236, 'NUEVA CASTILLA 1', 'rect'], ['Nva. Castilla II Rect.', 836, 226, 'RECTANGULAR', 'rect'], ['Santa Rosa', 898, 264, 'SANTA ROSA 2'], ['Fraile III', 470, 180, 'FRAILE 3'], ['Fraile IV', 434, 171, 'FRAILE 4'], ['Fraile V', 398, 164, 'FRAILE 5'], ['La Cruz', 306, 167, 'LA CRUZ']];
  for (const [n, x, y, c, sh] of MT) S('mtyv', n, 'mtank', x, y, c, { shape: sh || 'cyl' });
  const SK = [['GARCÍA 1 → GARCÍA 2', 'Bombeo García I → García II', 371, 195, 4], ['FRAILE 2 → GARCÍA 1', 'Bombeo Fraile II → García I', 412, 206, 4], ['FRAILE 1 → FRAILE 3', 'Bombeo Fraile I → Fraile III', 470, 207, 4], ['BOMB. REAL DE MINAS', 'Bombeo Real de Minas', 520, 210, 1], ['ENTRADA ALIANZA REAL', 'Entrada Alianza Real', 540, 178, 5], ['ALIANZA REAL → NUEVA CASTILLA AMP', 'Bombeo Alianza Real → Nva. Castilla AMP', 588, 211, 6], ['BOMB. MITRAS PONIENTE', 'Bombeo Mitras Poniente', 465, 222, 2], ['NUEVA CASTILLA AMP → RECTANGULAR', 'Bombeo Nva. Castilla AMP → Rect.', 662, 212, 6], ['RECTANGULAR → SANTA ROSA 2', 'Bombeo Rect. → Santa Rosa', 870, 260, 6]];
  for (const [c, n, x, y, k] of SK) S('mtyv', n, 'skid', x, y, c, { count: k });
  P('mtyv', .8, [[898, 262], [872, 246], [844, 231]]);
  P('mtyv', .8, [[834, 222], [805, 206], [770, 203], [700, 203], [645, 202], [600, 201], [555, 198], [500, 198], [432, 197], [392, 189], [352, 179]]);
  P('mtyv', .6, [[826, 232], [790, 235], [724, 236]]);
  P('mtyv', .5, [[748, 203], [747, 195]]);
  P('mtyv', .5, [[500, 198], [486, 187], [471, 181]]);
  P('mtyv', .5, [[470, 180], [434, 172], [399, 165]]);
  P('mtyv', .5, [[352, 179], [330, 172], [307, 168]]);
  P('mtyv', .5, [[850, 220], [870, 206], [893, 197]]);
  P('mtyv', .5, [[866, 238], [894, 227], [918, 219]]);
  P('mtyv', .5, [[906, 257], [934, 240], [952, 232]]);

  const AN = [['Escobedo', 717, 261, 'ESCOBEDO'], ['Apodaca', 776, 261, 'APODACA'], ['Cañada', 652, 256, 'CAÑADA'], ['San Nicolás', 652, 290, 'SAN NICOLÁS'], ['Topo Chico', 652, 322, 'TOPO CHICO'], ['San Martín I', 575, 264, 'SAN MARTÍN 1'], ['San Bernabé R', 507, 290, 'SAN BERNABÉ RECTANGULAR'], ['San Bernabé C', 557, 289, 'SAN BERNABÉ CIRCULAR', 'cyl'], ['Penal', 602, 326, 'PENAL'], ['Obispado', 579, 369, 'OBISPADO'], ['Loma Larga', 641, 384, 'LOMA LARGA'], ['Sur', 670, 412, 'SUR', 'cyl'], ['La Silla I', 772, 420, 'LA SILLA 1'], ['Altamira II', 726, 462, 'ALTAMIRA 2'], ['Altamira I', 711, 437, null], ['La Silla I Amp.', 810, 394, null], ['La Silla II', 797, 452, null], ['Juárez', 960, 376, 'JUÁREZ'], ['Arboledas II', 971, 405, 'ARBOLEDAS 2'], ['Arboledas I', 886, 406, null], ['Miguel Alemán', 896, 309, 'MIGUEL ALEMÁN'], ['San Roque I', 877, 374, 'SAN ROQUE OTE'], ['Valle II', 557, 434, 'VALLE 2', 'cyl'], ['Valle IV', 533, 460, 'VALLE 4'], ['San Pedro I', 490, 442, null], ['Estanzuela I', 673, 532, null, 'cyl']];
  for (const [n, x, y, c, sh] of AN) S('anillo', n, 'mtank', x, y, c, { shape: sh || 'rect' });
  S('anillo', 'Pozos Metropolitanos', 'facility', 776, 340, null);
  P('anillo', .7, [[935, 426], [931, 400], [929, 378], [884, 377]]);
  P('anillo', .5, [[929, 378], [954, 377]]);
  P('anillo', .5, [[931, 400], [964, 404]]);
  P('anillo', .5, [[931, 400], [892, 405]]);
  P('anillo', .6, [[575, 262], [575, 245], [588, 222], [604, 203]]);
  P('anillo', .6, [[602, 321], [602, 300], [578, 300], [575, 270]]);
  P('anillo', .6, [[596, 330], [557, 330], [557, 296]]);
  P('anillo', .6, [[552, 292], [513, 292]]);
  P('anillo', .6, [[652, 326], [648, 334], [608, 332]]);
  P('anillo', .6, [[636, 386], [602, 386], [602, 333]]);
  P('anillo', .5, [[602, 370], [585, 370]]);
  P('anillo', .6, [[668, 409], [660, 395], [647, 388]]);
  P('anillo', .5, [[678, 257], [658, 257]]);
  P('anillo', .5, [[680, 290], [658, 290]]);
  P('anillo', .5, [[684, 320], [658, 322]]);
  P('anillo', .5, [[716, 241], [717, 256]]);
  P('anillo', .6, [[770, 263], [723, 263]]);
  P('anillo', .7, [[877, 371], [868, 340], [862, 300], [850, 280], [840, 270], [782, 265]]);
  P('anillo', .5, [[866, 318], [890, 311]]);
  P('anillo', .6, [[873, 378], [816, 393]]);
  P('anillo', .6, [[805, 398], [778, 417]]);
  P('anillo', .5, [[774, 425], [794, 447]]);
  P('anillo', .6, [[767, 421], [734, 426], [702, 440]]);
  P('anillo', .5, [[702, 440], [710, 438]]);
  P('anillo', .6, [[701, 440], [686, 428], [675, 418]]);
  P('anillo', .5, [[782, 346], [800, 366], [807, 389]]);
  P('anillo', .5, [[636, 532], [666, 532]]);

  const VALVES = [[412, 197], [529, 198], [604, 203], [580, 300], [677, 140], [690, 145], [424, 380], [530, 378], [440, 423], [480, 432], [620, 497], [636, 555], [595, 565], [590, 627], [525, 668], [520, 699], [640, 418], [660, 462], [730, 582], [790, 556], [790, 575], [846, 500], [870, 476], [992, 305], [931, 410], [1040, 478], [948, 515], [948, 549], [1212, 516], [1200, 561], [905, 377], [862, 318], [612, 330], [880, 245], [960, 627], [1060, 636]];
  const LUGARES = [['Sierra Madre<br>Oriental', 200, 470], ['Sierra El Fraile', 545, 143], ['Sierra de<br>Las Mitras', 446, 262], ['Cerro<br>Topo Chico', 618, 232], ['Cerro de<br>La Silla', 795, 512]];
  const PRESAS = [['Presa La Boca', 752, 626, 'santiago', 'PRESALB', 'Boca'], ['Presa El Cuchillo', 1345, 600, 'cuchillo', 'PRESACU', 'Cuchillo'], ['Presa Cerro Prieto', 1110, 713, 'linares', 'PRESACP', 'Prieto']];
  const REDES = [['Red a Zuazua', 905, 190], ['Red a Ciénega de Flores', 940, 212], ['Red a Pesquería', 968, 226]];
  const FONDO = {x: -240, y: -135, w: 2400, h: 1350};
  const raiz = document.documentElement, mapa = $('mapa'), fondo = $('fondo'), relleno = $('relleno'), tarjetas = $('tarjetas'), guias = $('guias');
  const red = $('red').getContext('2d'), piezas = $('piezas').getContext('2d'), agua = $('agua').getContext('2d');
  const leer = (k, d) => { try { const v = localStorage.getItem('redSistemas.' + k); return v === null ? d : v === '1'; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem('redSistemas.' + k, v ? '1' : '0'); } catch { } };
  const ver = {agua: true, nombres: true, niveles: true, flujos: true, pozos: true, resumen: true, acotaciones: true, alertas: false, noche: leer('noche', false)};
  const num = (v, d = 0) => Number(v).toLocaleString('es-MX', {minimumFractionDigits: d, maximumFractionDigits: d});
  const es = v => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
  const zonas = SYSTEMS.map(s => ({...s, datos: null, ok: null, visto: 0}));
  const Z = Object.fromEntries(zonas.map(z => [z.id, z]));
  const puntos = ST.map(s => { const w = W(s.px, s.py); return {...s, z: Z[s.sys], x: w[0], y: w[1], r: {}}; });
  const tubos = PIPES.map(p => ({...p, q: p.pts.map(a => W(a[0], a[1]))}));
  let foco = null, ancho = 0, alto = 0, dpr = 1, k0 = 1, k = 1, ox = 0, oy = 0, caminoAgua = null;

  function lectura(s) {
    const d = s.z.datos;
    if (!d || !s.code) return {estado: 'sin_datos'};
    if (s.type === 'skid') return {estado: 'sin_datos', bombas: d.bombas && d.bombas[s.code] || null};
    if (s.type === 'mtank') {
      const t = d.tanques && d.tanques[s.code];
      if (!t) return {estado: 'sin_datos'};
      const cap = t.capacidad_cm ? t.capacidad_cm / 100 : 8;
      return {estado: t.estado, nivel: es(t.nivel_m) ? +t.nivel_m : null, parte: es(t.nivel_m) ? t.nivel_m / cap : null, tendencia: t.tendencia_m, hora: t.hora};
    }
    const i = d.items && d.items[s.code];
    if (!i) return {estado: 'sin_datos'};
    const max = i.maximum > 0 ? i.maximum : s.type === 'tank' ? 6 : 0, p = (i.extra || []).find(e => e.unit === '%');
    return {estado: i.status, flujo: es(i.flow) ? +i.flow : null, nivel: es(i.level) ? +i.level : null, parte: es(i.level) && max ? i.level / max : null, hora: i.updated, bombas: i.pumps ? i.pumps.map(b => !!b.on) : null, pct: p && es(p.value) ? +p.value : null};
  }
  function promedio(z) {
    const v = puntos.filter(s => s.z === z && s.type === 'mtank' && s.r.parte != null).map(s => Math.min(1, Math.max(0, s.r.parte)));
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length * 100 : null;
  }
  function principal(z) {
    if (!z.datos) return null;
    if (z.id === 'anillo') return promedio(z);
    if (z.id === 'mtyv') { const f = z.datos.flujos && z.datos.flujos.monterreyv_salida; return f && es(f.lps) ? +f.lps : null; }
    const v = z.main.codes.map(c => z.datos.items && z.datos.items[c]).filter(i => i && es(i.flow)).map(i => +i.flow);
    return v.length ? v.reduce((a, b) => a + b, 0) : null;
  }
  const fallas = z => puntos.filter(s => s.z === z && s.code && s.type !== 'skid' && s.r.estado === 'sin_comunicacion');

  function trazo(c, q, r = 10) {
    c.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++) {
      const m = Math.min(r, Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) / 2, Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) / 2);
      c.arcTo(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], m * 1.4);
    }
    const f = q[q.length - 1];
    c.lineTo(f[0], f[1]);
  }
  const apagado = s => foco && s !== foco;
  const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); };
  function sombra(c, f) { c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 5 * k * dpr; c.shadowOffsetX = 2.4 * k * dpr; c.shadowOffsetY = 2.8 * k * dpr; f(); c.restore(); }
  function flecha(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-4.4, -5.6); c.lineTo(5.6, 0); c.lineTo(-4.4, 5.6); c.lineTo(-2, 0); c.closePath();
    c.fillStyle = '#fff'; c.strokeStyle = '#0b3a5c'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore();
  }
  function lamina(c, x, y, r) {
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.15);
    g.addColorStop(0, '#6fd0ff'); g.addColorStop(.55, '#1f8fd8'); g.addColorStop(1, '#0a5796'); return g;
  }
  function tanque(c, s) {
    const f = s.r.parte == null ? null : Math.min(1, Math.max(.02, s.r.parte)), redondo = s.shape === 'cyl' || s.type === 'tank', R = s.small ? 6.5 : 12.5;
    if (redondo) {
      sombra(c, () => { c.beginPath(); c.arc(s.x, s.y, R + 1.6, 0, 7); c.fillStyle = '#dfe6ea'; c.fill(); });
      c.beginPath(); c.arc(s.x, s.y, R - 2.4, 0, 7); c.fillStyle = f == null ? '#8b9ba6' : lamina(c, s.x, s.y, R); c.fill();
      c.lineWidth = s.small ? 2 : 3.2; c.strokeStyle = '#26394a'; c.beginPath(); c.arc(s.x, s.y, R - .4, 0, 7); c.stroke();
      if (f != null) { c.strokeStyle = '#43d3ff'; c.lineCap = 'butt'; c.beginPath(); c.arc(s.x, s.y, R - .4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); c.stroke(); }
      return;
    }
    const w = 29, h = 21;
    sombra(c, () => { caja(c, s.x, s.y, w, h, 2.5); c.fillStyle = '#dfe6ea'; c.fill(); });
    caja(c, s.x, s.y - 1.8, w - 5, h - 8.6, 1.2); c.fillStyle = f == null ? '#8b9ba6' : lamina(c, s.x, s.y, 13); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .9; c.beginPath(); c.moveTo(s.x, s.y - 7.8); c.lineTo(s.x, s.y + 4); c.stroke();
    c.fillStyle = '#26394a'; c.fillRect(s.x - 12, s.y + 5.9, 24, 3);
    if (f != null) { c.fillStyle = '#22b9f2'; c.fillRect(s.x - 12, s.y + 5.9, 24 * f, 3); }
  }
  function techo(c, x, y, w, h, a = '#2f6fa8', b = '#1f4f7e') {
    caja(c, x, y, w, h, 1); c.fillStyle = b; c.fill();
    c.fillStyle = a; c.fillRect(x - w / 2, y - h / 2, w, h / 2);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = .6; c.beginPath();
    for (let i = 3; i < w; i += 3) { c.moveTo(x - w / 2 + i, y - h / 2); c.lineTo(x - w / 2 + i, y + h / 2); } c.stroke();
  }
  function bombeo(c, s) {
    sombra(c, () => { caja(c, s.x, s.y, 39, 28, 2.5); c.fillStyle = '#c9d0d2'; c.fill(); });
    techo(c, s.x, s.y - 4.5, 31, 14);
    const b = s.r.bombas && s.r.bombas.length ? s.r.bombas.slice(0, 7) : [null, null, null, null], p = Math.min(6, 32 / b.length);
    b.forEach((o, i) => { c.beginPath(); c.arc(s.x + (i - (b.length - 1) / 2) * p, s.y + 8.6, 2.1, 0, 7); c.fillStyle = o === null ? '#71828d' : o ? '#1fbf66' : '#e0393d'; c.fill(); c.lineWidth = .7; c.strokeStyle = '#fff'; c.stroke(); });
  }
  function instalacion(c, s) {
    const grande = s.big || /San Roque|La Boca/.test(s.name), w = grande ? 58 : 34, h = grande ? 40 : 24;
    sombra(c, () => { caja(c, s.x, s.y, w, h, 2.5); c.fillStyle = '#c9d0d2'; c.fill(); });
    if (/San Roque|La Boca/.test(s.name)) {
      techo(c, s.x - 14, s.y - 8, 24, 16);
      for (let i = 0; i < 3; i++) { caja(c, s.x + 7 + i * 9.5, s.y - 8, 7.5, 17, 1); c.fillStyle = '#2aa3c4'; c.fill(); c.strokeStyle = '#eef4f6'; c.lineWidth = .8; c.stroke(); }
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s.x - 17 + i * 17, s.y + 10, 6.4, 0, 7); c.fillStyle = '#2791bd'; c.fill(); c.strokeStyle = '#eef4f6'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(s.x - 17 + i * 17 - 6, s.y + 10); c.lineTo(s.x - 17 + i * 17 + 6, s.y + 10); c.stroke(); }
    } else if (s.big) {
      techo(c, s.x + 7, s.y - 4, 36, 24);
      c.beginPath(); c.arc(s.x - 19, s.y - 6, 7.4, 0, 7); c.fillStyle = '#eef3f5'; c.fill(); c.strokeStyle = '#8697a2'; c.lineWidth = 1; c.stroke();
    } else if (/Cisterna|Rompedor/.test(s.name)) {
      c.beginPath(); c.arc(s.x - 7, s.y, 8.6, 0, 7); c.fillStyle = lamina(c, s.x - 7, s.y, 9); c.fill(); c.strokeStyle = '#eef3f5'; c.lineWidth = 1.8; c.stroke(); techo(c, s.x + 9.5, s.y, 11, 15);
    } else if (/Túnel|Manantial/.test(s.name)) {
      c.beginPath(); c.arc(s.x, s.y + 6, 9.5, Math.PI, 0); c.closePath(); c.fillStyle = '#17324a'; c.fill(); c.strokeStyle = '#f0f4f5'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2aa3dc'; c.fillRect(s.x - 5.5, s.y + 2.5, 11, 3.6);
    } else techo(c, s.x, s.y, w - 9, h - 9);
  }
  function pozo(c, s) {
    const on = s.r.flujo > 0, sin = s.r.flujo == null;
    c.beginPath(); c.arc(s.x, s.y, 5.4, 0, 7); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 3 * k * dpr; c.fill(); c.shadowBlur = 0;
    c.beginPath(); c.arc(s.x, s.y, 3.9, 0, 7); c.fillStyle = sin ? '#8796a1' : on ? '#19b562' : '#e23b3f'; c.fill();
  }
  function medidor(c, s) {
    sombra(c, () => { c.beginPath(); c.arc(s.x, s.y, 6.2, 0, 7); c.fillStyle = '#fff'; c.fill(); });
    c.beginPath(); c.arc(s.x, s.y, 4.6, 0, 7); c.fillStyle = '#f6b90f'; c.fill();
    c.strokeStyle = '#2b2300'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(s.x, s.y + .6); c.lineTo(s.x + 2.3, s.y - 2.1); c.stroke();
  }
  function dibujar() {
    const esc = k * dpr;
    for (const l of [red, piezas]) {
      l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, l.canvas.width, l.canvas.height);
      l.setTransform(esc, 0, 0, esc, ox * dpr, oy * dpr);
      l.lineJoin = 'round'; l.lineCap = 'round';
    }
    let c = red;
    const visibles = tubos.filter(p => ver.pozos || !p.lat);
    const pasada = (color, extra, dx = 0, dy = 0) => {
      for (const p of visibles) {
        c.globalAlpha = apagado(p.sys) ? .2 : 1; c.strokeStyle = color; c.lineWidth = Math.max(.8, (p.lat ? 2.4 : 3.6 + p.r * 4.6) + extra);
        c.save(); c.translate(dx, dy); c.beginPath(); trazo(c, p.q); c.stroke(); c.restore();
      }
    };
    pasada('rgba(0,0,0,.30)', 3.4, 2, 2.6); pasada('#eaf3f8', 2.6); pasada('#0c5fa3', .4); pasada('#1d8fe0', -1.7);
    c.globalAlpha = 1;
    c = piezas;
    caminoAgua = new Path2D();
    for (const p of visibles) if (!apagado(p.sys)) trazo(caminoAgua, p.q);
    for (const p of tubos) {
      if (p.lat || apagado(p.sys)) continue;
      const largos = p.q.slice(1).map((b, i) => Math.hypot(b[0] - p.q[i][0], b[1] - p.q[i][1]));
      const i = largos.indexOf(Math.max(...largos));
      largos.forEach((l, j) => { if (l < 62 && (j !== i || l < 34)) return; const n = Math.max(1, Math.round(l / 170)); for (let m = 0; m < n; m++) { const t = (m + .5) / n, a = p.q[j], b = p.q[j + 1]; flecha(c, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])); } });
    }
    for (const s of puntos) {
      if (s.type === 'reservoir' || s.type === 'well' && !ver.pozos) continue;
      c.globalAlpha = apagado(s.sys) ? .28 : 1;
      if (s.type === 'skid') { sombra(c, () => { caja(c, s.x, s.y, 17, 8, 1.5); c.fillStyle = '#c4ccd0'; c.fill(); }); const b = s.r.bombas || Array(s.count).fill(null), v = Array.isArray(b) ? b : Object.values(b); v.slice(0, 6).forEach((o, i, a) => { const on = o && typeof o === 'object' ? o.on ?? o.encendida : o; c.beginPath(); c.arc(s.x + (i - (a.length - 1) / 2) * 2.6, s.y, 1.05, 0, 7); c.fillStyle = on === null || on === undefined ? '#6c7d88' : on ? '#19b562' : '#e23b3f'; c.fill(); }); }
      else ({mtank: tanque, tank: tanque, pump: bombeo, facility: instalacion, well: pozo, meter: medidor})[s.type](c, s);
    }
    c.globalAlpha = 1;
  }

  const etiquetas = puntos.filter(s => !['well', 'skid', 'reservoir'].includes(s.type) && !s.small).map(s => {
    const e = document.createElement('button');
    e.type = 'button'; e.className = 't'; tarjetas.append(e);
    e.onclick = () => abrirFicha(s);
    return {s, e, w: 0, h: 0, x: 0, y: 0, firma: ''};
  });
  const lugar = (html, px, py, clase = '') => { const e = document.createElement('div'), w = W(px, py); e.className = 'lugar ' + clase; e.innerHTML = html; $('lugares').append(e); return {e, x: w[0], y: w[1]}; };
  const lugares = LUGARES.map(l => lugar(l[0], l[1], l[2]));
  const redes = REDES.map(l => lugar(l[0], l[1], l[2], 'red'));
  const presas = PRESAS.map(l => ({...lugar(l[0] + '<b>—</b>', l[1], l[2], 'presa'), z: Z[l[3]], code: l[4], id: l[5]}));

  function contenido() {
    let cambio = false;
    for (const t of etiquetas) {
      const r = t.s.r, mal = r.estado === 'sin_comunicacion', v = [];
      if (ver.niveles && r.nivel != null) v.push('<em>' + num(r.nivel, 2) + '<i>m</i></em>');
      if (ver.flujos && r.flujo != null) v.push('<em class="f">' + num(r.flujo) + '<i>L/s</i></em>');
      const html = (ver.nombres ? '<span>' + t.s.name + '</span>' : '') + (mal && !v.length ? '<small>Sin comunicación</small>' : v.join(''));
      const clase = 't' + (mal ? ' falla' : v.length ? '' : ' solo') + (apagado(t.s.sys) ? ' apagada' : '');
      t.e.hidden = !html;
      if (t.html !== html) { t.html = html; t.e.innerHTML = html; }
      if (t.e.className !== clase) t.e.className = clase;
      const firma = html.replace(/\d/g, '0');
      if (firma !== t.firma) { t.firma = firma; cambio = true; }
    }
    return cambio;
  }

  const LADO = {'Acueducto Mina I': [1, 0], 'Acueducto Mina II': [-1, 0], 'San Nicolás': [1, 0], 'Topo Chico': [1, 0], 'Acueducto Santiago I': [-1, 0], 'Acueducto Santiago II': [1, 0], 'La Cruz': [-1, 0], 'San Roque I': [-1, 0]};
  const muestras = [];
  for (const p of tubos) if (!p.lat) for (let i = 1; i < p.q.length; i++) {
    const a = p.q[i - 1], b = p.q[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7));
    for (let j = 0; j < n; j++) muestras.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
  }
  const medio = s => s.type === 'pump' ? [20, 15] : s.type === 'facility' ? (s.big || /San Roque|La Boca/.test(s.name) ? [30, 21] : [18, 13]) : s.type === 'mtank' || s.type === 'tank' ? (s.small ? [8, 8] : s.shape === 'cyl' || s.type === 'tank' ? [14, 14] : [15, 11]) : s.type === 'skid' ? [9, 5] : [6, 6];
  const cruza = (a, b) => { const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); return w > 0 && h > 0 ? w * h : 0; };
  function acomodar() {
    const T = etiquetas.filter(t => {
      const x = t.s.x * k + ox, y = t.s.y * k + oy, dentro = x > -4 && x < ancho + 4 && y > $('barra').offsetHeight - 4 && y < alto + 4;
      t.e.style.visibility = dentro ? '' : 'hidden';
      return dentro && !t.e.hidden;
    });
    for (const t of T) { t.w = t.e.offsetWidth / k; t.h = t.e.offsetHeight / k; }
    const marco = id => { const e = $(id); if (!e || e.hidden || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return {l: (r.left - ox) / k - 6, t: (r.top - oy) / k - 6, r: (r.right - ox) / k + 6, b: (r.bottom - oy) / k + 6}; };
    const fijos = ['barra', 'resumen', 'acotaciones', 'alertas'].map(marco).filter(Boolean);
    const letreros = [...lugares, ...presas, ...redes].map(l => { const w = l.e.offsetWidth / k / 2 + 3, h = l.e.offsetHeight / k / 2 + 2; return {l: l.x - w, r: l.x + w, t: l.y - h, b: l.y + h}; });
    const cuerpos = puntos.filter(s => s.type !== 'reservoir' && (s.type !== 'well' || ver.pozos)).map(s => { const m = medio(s); return {l: s.x - m[0], r: s.x + m[0], t: s.y - m[1], b: s.y + m[1], s}; });
    const L = -ox / k + 6, D = (ancho - ox) / k - 6, B = (alto - oy) / k - 6;
    for (const t of T) {
      const m = medio(t.s), W2 = t.w / 2, H2 = t.h / 2;
      t.c = [];
      for (const d of [4, 12, 22, 34, 50, 72]) for (let a = 0; a < 16; a++) {
        const u = Math.cos(a * Math.PI / 8), v = Math.sin(a * Math.PI / 8);
        const cx = t.s.x + (Math.abs(u) < .1 ? 0 : Math.sign(u) * Math.min(1, Math.abs(u) * 1.45) * (m[0] + W2 + d)), cy = t.s.y + (Math.abs(v) < .1 ? 0 : Math.sign(v) * Math.min(1, Math.abs(v) * 1.45) * (m[1] + H2 + d));
        const q = {l: cx - W2, r: cx + W2, t: cy - H2, b: cy + H2, x: cx, y: cy};
        let n = d * d * .16 + d * 2.2 + (Math.abs(u) > .1 && Math.abs(v) > .1 ? 9 : 0) + (v > .1 ? 3 : 0);
        const g = LADO[t.s.name];
        if (g && Math.sign(cx - t.s.x) !== g[0]) n += 700;
        if (q.l < L || q.r > D || q.b > B) n += 9000;
        for (const f of fijos) n += cruza(q, f) * 9;
        for (const f of letreros) n += cruza(q, f) * 6;
        for (const f of cuerpos) if (f.s !== t.s) n += cruza(q, f) * (f.s.type === 'skid' ? .7 : f.s.type === 'well' ? 3 : 7);
        const propio = Math.hypot(Math.max(0, Math.abs(cx - t.s.x) - W2 - m[0]), Math.max(0, Math.abs(cy - t.s.y) - H2 - m[1]));
        for (const f of cuerpos) if (f.s !== t.s && f.s.type !== 'skid' && f.s.type !== 'well') {
          const mf = medio(f.s), ajeno = Math.hypot(Math.max(0, Math.abs(cx - f.s.x) - W2 - mf[0]), Math.max(0, Math.abs(cy - f.s.y) - H2 - mf[1]));
          if (ajeno < propio + 7) n += 30 + (propio + 8 - ajeno) * 14;
        }
        for (const p of muestras) if (p[0] > q.l - 3 && p[0] < q.r + 3 && p[1] > q.t - 3 && p[1] < q.b + 3) n += 6;
        q.n = n; t.c.push(q);
      }
      t.p = t.c.reduce((a, b) => b.n < a.n ? b : a);
    }
    const lado = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const enreda = (t, q, o) => lado(t.s, q, o.s) * lado(t.s, q, o.p) < 0 && lado(o.s, o.p, t.s) * lado(o.s, o.p, q) < 0;
    const tapa = (s, q, c) => {
      for (let i = 2; i < 9; i++) { const x = s.x + (q.x - s.x) * i / 10, y = s.y + (q.y - s.y) * i / 10; if (x > c.l && x < c.r && y > c.t && y < c.b && !(x > q.l && x < q.r && y > q.t && y < q.b)) return true; }
      return false;
    };
    const choque = (t, q) => {
      let n = q.n;
      for (const o of T) {
        if (o === t || Math.abs(o.s.x - t.s.x) > 420 || Math.abs(o.s.y - t.s.y) > 260) continue;
        const w = Math.min(q.r, o.p.r) - Math.max(q.l, o.p.l) + 4, h = Math.min(q.b, o.p.b) - Math.max(q.t, o.p.t) + 4;
        if (w > 0 && h > 0) n += 160 + w * h * 5;
        if (enreda(t, q, o)) n += 260;
        if (tapa(t.s, q, o.p)) n += 170;
        if (tapa(o.s, o.p, q)) n += 170;
      }
      return n;
    };
    for (const t of T) { t.c.sort((a, b) => a.n - b.n); t.c.length = Math.min(t.c.length, 44); }
    let semilla = 7, mejor = null, menor = Infinity;
    const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
    const limite = performance.now() + 260;
    for (let intento = 0; intento < 9; intento++) {
      const orden = [...T];
      if (intento) {
        for (let i = 0; i < T.length; i++) T[i].p = mejor[i];
        for (const t of T) if (choque(t, t.p) > t.c[0].n + 40 || azar() < .12) t.p = t.c[Math.floor(azar() * Math.min(14, t.c.length))];
        for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
      }
      for (let v = 0; v < 10; v++) {
        let mov = 0;
        for (const t of orden) { let m = t.p, mn = choque(t, m) - .01; for (const q of t.c) { if (q.n >= mn) break; const n = choque(t, q); if (n < mn) { m = q; mn = n; } } if (m !== t.p) { t.p = m; mov++; } }
        if (!mov) break;
      }
      const suma = T.reduce((n, t) => n + choque(t, t.p) + t.p.n, 0);
      if (suma < menor) { menor = suma; mejor = T.map(t => t.p); }
      if (performance.now() > limite) break;
    }
    T.forEach((t, i) => { t.p = mejor[i]; });
    let lineas = '';
    for (const t of T) {
      t.x = t.p.x; t.y = t.p.y;
      const m = medio(t.s), ax = Math.max(t.p.l, Math.min(t.p.r, t.s.x)), ay = Math.max(t.p.t, Math.min(t.p.b, t.s.y)), dx = ax - t.s.x, dy = ay - t.s.y, d = Math.hypot(dx, dy);
      const borde = Math.min(Math.abs(dx) > .01 ? m[0] / Math.abs(dx) : 9, Math.abs(dy) > .01 ? m[1] / Math.abs(dy) : 9, 1);
      if (!apagado(t.s.sys) && d * (1 - borde) > 9) lineas += 'M' + (ax * k + ox).toFixed(1) + ' ' + (ay * k + oy).toFixed(1) + 'L' + ((t.s.x + dx * borde) * k + ox).toFixed(1) + ' ' + ((t.s.y + dy * borde) * k + oy).toFixed(1);
    }
    guias.innerHTML = lineas ? '<path d="' + lineas + '"/>' : '';
    colocar();
  }
  function colocar() {
    for (const t of etiquetas) if (!t.e.hidden) t.e.style.transform = 'translate(' + Math.round(t.x * k + ox - t.w * k / 2) + 'px,' + Math.round(t.y * k + oy - t.h * k / 2) + 'px)';
  }
  function rotulos() {
    for (const l of [...lugares, ...presas, ...redes]) l.e.style.transform = 'translate(' + (l.x * k + ox).toFixed(1) + 'px,' + (l.y * k + oy).toFixed(1) + 'px) translate(-50%,-50%)';
  }
  const libre = () => k > k0 * 1.001 || FONDO.w * k > ancho * 1.6;
  function vista(x, y, z) {
    k = z; ox = x; oy = y;
    const mx = (FONDO.x + FONDO.w) * k, my = (FONDO.y + FONDO.h) * k;
    if (libre()) { ox = Math.min(-FONDO.x * k, Math.max(ancho - mx, ox)); oy = Math.min(-FONDO.y * k, Math.max(alto - my, oy)); }
    fondo.style.transform = 'translate(' + (ox + FONDO.x * k) + 'px,' + (oy + FONDO.y * k) + 'px) scale(' + k * FONDO.w / 4800 + ')';
    mapa.style.setProperty('--k', Math.min(k, k0 * 1.35).toFixed(4));
  }
  function general() {
    const cab = $('barra').offsetHeight, angosto = ancho < alto * 1.1, z = angosto ? (alto - cab) / 1180 : Math.min(ancho / 1920, (alto - cab) / 1018);
    k0 = z;
    mapa.classList.toggle('corto', FONDO.w * z < ancho || FONDO.h * z < alto);
    vista((ancho - 1920 * z) / 2, cab + (alto - cab - 1018 * z) / 2 - 62 * z, z);
  }
  let espera = 0, cuadro = 0;
  function pintar() { cuadro = 0; dibujar(); rotulos(); }
  function mover() {
    mapa.classList.add('acomodando');
    if (!cuadro) cuadro = requestAnimationFrame(pintar);
    clearTimeout(espera);
    espera = setTimeout(() => { acomodar(); mapa.classList.remove('acomodando'); }, 170);
  }
  function medir() {
    ancho = innerWidth; alto = innerHeight; dpr = Math.min(devicePixelRatio || 1, 3840 / ancho, 2);
    dpr = Math.max(1, dpr);
    for (const c of [red.canvas, agua.canvas, piezas.canvas]) { c.width = Math.round(ancho * dpr); c.height = Math.round(alto * dpr); }
    general(); pintar(); acomodar();
  }
  function acercar(f, x = ancho / 2, y = alto / 2) {
    const z = Math.min(k0 * 5, Math.max(k0, k * f));
    cerrarFicha();
    if (z <= k0 * 1.001) general(); else vista(x - (x - ox) * z / k, y - (y - oy) * z / k, z);
    mover();
  }
  mapa.addEventListener('wheel', e => { e.preventDefault(); acercar(Math.exp(-Math.max(-160, Math.min(160, e.deltaY)) * .0016), e.clientX, e.clientY); }, {passive: false});
  const dedos = new Map();
  let previo = null, arrastro = false;
  mapa.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); arrastro = false; previo = null; cerrar(); });
  addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return;
    const a = dedos.get(e.pointerId), n = [e.clientX, e.clientY];
    if (dedos.size === 2) {
      dedos.set(e.pointerId, n);
      const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (previo) acercar(d / previo, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      previo = d; arrastro = true; return;
    }
    if (!arrastro && Math.hypot(n[0] - a[0], n[1] - a[1]) < 5) return;
    arrastro = true; dedos.set(e.pointerId, n);
    if (!libre()) return;
    mapa.classList.add('moviendo'); cerrarFicha(); vista(ox + n[0] - a[0], oy + n[1] - a[1], k); mover();
  });
  const soltar = e => { dedos.delete(e.pointerId); previo = null; mapa.classList.remove('moviendo'); };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  mapa.addEventListener('click', e => { if (arrastro) { e.stopPropagation(); e.preventDefault(); return; } if (!e.target.closest('.t')) tocar(e.clientX, e.clientY); }, true);
  mapa.addEventListener('dblclick', e => { if (!e.target.closest('.t')) acercar(1.9, e.clientX, e.clientY); });
  function tocar(x, y) {
    const px = (x - ox) / k, py = (y - oy) / k;
    let m = null, d = 18;
    for (const s of puntos) { if (s.type === 'skid' || s.type === 'reservoir') continue; const n = Math.hypot(s.x - px, s.y - py); if (n < d) { d = n; m = s; } }
    if (m) abrirFicha(m); else cerrarFicha();
  }

  const TIPO = {pump: 'Planta de bombeo', tank: 'Tanque', mtank: 'Tanque', facility: 'Instalación', meter: 'Medidor', well: 'Pozo'};
  let actual = null;
  function abrirFicha(s) {
    actual = s;
    const f = $('ficha'), r = s.r, d = [];
    if (r.nivel != null) d.push(['Nivel', num(r.nivel, 2) + ' m']);
    if (r.parte != null) d.push(['Llenado', num(Math.min(1, r.parte) * 100) + ' %']);
    if (r.flujo != null) d.push(['Flujo', num(r.flujo) + ' L/s']);
    if (Array.isArray(r.bombas) && r.bombas.length) d.push(['Equipos', r.bombas.filter(Boolean).length + ' de ' + r.bombas.length + ' operando']);
    d.push(['Estado', r.estado === 'sin_comunicacion' ? 'Sin comunicación' : r.nivel != null || r.flujo != null ? 'Con lectura' : 'Sin lectura']);
    if (r.hora) d.push(['Última lectura', r.hora]);
    f.innerHTML = '<button class="cerrar" type="button" aria-label="Cerrar">×</button><h2></h2><p></p><dl></dl><button class="abrir" type="button"></button>';
    f.querySelector('h2').textContent = s.name;
    f.querySelector('p').textContent = TIPO[s.type] + ' · ' + s.z.name;
    for (const [a, b] of d) { const t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; f.querySelector('dl').append(t, v); }
    f.querySelector('.abrir').textContent = 'Abrir ' + s.z.name + ' en 3D';
    f.querySelector('.abrir').onclick = () => location.assign(s.z.route);
    f.querySelector('.cerrar').onclick = cerrarFicha;
    f.hidden = false;
    const x = s.x * k + ox, y = s.y * k + oy, w = f.offsetWidth, h = f.offsetHeight, m = 22 * k + 8;
    f.style.left = Math.max(8, Math.min(ancho - w - 8, x + m + w < ancho ? x + m : x - m - w)) + 'px';
    f.style.top = Math.max($('barra').offsetHeight + 8, Math.min(alto - h - 8, y - h / 2)) + 'px';
  }
  function cerrarFicha() { actual = null; $('ficha').hidden = true; }

  const I = {casa: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v6h6"/>', mas: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', menos: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', todo: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/>', gota: '<path d="M12 2c-3.5 5-7 9-7 13a7 7 0 0 0 14 0c0-4-3.5-8-7-13z"/>', texto: '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>', nivel: '<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>', flujo: '<path d="M3 7h18l-4-4M21 17H3l4 4"/>', pozo: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/>', tabla: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h6"/>', campana: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>', atras: '<path d="M18 12H6M12 6l-6 6 6 6"/>', sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.3 11.3 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', luna: '<path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/>'};
  const icono = n => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>';
  const interruptor = (clave, texto, i, tras) => ({texto, i, clave, f: () => { ver[clave] = !ver[clave]; tras(); }});
  const tarjetasDeNuevo = () => { contenido(); dibujar(); acomodar(); };
  const LISTA = [
    {texto: 'Vista general', i: 'casa', cierra: true, f: () => { enfocar(null); general(); mover(); }}, {texto: 'Acercar', i: 'mas', f: () => acercar(1.45)}, {texto: 'Alejar', i: 'menos', f: () => acercar(1 / 1.45)},
    {texto: 'Pantalla completa', i: 'todo', cierra: true, f: () => document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen && raiz.requestFullscreen().catch(() => { })},
    interruptor('agua', 'Agua animada', 'gota', () => { if (!ver.agua) agua.canvas.width = agua.canvas.width; }), interruptor('nombres', 'Nombres', 'texto', tarjetasDeNuevo),
    interruptor('niveles', 'Niveles', 'nivel', tarjetasDeNuevo), interruptor('flujos', 'Flujos', 'flujo', tarjetasDeNuevo), interruptor('pozos', 'Pozos', 'pozo', tarjetasDeNuevo),
    interruptor('resumen', 'Resumen', 'tabla', () => { $('resumen').hidden = !ver.resumen; acomodar(); }), interruptor('alertas', 'Alertas', 'campana', () => { avisos(); acomodar(); }),
    {texto: 'Regresar Anillo TV', i: 'atras', f: () => location.assign('/ANILLOTV3D')}
  ];
  const botones = LISTA.map(o => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = icono(o.i) + '<span></span>'; b.lastChild.textContent = o.texto;
    b.onclick = () => { o.f(); if (o.cierra) cerrar(); marcar(); };
    $('opciones').append(b); return {o, b};
  });
  function marcar() { for (const {o, b} of botones) if (o.clave) { b.classList.toggle('si', ver[o.clave]); b.setAttribute('aria-pressed', String(ver[o.clave])); } }
  function abrir(id, boton) { const v = $(id).hidden; cerrar(); cerrarFicha(); $(id).hidden = !v; $(boton).setAttribute('aria-expanded', String(v)); }
  function cerrar() { for (const [a, b] of [['opciones', 'titulo'], ['sistemas', 'botonSistemas']]) { $(a).hidden = true; $(b).setAttribute('aria-expanded', 'false'); } }
  $('titulo').onclick = () => { $('titulo').title = $('opciones').hidden ? 'Ocultar opciones' : 'Mostrar opciones'; abrir('opciones', 'titulo'); };
  $('botonSistemas').onclick = () => abrir('sistemas', 'botonSistemas');
  addEventListener('keydown', e => { if (e.key === 'Escape') { cerrar(); cerrarFicha(); if (foco) enfocar(null); } });
  function enfocar(id) { foco = id; contenido(); dibujar(); acomodar(); resumen(); }
  const filas = zonas.map(z => {
    const r = document.createElement('div');
    r.className = 'renglon'; r.innerHTML = '<button class="ver" type="button"><b></b><strong></strong><small></small></button><button class="ir" type="button">Abrir 3D</button>';
    r.querySelector('b').textContent = z.name;
    r.querySelector('.ver').title = 'Resaltar en el mapa';
    r.querySelector('.ver').onclick = () => { enfocar(foco === z.id ? null : z.id); };
    r.querySelector('.ir').onclick = () => location.assign(z.route);
    $('sistemas').append(r); return {z, r};
  });
  function resumen() {
    let total = 0, hay = false, con = 0, n = 0;
    for (const {z, r} of filas) {
      const v = principal(z), m = fallas(z).length;
      r.classList.toggle('si', foco === z.id);
      r.querySelector('strong').textContent = v == null ? '—' : num(v) + (z.id === 'anillo' ? ' %' : ' L/s');
      const s = r.querySelector('small');
      s.textContent = z.ok === null ? 'Consultando…' : !z.datos ? 'Sin respuesta' : m ? m + ' sin comunicación' : z.main.label;
      s.className = z.ok === false || m ? 'mal' : '';
      if (!z.tanks && v != null) { total += v; hay = true; }
    }
    for (const s of puntos) if (s.code && s.type !== 'skid' && s.type !== 'reservoir') { n++; if (s.r.estado !== 'sin_comunicacion' && (s.r.nivel != null || s.r.flujo != null)) con++; }
    $('total').textContent = hay ? num(total) : '—';
    const barra = (id, v) => { $('m' + id).style.transform = 'scaleX(' + (v == null ? 0 : Math.min(1, v / 100)) + ')'; $('t' + id).textContent = v == null ? '—' : num(v, 1) + ' %'; };
    barra('Anillo', promedio(Z.anillo)); barra('Mtyv', promedio(Z.mtyv));
    for (const p of presas) { const s = puntos.find(s => s.code === p.code), v = s && s.r.pct != null ? s.r.pct : null; barra(p.id, v); p.e.querySelector('b').textContent = v == null ? '' : num(v, 1) + ' %'; }
    $('sinCom').hidden = !zonas.some(z => fallas(z).length);
    const espera = zonas.some(z => z.ok === null), caidas = zonas.filter(z => z.ok === false).length, e = $('estado');
    e.dataset.estado = espera ? 'espera' : caidas === zonas.length ? 'falla' : con < n ? 'parcial' : 'bien';
    e.textContent = espera ? 'Consultando…' : caidas === zonas.length ? 'Sin conexión' : con + '/' + n + ' lecturas actuales';
  }
  function avisos() {
    const a = $('alertas'), l = zonas.flatMap(z => z.ok === false ? [[z.name + ': sin respuesta', null]] : fallas(z).map(s => [s.name + ' · sin comunicación', s]));
    a.hidden = !ver.alertas; a.innerHTML = '<b></b>'; a.firstChild.textContent = l.length ? 'Alertas (' + l.length + ')' : 'Sin alertas activas';
    for (const [t, s] of l.slice(0, 8)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => s && abrirFicha(s); a.append(b); }
  }
  async function pedir(z) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try {
      const r = await fetch(z.url + '?t=' + Date.now(), {cache: 'no-store', signal: c.signal});
      if (!r.ok) throw 0;
      const d = await r.json();
      if (!d || d.ok === false) throw 0;
      z.datos = d; z.ok = true; z.visto = Date.now();
    } catch {
      if (Date.now() - z.visto > 300000) { z.ok = false; z.datos = null; }
    } finally { clearTimeout(t); }
  }
  let pidiendo = false;
  async function actualizar() {
    if (pidiendo) return;
    pidiendo = true;
    await Promise.all(zonas.map(pedir));
    pidiendo = false;
    for (const s of puntos) s.r = lectura(s);
    const c = contenido();
    dibujar(); resumen(); avisos();
    if (c) acomodar();
    if (actual) abrirFicha(actual);
  }
  function modo() {
    raiz.classList.toggle('noche', ver.noche);
    $('modo').innerHTML = icono(ver.noche ? 'luna' : 'sol');
    relleno.src = fondo.src = '/Telemetria/imagenes/red_sistemas_' + (ver.noche ? 'noche' : 'dia') + '.webp?v=20261222-red-1';
  }
  $('modo').onclick = () => { ver.noche = !ver.noche; guardar('noche', ver.noche); modo(); };
  function reloj() {
    const d = new Date();
    $('fecha').textContent = d.toLocaleDateString('es-MX', {day: '2-digit', month: 'short', year: 'numeric'}).replace(/[.-]/g, ' ').toUpperCase();
    $('hora').textContent = d.toLocaleTimeString('es-MX', {hour12: false});
  }
  let paso = 0, antes = 0;
  function correr(t) {
    requestAnimationFrame(correr);
    if (!ver.agua || !caminoAgua || document.hidden) return;
    paso = (paso + Math.min(60, t - antes) * .024) % 34; antes = t;
    const c = agua, e = k * dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(e, 0, 0, e, ox * dpr, oy * dpr);
    c.strokeStyle = 'rgba(190,236,255,.95)'; c.lineWidth = 1.9; c.lineCap = 'round'; c.setLineDash([9, 25]); c.lineDashOffset = -paso; c.stroke(caminoAgua);
  }
  fondo.width = 4800; fondo.height = 2700;
  modo(); marcar(); contenido(); medir(); resumen(); reloj();
  setInterval(reloj, 1000);
  let cambio = 0;
  addEventListener('resize', () => { clearTimeout(cambio); cambio = setTimeout(medir, 90); });
  document.fonts?.ready.then(acomodar);
  actualizar().then(() => raiz.classList.add('listo'));
  setInterval(actualizar, 60000);
  requestAnimationFrame(correr);
})();
