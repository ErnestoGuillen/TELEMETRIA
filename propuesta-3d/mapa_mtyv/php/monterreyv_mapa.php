<?php
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
$v = '20261202-1';
?><!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Monterrey V Mapa Telemetría</title>
  <style>
    :root{--bg:#14171a;--panel:rgba(22,27,32,.94);--line:rgba(255,255,255,.09);--txt:#e8eef2;--mut:#93a0a9;--ok:#3ddc84;--bad:#ff5c5c;--warn:#ffb347;--acc:#2f9bff;--gold:#e8ce48}
    *{box-sizing:border-box}
    html,body{margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--txt);font-family:"Segoe UI",Arial,sans-serif}
    #map{position:fixed;inset:0;width:100vw;height:100vh;display:block;cursor:grab;touch-action:none}
    #panel{position:fixed;left:14px;top:14px;bottom:14px;width:330px;display:flex;flex-direction:column;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;backdrop-filter:blur(6px);box-shadow:0 10px 30px rgba(0,0,0,.45);z-index:5;transition:transform .25s}
    body.panel-closed #panel{transform:translateX(calc(-100% - 20px))}
    .head{display:flex;align-items:center;gap:10px}
    .head img{width:42px;height:42px;object-fit:contain}
    .head h1{margin:0;font-size:16px;letter-spacing:.06em}
    .head small{display:block;color:var(--mut);font-size:11px;letter-spacing:.04em}
    .live{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--mut);border-top:1px solid var(--line);padding-top:8px}
    .conn{font-weight:700;letter-spacing:.06em}.conn.ok{color:var(--ok)}.conn.bad{color:var(--bad)}
    #clock{font-variant-numeric:tabular-nums;color:var(--txt);font-weight:600}
    .kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .kpi{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:10px;padding:8px 10px}
    .kpi span{display:block;font-size:10px;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}
    .kpi strong{display:block;font-size:20px;margin-top:2px;font-variant-numeric:tabular-nums}
    .kpi.hot{border-color:rgba(255,92,92,.6);background:rgba(255,92,92,.08)}.kpi.hot strong{color:var(--bad)}
    .sec{font-size:10px;color:var(--mut);letter-spacing:.1em;text-transform:uppercase;margin:4px 0 -2px}
    .layers{display:flex;flex-wrap:wrap;gap:6px}
    .layers button{flex:1 1 calc(33% - 6px);font:600 11px "Segoe UI",Arial;color:var(--mut);background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:8px;padding:6px 4px;cursor:pointer}
    .layers button.on{color:var(--txt);border-color:rgba(47,155,255,.55);background:rgba(47,155,255,.12)}
    .scroll{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:4px;padding-right:2px}
    .trow{display:grid;grid-template-columns:10px 1fr 60px 62px;align-items:center;gap:8px;width:100%;text-align:left;font:600 11.5px "Segoe UI",Arial;color:var(--txt);background:transparent;border:1px solid transparent;border-radius:8px;padding:6px 6px;cursor:pointer}
    .trow:hover,.trow.sel{background:rgba(255,255,255,.06);border-color:var(--line)}
    .dot{width:9px;height:9px;border-radius:50%}
    .tn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}.bar i{display:block;height:100%;background:var(--acc)}
    .tv{text-align:right;font-variant-numeric:tabular-nums;color:#cfe3f1}
    .alerts{max-height:22vh;overflow:auto;display:flex;flex-direction:column;gap:4px}
    .arow{text-align:left;font:600 11.5px "Segoe UI",Arial;color:var(--txt);background:rgba(255,92,92,.08);border:1px solid rgba(255,92,92,.35);border-left:3px solid var(--bad);border-radius:7px;padding:6px 8px;cursor:pointer}
    .arow.sin_datos{background:rgba(150,160,168,.08);border-color:rgba(150,160,168,.35);border-left-color:#8a949c}
    .arow.flujo0{background:rgba(255,179,71,.08);border-color:rgba(255,179,71,.35);border-left-color:var(--warn)}
    .empty{font-size:11.5px;color:var(--mut);padding:6px 2px}
    .legend{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:11px;color:var(--mut)}
    .legend i{display:inline-block;width:18px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}
    #updated{font-size:10.5px;color:var(--mut)}
    .tools{position:fixed;right:14px;top:14px;display:flex;gap:6px;z-index:5}
    .tools button,#panelToggle{font:700 12px "Segoe UI",Arial;color:var(--txt);background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:9px 12px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}
    .tools button:hover,#panelToggle:hover{border-color:rgba(47,155,255,.6)}
    #go3d{background:linear-gradient(180deg,#2f9bff,#1f6fd1);border-color:#4aa8ff}
    #panelToggle{position:fixed;left:14px;bottom:14px;z-index:6;display:none}
    body.panel-closed #panelToggle{display:block}
    #card{position:fixed;right:14px;bottom:14px;width:320px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;z-index:6;box-shadow:0 10px 30px rgba(0,0,0,.5)}
    #card h2{margin:0 0 2px;font-size:17px;letter-spacing:.04em}
    #cState{font-size:12px;font-weight:700}
    .cgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
    .cgrid div{background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:9px;padding:7px 9px}
    .cgrid span{display:block;font-size:10px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em}
    .cgrid strong{font-size:16px;font-variant-numeric:tabular-nums}
    .crow{display:flex;justify-content:space-between;gap:10px;font-size:11.5px;padding:5px 0;border-top:1px solid var(--line)}
    .crow span{color:var(--mut)}
    .cact{display:flex;gap:8px;margin-top:12px}
    .cact button{flex:1;font:700 12px "Segoe UI",Arial;color:var(--txt);background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:9px;padding:9px;cursor:pointer}
    .cact #cGo3d{background:linear-gradient(180deg,#2f9bff,#1f6fd1);border-color:#4aa8ff}
    .attr{position:fixed;right:14px;bottom:4px;font-size:9.5px;color:rgba(200,210,216,.35);z-index:4;pointer-events:none}
    @media(max-width:900px){#panel{top:auto;height:46vh;width:auto;right:14px}#card{bottom:calc(46vh + 24px);width:auto;left:14px}.tools{flex-wrap:wrap;justify-content:flex-end;max-width:60vw}}
  </style>
</head>
<body>
  <canvas id="map" aria-label="Mapa en tiempo real del Sistema Monterrey V"></canvas>
  <aside id="panel">
    <div class="head">
      <img src="/Telemetria/imagenes/logo_ayd_telemetria.png" alt="">
      <div><h1>MONTERREY V</h1><small>MAPA DE OPERACIÓN · 14 TANQUES</small></div>
    </div>
    <div class="live"><span class="conn" id="conn">CONECTANDO</span><span id="clock">--</span></div>
    <div class="kpis">
      <div class="kpi"><span>Tanques operando</span><strong id="kTanks">--</strong></div>
      <div class="kpi"><span>Llenado promedio</span><strong id="kFill">--</strong></div>
      <div class="kpi"><span>Flujo a Monterrey V</span><strong id="kFlow">--</strong></div>
      <div class="kpi" id="kAlertsBox"><span>Alertas</span><strong id="kAlerts">--</strong></div>
    </div>
    <div class="sec">Alertas</div>
    <div class="alerts" id="alertList"></div>
    <div class="sec">Tanques</div>
    <div class="scroll" id="tankList"></div>
    <div class="sec">Capas</div>
    <div class="layers">
      <button type="button" data-layer="muni">Municipios</button>
      <button type="button" data-layer="rings">Anillos</button>
      <button type="button" data-layer="sweep">Barrido</button>
      <button type="button" data-layer="pipes">Tuberías</button>
      <button type="button" data-layer="flows">Flujos</button>
      <button type="button" data-layer="pumps">Bombas</button>
    </div>
    <div class="legend">
      <span><i style="background:#2f9bff"></i>Con flujo</span><span><i style="background:#8c969e"></i>Sin flujo / sin datos</span>
      <span><i style="background:#3ddc84"></i>Operando</span><span><i style="background:#ff5c5c"></i>Sin comunicación</span>
    </div>
    <div id="updated"></div>
  </aside>
  <button type="button" id="panelToggle">☰ Panel</button>
  <div class="tools">
    <button type="button" id="zin" title="Acercar">+</button>
    <button type="button" id="zout" title="Alejar">−</button>
    <button type="button" id="fit">Centrar</button>
    <button type="button" id="full">Pantalla completa</button>
    <button type="button" id="go3d">Vista 3D</button>
  </div>
  <section id="card" hidden>
    <h2 id="cName">—</h2><div id="cState">—</div>
    <div class="cgrid">
      <div><span>Nivel</span><strong id="cLevel">—</strong></div>
      <div><span>Llenado</span><strong id="cPct">—</strong></div>
      <div><span>Capacidad</span><strong id="cCap">—</strong></div>
      <div><span>Tendencia</span><strong id="cTrend">—</strong></div>
    </div>
    <div class="crow"><span>Última lectura</span><strong id="cHour">—</strong></div>
    <div id="cFlows"></div>
    <div class="cact"><button type="button" id="cClose">Cerrar</button><button type="button" id="cGo3d">Ver en 3D</button></div>
  </section>
  <div class="attr">Límites municipales: CONABIO / INEGI · Ubicaciones aproximadas</div>
  <script src="/Telemetria/js/monterreyv_mapa.js?v=<?php echo $v; ?>" defer></script>
</body>
</html>
