<?php
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
?><!DOCTYPE html>
<html lang="es">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Red de Sistemas 3D | Telemetría</title>
  <link rel="stylesheet" href="/Telemetria/css/sistemas_red_3d.css?v=20261203-red2">
</head>

<body>
  <canvas id="scene" aria-label="Mapa 3D único de los sistemas de agua"></canvas>
  <div id="sceneFallback" hidden>WebGL no está disponible. Activa la aceleración por hardware del navegador.</div>
  <div id="labels"></div>

  <div id="alertBar">
    <div class="mv-alerts-strip">
      <span class="rd-bell" aria-hidden="true"><svg viewBox="0 0 24 24">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" fill="#f2b43b" stroke="#34454e" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M10 21h4" stroke="#34454e" stroke-width="1.8" stroke-linecap="round" />
        </svg><span id="alertCount" hidden>0</span></span>
      <span id="alertSummary">Consultando…</span>
      <button id="alertsAll" type="button">VER TODOS</button>
    </div>
    <div id="alertsList" hidden></div>
  </div>

  <aside id="summaryPanel" aria-label="Resumen de sistemas">
    <button type="button" id="summaryToggle" class="rd-sum-head">
      <span>SISTEMAS</span><small>Clic para ir a la zona</small><b aria-hidden="true">⌃</b>
    </button>
    <div class="rd-sum-body">
      <div id="summaryList"></div>
      <div class="rd-sum-total"><span>Extracción total</span><strong id="summaryTotal">…</strong></div>
      <div class="rd-sum-tanks">
        <div class="rd-kv"><span>Tanques principales · % llenado</span><b id="tankAnillo">…</b></div>
        <div class="rd-kv"><span>Tanques MTY V · % llenado</span><b id="tankMtyv">…</b></div>
      </div>
      <details class="rd-wells">
        <summary><span>Sistema Pozos Mina</span><b id="wellsMinaTotal">…</b></summary>
        <div class="rd-well-list" id="wellsMinaList"></div>
      </details>
      <details class="rd-wells">
        <summary><span>Sistema Pozos Buenos Aires</span><b id="wellsBaTotal">…</b></summary>
        <div class="rd-well-list" id="wellsBaList"></div>
      </details>
    </div>
  </aside>

  <div id="legend" aria-label="Acotaciones">
    <span class="rd-leg-title">Acotaciones</span>
    <i class="rd-lv">Nivel (m)</i>
    <i class="rd-fl">Flujo (lps)</i>
    <span class="rd-leg-arrow">Sentido flujo<svg viewBox="0 0 34 10"><path d="M1 5h28M24 1l6 4-6 4" /></svg></span>
  </div>

  <div class="controls-dock" id="controlsDock">
    <div class="ui controls" id="controlsPanel" role="toolbar" aria-label="Controles de cámara" hidden>
      <button id="reset" type="button" title="Restaurar vista general"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v6h6" /></svg><span>Vista general</span></button>
      <button id="top" type="button" title="Vista superior"><svg viewBox="0 0 24 24"><path d="M12 2v20M3 11l9-9 9 9M4 20h16" /></svg><span>Superior</span></button>
      <button id="zoomIn" type="button" title="Acercar cámara"><span>+ Acercar</span></button>
      <button id="zoomOut" type="button" title="Alejar cámara"><span>− Alejar</span></button>
      <button id="full" type="button" title="Pantalla completa"><svg viewBox="0 0 24 24"><path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5" /></svg><span>Pantalla completa</span></button>
      <button id="spin" type="button" title="Recorrido 3D por los sistemas"><svg viewBox="0 0 24 24"><path d="M5 11a7 7 0 0 1 13-3l2 3M20 4v7h-7M19 13a7 7 0 0 1-13 3l-2-3M4 20v-7h7" /></svg><span>Giro 3D</span></button>
      <button id="spinSpeed" type="button"><span>Giro: Normal</span></button>
      <button id="around" type="button" title="Giro alrededor de todo el mapa"><span>↻ Giro alrededor</span></button>
      <button id="free" type="button" title="Clic: Mover · Segundo clic: Girar · Tercer clic: Salir"><svg viewBox="0 0 24 24"><path d="M8 13V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-5a2 2 0 0 1 4 0v9c0 4-3 7-7 7h-2c-2 0-3.8-1-5-2.6L2.4 14a2 2 0 0 1 3-2.6L8 14" /></svg><span>Manos libres</span></button>
      <button id="presentationToggle" type="button"><span>Presentación</span></button>
      <button id="hideInfo" type="button"><span>Ocultar información</span></button>
      <button id="water" type="button" class="active"><svg viewBox="0 0 24 24"><path d="M12 2c-3.5 5-7 9-7 13a7 7 0 0 0 14 0c0-4-3.5-8-7-13zM8 16c.6 2 2 3 4 3" /></svg><span>Agua animada</span></button>
      <button id="flowSpeed" type="button"><span>Velocidad visual ×1</span></button>
      <button id="flowLabelsToggle" type="button" class="active"><span>Placas LPS</span></button>
      <button id="levelsToggle" type="button" class="active"><span>Nivel / tendencia</span></button>
      <button id="labelsToggle" type="button" class="active"><span>Nombres</span></button>
      <button id="alertsToggle" type="button" class="active"><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg><span>Alertas: activadas</span></button>
      <button id="modeToggle" type="button"><span>Modo día</span></button>
      <button id="dateToggle" type="button" class="active"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg><span>Fecha y hora: activadas</span></button>
      <button id="mvRegresarAnillo" type="button" onclick="window.location.assign('/ANILLOTV3D')"><svg viewBox="0 0 24 24"><path d="M18 12H6M12 6l-6 6 6 6" /></svg><span>Regresar Anillo TV</span></button>
    </div>
  </div>

  <div id="mvPanoramaHeading" role="button" tabindex="0" aria-controls="controlsPanel" aria-expanded="false" title="Mostrar controles">
    <img class="mv-panorama-logo" src="/Telemetria/imagenes/logo_ayd_telemetria.png" alt="Servicios de Agua y Drenaje de Monterrey">
    <span class="mv-panorama-divider" aria-hidden="true"></span>
    <div class="mv-panorama-info">
      <strong class="mv-panorama-title">RED DE SISTEMAS</strong>
      <span class="mv-panorama-subtitle" id="headingSub">7 SISTEMAS · MAPA ÚNICO</span>
      <div class="mv-panorama-date-line"><span class="mv-panorama-live">TIEMPO REAL</span><span class="mv-panorama-clock" id="clockText">--:--:--</span></div>
    </div>
    <span class="mv-panel-indicator" aria-hidden="true">^</span>
    <button type="button" id="controlsToggle" aria-controls="controlsPanel" aria-expanded="false" aria-label="Mostrar controles">Controles</button>
  </div>

  <section id="presentationPanel" hidden role="region" aria-label="Información del sistema">
    <header class="presentation-head">
      <span class="presentation-kicker" id="presentationStep">SISTEMA 1 DE 7</span>
      <h2 class="presentation-tank-title" id="presentationName">—</h2>
    </header>
    <div class="presentation-progress-track">
      <div id="presentationProgress" class="presentation-progress-fill"></div>
    </div>
    <div class="presentation-content">
      <div class="presentation-readings">
        <div class="presentation-reading">
          <div class="presentation-reading-label" id="primaryLabel">Flujo</div>
          <div class="presentation-primary-value" id="primaryValue">N/D</div>
        </div>
        <div class="presentation-reading">
          <div class="presentation-reading-label" id="stateLabel">Estado</div>
          <div class="presentation-primary-value" id="stateValue">Sin datos</div>
        </div>
      </div>
      <section class="presentation-flow" id="flowSection" hidden></section>
      <div id="secondaryReadings" hidden></div>
      <section class="presentation-pumps" id="pumpSection" hidden>
        <div class="presentation-pumps-title">Equipos de bombeo</div>
        <div id="pumpList"></div>
      </section>
      <div id="lastReading"></div>
      <button type="button" id="presentationOpen" class="rd-open-btn">Abrir sistema 3D</button>
    </div>
    <div class="presentation-actions">
      <button type="button" id="presentationOptions" aria-label="Más opciones" hidden>…</button>
      <div class="presentation-more" id="presentationMore" hidden>
        <button type="button" id="presentationPrev">Anterior</button>
        <button type="button" id="presentationPause">Pausar</button>
        <button type="button" id="presentationNext">Siguiente</button>
      </div>
      <button type="button" id="presentationClose">Salir</button>
    </div>
  </section>

  <script src="/Telemetria/js/sistemas_red_3d.js?v=20261203-red2" defer></script>
</body>

</html>
