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
  <style>
html,
body {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: #bcd6e8;
  font-family: "Segoe UI", Arial, sans-serif;
  color: #1f2d36;
  -webkit-font-smoothing: antialiased;
}

#scene {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  display: block;
  touch-action: none;
  outline: none;
}

#sceneFallback {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: #e9eef2;
  color: #24333c;
  font-size: 16px;
  z-index: 200;
  padding: 24px;
  text-align: center;
}

#sceneFallback[hidden] {
  display: none;
}

#labels {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 20;
}

#labels>* {
  position: absolute;
  left: 0;
  top: 0;
  will-change: transform;
}

#labels>[hidden] {
  display: none !important;
}

.rd-zone {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 6px 14px 7px;
  border: 0;
  border-radius: 8px;
  background: var(--zc);
  color: #fff;
  font: inherit;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, .28), inset 0 0 0 1px rgba(255, 255, 255, .28);
  white-space: nowrap;
  transition: opacity .25s, padding .25s;
}

.rd-zone::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -7px;
  margin-left: -7px;
  border: 7px solid transparent;
  border-bottom: 0;
  border-top-color: var(--zc);
}

.rd-zone-light {
  color: #2a2100;
}

.rd-zone-name {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: .5px;
}

.rd-zone-value {
  font-size: 12px;
  font-weight: 600;
  opacity: .95;
}

.rd-zone-alert {
  position: absolute;
  top: -8px;
  right: -8px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 10px;
  background: #fff;
  color: #c62828;
  font-size: 11px;
  font-weight: 800;
  line-height: 20px;
  text-align: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .3);
}

.rd-zone-alert[hidden] {
  display: none;
}

.rd-zone-near {
  opacity: .9;
  padding: 4px 11px 5px;
}

.rd-zone-near .rd-zone-name {
  font-size: 12px;
}

.rd-zone-active {
  box-shadow: 0 0 0 3px #fff, 0 6px 18px rgba(0, 0, 0, .3);
}

.rd-tag {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3px 8px 4px;
  border: 1px solid rgba(160, 176, 186, .9);
  border-left: 3px solid #22a45a;
  border-radius: 5px;
  background: rgba(255, 255, 255, .94);
  color: #1d2a33;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(0, 0, 0, .18);
}

.rd-tag[data-status="sin_comunicacion"] {
  border-left-color: #d32f2f;
}

.rd-tag[data-status="sin_datos"] {
  border-left-color: #94a3b8;
}

.rd-tag-name {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .2px;
}

.rd-tag-value {
  font-size: 11px;
  font-weight: 600;
  color: #0f4c81;
}

.rd-tag-value[hidden] {
  display: none;
}

.rd-tag[data-status="sin_comunicacion"] .rd-tag-value {
  color: #b71c1c;
}

.rd-tag-far {
  transform-origin: 50% 100%;
  opacity: .86;
}

.rd-tag-far .rd-tag-value {
  display: none;
}

.rd-tag-sel {
  z-index: 3;
  background: #fff;
  box-shadow: 0 0 0 2px #1f2d36, 0 5px 14px rgba(0, 0, 0, .3);
}

.rd-lake {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #0b3954;
  text-shadow: 0 0 3px rgba(255, 255, 255, .95), 0 0 8px rgba(255, 255, 255, .8);
  white-space: nowrap;
}

.rd-lake strong {
  font-size: 12px;
  font-weight: 700;
  font-style: italic;
}

.rd-lake span {
  font-size: 11px;
  font-weight: 600;
}

.rd-metro {
  color: rgba(35, 45, 55, .82);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2.4px;
  text-shadow: 0 0 4px rgba(255, 255, 255, .95), 0 0 10px rgba(255, 255, 255, .8);
  white-space: nowrap;
}

#alertBar {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 85;
}

#alertBar[hidden] {
  display: none;
}

.mv-alerts-strip {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 6px 9px;
  background: rgba(244, 246, 246, .95);
  border: 1px solid rgba(187, 196, 201, .88);
  border-radius: 7px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, .14);
}

.rd-bell {
  position: relative;
  width: 26px;
  height: 26px;
  display: inline-block;
}

.rd-bell svg {
  width: 26px;
  height: 26px;
  fill: none;
}

#alertCount {
  position: absolute;
  top: -6px;
  right: -8px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  box-sizing: border-box;
  border-radius: 9px;
  background: #d32f2f;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  line-height: 17px;
  text-align: center;
}

#alertCount[hidden] {
  display: none;
}

#alertSummary {
  color: #293c48;
  font: 600 12px Arial, sans-serif;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

#alertsAll {
  background: #fff;
  border: 1px solid #cbd6dd;
  border-radius: 5px;
  padding: 5px 9px;
  font: 700 11px Arial, sans-serif;
  color: #293c48;
  cursor: pointer;
}

#alertsAll:disabled {
  opacity: .5;
  cursor: default;
}

#alertsList {
  margin-top: 6px;
  max-height: 46vh;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #cbd6dd;
  border-radius: 7px;
  box-shadow: 0 8px 22px rgba(0, 0, 0, .2);
  padding: 4px;
  min-width: 280px;
}

#alertsList[hidden] {
  display: none;
}

.rd-alert-item {
  display: block;
  width: 100%;
  text-align: left;
  border: 0;
  border-left: 4px solid var(--zc);
  background: #fff;
  padding: 7px 10px;
  font: 600 12px Arial, sans-serif;
  color: #263842;
  cursor: pointer;
  border-radius: 3px;
}

.rd-alert-item:hover {
  background: #f1f5f8;
}

#summaryPanel {
  position: fixed;
  top: 62px;
  left: 12px;
  width: 292px;
  z-index: 84;
  background: rgba(255, 255, 255, .96);
  border: 1px solid #d2dce2;
  border-radius: 9px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .18);
  overflow: hidden;
}

#summaryPanel[hidden] {
  display: none;
}

.rd-sum-head {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: baseline;
  gap: 8px;
  width: 100%;
  padding: 10px 12px 8px;
  border: 0;
  border-bottom: 1px solid #e2e9ee;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.rd-sum-head span {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .8px;
  color: #26333b;
}

.rd-sum-head small {
  font-size: 10px;
  color: #7a8a94;
}

.rd-sum-head b {
  font-size: 16px;
  color: #4b5b65;
  transition: transform .2s;
}

.rd-summary-closed #summaryList,
.rd-summary-closed .rd-sum-total {
  display: none;
}

.rd-summary-closed .rd-sum-head {
  border-bottom: 0;
}

.rd-summary-closed .rd-sum-head b {
  transform: rotate(180deg);
}

#summaryList {
  display: flex;
  flex-direction: column;
  padding: 4px;
}

.rd-sum-row {
  display: grid;
  grid-template-columns: 12px 1fr auto;
  grid-template-rows: auto auto;
  column-gap: 9px;
  align-items: center;
  width: 100%;
  padding: 7px 8px;
  border: 0;
  border-radius: 6px;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: #1f2d36;
}

.rd-sum-row:hover {
  background: #f1f5f8;
}

.rd-sum-row.active {
  background: #e8eef3;
  box-shadow: inset 3px 0 0 var(--zc);
}

.rd-sum-row i {
  grid-row: 1 / span 2;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--zc);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, .08);
}

.rd-sum-name {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rd-sum-value {
  font-size: 13px;
  font-weight: 700;
  color: #152a35;
  white-space: nowrap;
}

.rd-sum-state {
  grid-column: 2 / span 2;
  font-size: 10.5px;
  color: #2e7d4f;
}

.rd-sum-row.alert .rd-sum-state {
  color: #c62828;
}

.rd-sum-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 9px 12px 10px;
  border-top: 1px solid #e2e9ee;
  background: #f6f8fa;
}

.rd-sum-total span {
  font-size: 11px;
  color: #64737d;
  font-weight: 600;
}

.rd-sum-total strong {
  font-size: 17px;
  color: #152a35;
}

#mvPanoramaHeading {
  position: fixed;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  width: 365px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 33px 9px 11px;
  background: #fff;
  color: #111827;
  border: 1px solid #d0d5d9;
  border-radius: 9px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, .18);
  z-index: 96;
  cursor: pointer;
  user-select: none;
}

.mv-panorama-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  display: block;
}

.mv-panorama-divider {
  width: 1px;
  height: 45px;
  background: #cbd5e1;
  flex: none;
}

.mv-panorama-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-align: center;
}

.mv-panorama-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: .45px;
  line-height: 1.05;
  color: #111;
}

.mv-panorama-subtitle {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: .225px;
  line-height: 1.1;
  color: #374151;
}

.mv-panorama-date-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px 6px;
  width: 100%;
  padding-top: 3px;
  margin-top: 1px;
  border-top: 1px solid #cbd5e1;
}

.rd-no-date .mv-panorama-date-line {
  display: none;
}

.mv-panorama-live {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: .405px;
  color: #111;
}

.mv-panorama-clock {
  font-size: 9px;
  font-weight: 600;
  color: #111;
}

.mv-panel-indicator {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%) rotate(180deg);
  font-size: 20px;
  font-weight: 700;
  line-height: 20px;
  color: #111;
  transition: transform .2s;
}

#mvPanoramaHeading.rd-open .mv-panel-indicator {
  transform: translateY(-50%);
}

#controlsToggle {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  z-index: 1;
}

.controls-dock {
  position: fixed;
  left: 50%;
  bottom: 95px;
  transform: translateX(-50%);
  width: min(820px, calc(100vw - 24px));
  z-index: 98;
}

#controlsPanel:not([hidden]) {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  grid-auto-rows: 42px;
  gap: 7px;
  padding: 10px;
  box-sizing: border-box;
  max-height: min(55dvh, 340px);
  overflow-y: auto;
  background: #fff;
  border: 1px solid #c8d0d4;
  border-radius: 9px;
  box-shadow: 0 5px 18px rgba(0, 0, 0, .2);
}

#controlsPanel>button {
  grid-column: span 2;
  min-width: 0;
  height: 42px;
  margin: 0;
  padding: 5px 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  background: #fff;
  color: #171717;
  font: 13px Arial, sans-serif;
  line-height: 1.15;
  border: 1px solid #c6c6c6;
  border-radius: 5px;
  cursor: pointer;
  box-sizing: border-box;
}

#controlsPanel>button span {
  overflow: hidden;
  text-overflow: ellipsis;
}

#controlsPanel>button:hover {
  background: #f4f6f7;
}

#controlsPanel>button.active {
  border-color: #666;
  box-shadow: inset 0 -2px 0 #777;
}

#controlsPanel>button svg {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

#presentationPanel {
  position: fixed;
  top: 12px;
  right: 12px;
  width: 420px;
  max-width: calc(100vw - 24px);
  max-height: calc(100dvh - 120px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #d2dce2;
  border-radius: 9px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, .2);
  z-index: 97;
  color: #24333c;
  font-size: 13px;
  overflow: hidden;
}

#presentationPanel[hidden] {
  display: none;
}

.presentation-head {
  padding: 13px 16px 11px;
}

.presentation-kicker {
  font-size: 11px;
  color: #687680;
  letter-spacing: .4px;
}

.presentation-tank-title {
  margin: 3px 0 0;
  font-size: 21px;
  font-weight: 600;
  color: #26333b;
  display: flex;
  align-items: center;
  gap: 9px;
}

.presentation-tank-title::before {
  content: "";
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--zc, #64748b);
  flex: none;
}

.presentation-progress-track {
  height: 2px;
  background: #edf1f3;
}

.presentation-progress-fill {
  height: 100%;
  width: 0;
  background: #6f8b9c;
}

.presentation-content {
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  overflow-y: auto;
}

.presentation-readings {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.presentation-reading-label {
  font: 12px Arial, sans-serif;
  color: #64737d;
}

.presentation-primary-value {
  font-size: 22px;
  color: #152a35;
  line-height: 1.2;
}

#stateValue {
  font-size: 17px;
}

#secondaryReadings {
  border-top: 1px solid #e2e9ee;
  padding-top: 8px;
  display: flex;
  flex-direction: column;
}

#secondaryReadings[hidden] {
  display: none;
}

.rd-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0;
  font-size: 12px;
  border-bottom: 1px dashed #edf1f3;
}

.rd-row span {
  color: #5d6d77;
}

.rd-row strong {
  color: #152a35;
  font-weight: 600;
  text-align: right;
}

.presentation-pumps[hidden] {
  display: none;
}

.presentation-pumps-title {
  font-size: 12px;
  color: #64737d;
  margin-bottom: 6px;
}

#pumpList {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.rd-pump {
  display: grid;
  grid-template-columns: 10px 1fr;
  column-gap: 6px;
  align-items: center;
  padding: 5px 7px;
  border: 1px solid #e2e9ee;
  border-radius: 5px;
  font-size: 11px;
}

.rd-pump i {
  grid-row: 1 / span 2;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #d32f2f;
}

.rd-pump.on i {
  background: #22c55e;
  box-shadow: 0 0 6px #22c55e;
}

.rd-pump small {
  color: #7a8a94;
  font-size: 10px;
}

#lastReading {
  font-size: 10px;
  color: #68808b;
}

.presentation-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid #dce2e5;
  flex-wrap: wrap;
}

.presentation-actions button {
  height: 35px;
  padding: 0 12px;
  border: 1px solid #cbd7dc;
  border-radius: 4px;
  background: #fff;
  color: #24333c;
  font: 600 12px Arial, sans-serif;
  cursor: pointer;
}

.presentation-actions button[hidden],
.presentation-more[hidden] {
  display: none;
}

#presentationOptions {
  width: 37px;
  padding: 0;
}

.presentation-more {
  display: flex;
  gap: 6px;
}

#presentationClose {
  margin-left: auto;
}

.rd-open-btn {
  align-self: stretch;
  height: 36px;
  border: 1px solid #9fb3bf;
  border-radius: 5px;
  background: #f4f7f9;
  color: #1f3642;
  font: 700 12px Arial, sans-serif;
  letter-spacing: .3px;
  cursor: pointer;
}

.rd-open-btn:hover {
  background: #e7eef2;
}

#presentationClose {
  background: #324955;
  border-color: #324955;
  color: #fff;
}

.rd-night .rd-lake {
  color: #cfe8ff;
  text-shadow: 0 0 4px rgba(0, 0, 0, .9);
}

.rd-night .rd-metro {
  color: rgba(230, 236, 245, .85);
  text-shadow: 0 0 6px rgba(0, 0, 0, .9);
}

@media (max-width: 900px) {
  #summaryPanel {
    width: 240px;
  }

  #presentationPanel {
    width: 340px;
  }
}

@media (max-width: 640px) {
  #summaryPanel {
    top: auto;
    bottom: 96px;
    width: calc(100vw - 24px);
  }

  #presentationPanel {
    top: auto;
    bottom: 96px;
    max-height: 52dvh;
    width: calc(100vw - 24px);
  }

  #controlsPanel:not([hidden]) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    max-height: min(60dvh, 420px);
  }

  #mvPanoramaHeading {
    width: calc(100vw - 24px);
    max-width: 365px;
  }

  #alertSummary {
    max-width: 150px;
  }

  .rd-zone {
    padding: 4px 9px 5px;
  }

  .rd-zone-name {
    font-size: 10px;
  }

  .rd-zone-value {
    font-size: 10px;
  }

  .rd-tag-name,
  .rd-tag-value {
    font-size: 10px;
  }

  .rd-metro {
    display: none !important;
  }
}
  </style>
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
    <div id="summaryList"></div>
    <div class="rd-sum-total"><span>Aportación de fuentes</span><strong id="summaryTotal">…</strong></div>
  </aside>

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
      <span class="mv-panorama-subtitle" id="headingSub">6 SISTEMAS · MAPA ÚNICO</span>
      <div class="mv-panorama-date-line"><span class="mv-panorama-live">TIEMPO REAL</span><span class="mv-panorama-clock" id="clockText">--:--:--</span></div>
    </div>
    <span class="mv-panel-indicator" aria-hidden="true">^</span>
    <button type="button" id="controlsToggle" aria-controls="controlsPanel" aria-expanded="false" aria-label="Mostrar controles">Controles</button>
  </div>

  <section id="presentationPanel" hidden role="region" aria-label="Información del sistema">
    <header class="presentation-head">
      <span class="presentation-kicker" id="presentationStep">SISTEMA 1 DE 6</span>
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

  <script>
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const GEO = {"linares":{"nodes":[["li00","Presa Cerro Prieto","reservoir",34,14,"PRESACP"],["li01","PB1 Linares","pump",22,12.6,"LINPB001"],["li02","PB2 Linares","pump",10,10.6,"LINPB002"],["li02a","PB2A Linares","pump",-1.5,8.2,"LINPB02A"],["li03","PB3 Linares","pump",-13,4.4,"LINPB003"],["li04a","Garrapatas","tank",-22,-1.6,"TGRP0001"],["li05","Rompedor de carga","facility",-30,-0.8,"ROMPE001"],["li04","PB4 Linares","pump",-38.5,2.4,"LINPB004"]],"lines":[["li00","li01"],["li01","li02"],["li02","li02a"],["li02a","li03"],["li03","li04a"],["li04a","li05"],["li05","li04"]],"roads":[]},"cuchillo":{"nodes":[["cu00","Presa El Cuchillo","reservoir",57.8,14,"PRESACU"],["a0","PB0 China","pump",40,-10,"CHIPB000"],["a1","PB1 China","pump",24,-10,"CHIPB001"],["a2","PB2 China","pump",8,-10,"CHIPB002"],["a3","PB3 China","pump",-8,-10,"CHIPB003"],["a4","PB4 China","pump",-24,-10,"CHIPB004"],["sr","P.P. San Roque","facility",-52,2,"PBSRQ005"],["b4","PB4 China 2","pump",-36,13,"CHIPB204"],["t4","TS4 China 2","tank",-26.5,18.45,"TSACII04"],["b3","PB3 China 2","pump",-17,13,"CHIPB203"],["t3","TS3 China 2","tank",-7.5,18.45,"TSACII03"],["b2","PB2 China 2","pump",2,13,"CHIPB202"],["t2","TS2 China 2","tank",11.5,18.45,"TSACII02"],["b1","PB1 China 2","pump",21,13,"CHIPB201"],["t1","TS1 China 2","tank",30.5,18.45,"TSACII01"],["b0","PB0 China 2","pump",40,13,"CHIPB200"],["t0","TS0 China 2","tank",49.5,18.45,null]],"lines":[["cu00","a0"],["a0","a1"],["a1","a2"],["a2","a3"],["a3","a4"],["a4","sr"],["cu00","t0"],["t0","b0"],["b0","t1"],["t1","b1"],["b1","t2"],["t2","b2"],["b2","t3"],["t3","b3"],["b3","t4"],["t4","b4"],["b4","sr"]],"roads":[]},"santiago":{"nodes":[["sa00","Presa La Boca","reservoir",57.8,14,"PRESALB"],["pp","P.P. La Boca","facility",36,12,"PPLBOCA"],["a2","Acueducto Santiago II","meter",16,4,"ACSII002"],["te","Tercera Estación","tank",16,-8,"EST30001"],["l2","Llegada Santiago 2 (Contry)","meter",16,-22,"ACSII001"],["l1","Llegada Santiago 1 (Satélite)","meter",2,-22,"ACSI0002"],["a1","Acueducto Santiago I","meter",2,-8,"ACSI0001"],["pe","Manantial La Estanzuela","facility",-16,-2,"PEST0001"],["ts","Túnel San Francisco","facility",-42.6,6,"TSFCO001"],["c2","Túnel Cola de Caballo II","facility",-41.6,16,"TCDC0002"],["c1","Túnel Cola de Caballo I","facility",-42.6,26,"TCDC0001"]],"lines":[["sa00","pp"],["pp","a2"],["a2","te"],["te","l2"],["pp","a1"],["c1","a1"],["c2","a1"],["ts","a1"],["pe","a1"],["a1","l1"]],"roads":[]},"buenosaires":{"nodes":[["ba00","Cisterna Santa Catarina","facility",-13.5,-15,"BATOTAL"],["w0","Pozo 1","well",-28.3,-6.12,"BAPZ0001",[-30.65,-6.63]],["w1","Pozo 2","well",-34.1,-2.84,"BAPZ0002",[-31.79,-2.19]],["w2","Pozo 4","well",-33.46,3.15,"BAPZ0004",[-34.48,0.98]],["w3","Pozo 5","well",-39.65,0.77,"BAPZ0005",[-38.63,2.94]],["w4","Pozo 6","well",-43.79,2.74,"BAPZ0006",[-42.15,0.99]],["w5","Pozo 8","well",-42.71,-3.91,"BAPZ0008",[-44.78,-2.7]],["w6","Pozo 10","well",-48.56,-1.7,"BAPZ0010",[-48.56,-4.1]],["w7","Pozo 13","well",-53.99,-4.7,"BAPZ0013",[-52.73,-2.66]],["w8","Pozo 14","well",-55.23,1.72,"BAPZ0014",[-56.62,-0.24]],["w9","Pozo 17","well",-61.75,0.45,"BAPZ0017",[-60.36,2.4]],["w10","Pozo 18","well",-60.64,7.25,"BAPZ0018",[-62.79,6.17]],["w11","Pozo 19","well",-66.91,9.67,"BAPZ0019",[-64.61,10.36]],["w12","Pozo 19 BIS","well",-63.63,15.44,"BAPZ019B",[-65.92,14.75]],["w13","Pozo 25","well",-70.92,15.45,"BAPZ0025",[-69.56,17.44]],["w14","Pozo 28","well",-72.27,21.99,"BAPZ0028",[-73.43,19.89]],["w15","Pozo 30","well",-78.6,20.0,"BAPZ0030",[-77.44,22.1]],["w16","Pozo 33","well",-80.29,26.42,"BAPZ0033",[-81.45,24.32]],["w17","Pozo 39","well",-86.6,24.85,"BAPZ0039",[-85.26,26.84]],["w18","Pozo Galería 4","well",-87.74,31.38,"BAPZ0040",[-89.08,29.38]],["mo","Morteros","facility",9,-6,"BACEM001"],["vp","Valle Poniente","meter",24,-6,"VALLEP01"],["dt","Daltile","meter",38,-6,"MMDT001"],["ph","Parshall Huasteca","meter",9,-24,"PAHU0001"],["lq","Las Quintas","meter",24,-24,"MAFLSC02"],["ho","Horcones","meter",38,-24,"MMH001"]],"lines":[["ba00","mo"],["mo","vp"],["vp","dt"],["ba00","ph"],["ph","lq"],["lq","ho"]],"roads":[[[-29.5,-12],[-31,-5],[-32.4,0],[-39.6,3.4],[-43.2,0],[-45.6,-4.1],[-50.4,-4.1],[-56.4,-0.4],[-61.2,3],[-64.2,9],[-66,15],[-72,19.1],[-81.6,24.4],[-90.6,30.4]]]},"china":{"nodes":[["ba00","Acueducto Mina I","meter",-12,-6,"ACUEM001"],["w0","Pozo 1","well",-68.4,-55.11,"PMINA001",[-69.72,-59.09],0],["w1","Pozo 4","well",-71.02,-64.2,"PMINA004",[-71.02,-60],1],["w2","Pozo 5","well",-69.86,-55.2,"PMINA005",[-73.09,-57.89],0],["w3","Pozo 7","well",-77.74,-63.82,"PMINA007",[-76.04,-59.98],1],["w4","Pozo 8","well",-72.16,-52.45,"PMINA008",[-75.39,-55.14],0],["w5","Pozo 9","well",-82.33,-61.78,"PMINA009",[-80.63,-57.94],1],["w6","Pozo 10","well",-74.46,-49.69,"PMINA010",[-77.69,-52.38],0],["w7","Pozo 12","well",-86.92,-59.74,"PMINA012",[-85.22,-55.9],1],["w8","Pozo 14","well",-75.36,-47.5,"PMINA014",[-79.22,-49.15],0],["w9","Pozo 15","well",-91.51,-57.7,"PMINA015",[-89.8,-53.86],1],["w10","Pozo 16","well",-76.77,-44.2,"PMINA016",[-80.64,-45.85],0],["w11","Pozo 17","well",-96.42,-55.46,"PMINA017",[-94.38,-51.79],1],["w12","Pozo 18","well",-77.57,-41.4,"PMINA018",[-81.65,-42.41],0],["w13","Pozo 19","well",-100.81,-53.02,"PMINA019",[-98.77,-49.35],1],["w14","Pozo 20","well",-78.44,-37.91,"PMINA020",[-82.52,-38.93],0],["w15","Pozo 21","well",-105.87,-50.07,"PMINA021",[-103.14,-46.88],1],["w16","Pozo 23","well",-79.03,-34.89,"PMINA023",[-83.2,-35.41],0],["w17","Pozo 24","well",-109.68,-46.8,"PMINA024",[-106.95,-43.61],1],["w18","Pozo 27","well",-79.48,-31.33,"PMINA027",[-83.64,-31.85],0],["ec1","El Carmen Mina I","facility",12,-6,"SPECMN01"],["m2","Acueducto Mina II","meter",-12,8,"ACUEM002"],["ec2","El Carmen Mina II","facility",12,8,"SPECMN02"]],"lines":[["ba00","ec1"],["m2","ec2"]],"roads":[[[-29.5,0],[-32,-12],[-36,-25],[-44,-38],[-55,-49],[-67,-60],[-73,-58],[-78,-52],[-81,-45],[-83,-37],[-84,-29]],[[-29.5,0],[-32,-12],[-36,-25],[-44,-38],[-55,-49],[-67,-60],[-76,-60],[-85,-56],[-94,-52],[-103,-47],[-110,-41]]]}};
  const MTYV_TANKS = [['FRAILE 5', 205, 334], ['FRAILE 4', 385, 335], ['FRAILE 3', 480, 426], ['FRAILE 1', 217, 508], ['FRAILE 2', 701, 414], ['GARCÍA 1', 976, 413], ['LA CRUZ', 1250, 310], ['GARCÍA 2', 1311, 439], ['ALIANZA REAL', 258, 724], ['NUEVA CASTILLA / AMP', 602, 743], ['NUEVA CASTILLA 1', 507, 849], ['RECTANGULAR', 943, 749], ['CIRCULAR', 1086, 692], ['SANTA ROSA 2', 1198, 845]];
  const MTYV_PUMPS = [['FRAILE 1 → FRAILE 3', 311, 522, 4], ['BOMB. REAL DE MINAS', 354, 584, 1], ['FRAILE 2 → GARCÍA 1', 862, 430, 4], ['GARCÍA 1 → GARCÍA 2', 1120, 438, 4], ['ENTRADA ALIANZA REAL', 125, 724, 5], ['ALIANZA REAL → NUEVA CASTILLA AMP', 398, 740, 6], ['NUEVA CASTILLA AMP → RECTANGULAR', 738, 752, 6], ['RECTANGULAR → SANTA ROSA 2', 1076, 807, 6], ['BOMB. MITRAS PONIENTE', 166, 846, 2]];
  const MTYV_PIPES = [[[204, 337], [385, 337]], [[385, 337], [383, 381], [480, 427]], [[76, 522], [215, 522], [350, 522], [480, 522], [639, 522], [690, 465], [701, 419]], [[480, 427], [480, 522]], [[215, 522], [266, 584], [378, 584]], [[701, 419], [976, 438], [1311, 438]], [[1250, 310], [1250, 361], [1275, 415], [1311, 438]], [[701, 419], [716, 479], [755, 479]], [[976, 438], [1014, 491], [1105, 491]], [[1311, 438], [1311, 486], [1365, 535], [1426, 535]], [[215, 522], [75, 522], [22, 677], [22, 704], [88, 722], [258, 727]], [[258, 727], [400, 739], [602, 752], [785, 752], [944, 752]], [[390, 737], [327, 797], [350, 824], [507, 855]], [[153, 846], [209, 846], [258, 785], [258, 727]], [[943, 752], [837, 666], [827, 645], [893, 580]], [[944, 752], [1036, 700], [1086, 685]], [[1086, 685], [1187, 628], [1257, 590]], [[944, 752], [1029, 790], [1110, 819], [1198, 850]], [[1198, 850], [1314, 770], [1411, 694]], [[1525, 850], [1198, 850]]];
  const mx = p => [(p[0] - 768) / 25, (p[1] - 540) / 24.5];
  const SYSTEMS = [
    { id: 'mina', name: 'Sistema Mina', short: 'MINA', color: '#38bdf8', route: '/CHINA3D', url: '/Telemetria/php/china_3d_datos.php', geo: 'china', at: [-5, -96], scale: .9, main: { label: 'Acueductos Mina I + II', codes: ['ACUEM001', 'ACUEM002'] } },
    { id: 'ba', name: 'Sistema Buenos Aires', short: 'BUENOS AIRES', color: '#1e3a8a', route: '/BUENOSAIRES3D', url: '/Telemetria/php/buenosaires_3d_datos.php', geo: 'buenosaires', at: [-128, 6], scale: .85, main: { label: 'Cisterna Santa Catarina', codes: ['BATOTAL'] } },
    { id: 'santiago', name: 'Sistema Santiago I y II', short: 'SANTIAGO I Y II', color: '#16a34a', route: '/SANTIAGO3D', url: '/Telemetria/php/santiago_3d_datos.php', geo: 'santiago', at: [-40, 78], scale: 1, main: { label: 'Acueductos Santiago I + II', codes: ['ACSI0001', 'ACSII002'] } },
    { id: 'linares', name: 'Sistema Linares', short: 'LINARES', color: '#eab308', route: '/LINARES3D', url: '/Telemetria/php/linares_3d_datos.php', geo: 'linares', at: [98, 84], scale: 1.5, main: { label: 'Salida PB1 Linares', codes: ['LINPB001'] } },
    { id: 'cuchillo', name: 'Sistema Cuchillo I y II', short: 'CUCHILLO I Y II', color: '#dc2626', route: '/CUCHILLO3D', url: '/Telemetria/php/cuchillo_3d_datos.php', geo: 'cuchillo', at: [112, 14], scale: 1.15, main: { label: 'Salida PB0 China I + II', codes: ['CHIPB000', 'CHIPB200'] } },
    { id: 'mtyv', name: 'Monterrey V', short: 'MONTERREY V', color: '#f97316', route: '/MTYV3D', url: '/Telemetria/php/monterreyv_3d_datos.php', geo: 'mtyv', at: [-108, -66], scale: 2, main: { label: 'Salida Monterrey V', codes: [] } }
  ];
  const METRO = { x0: -52, x1: 30, z0: -44, z1: 30 };
  const LAKES = [
    { name: 'Presa La Boca', sys: 'santiago', code: 'PRESALB', off: [5, 15], r: [14, 9], rot: .5 },
    { name: 'Presa El Cuchillo', sys: 'cuchillo', code: 'PRESACU', off: [20, 6], r: [22, 13], rot: -.25 },
    { name: 'Presa Cerro Prieto', sys: 'linares', code: 'PRESACP', off: [17, 7], r: [18, 10], rot: .2 }
  ];
  const RIDGES = [
    { H: 36, W: 22, pts: [[-330, 92], [-225, 100], [-165, 150], [-70, 180], [40, 190], [150, 185], [330, 175]] },
    { H: 32, W: 15, pts: [[-300, -175], [-200, -165], [-130, -155], [-60, -175]] },
    { H: 22, W: 8, pts: [[-92, -32], [-68, -36]] },
    { H: 28, W: 7, pts: [[4, 44], [15, 38]] },
    { H: 32, W: 7, pts: [[20, 35], [27, 31]] },
    { H: 16, W: 28, pts: [[110, -115], [200, -95], [280, -105]] },
    { H: 22, W: 24, pts: [[265, -30], [295, 70]] },
    { H: 14, W: 20, pts: [[-275, -50], [-255, 20]] }
  ];
  const BOUNDS = { x0: -330, x1: 330, z0: -250, z1: 260 };

  const canvas = $('scene');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }) || canvas.getContext('experimental-webgl');
  if (!gl) {
    $('sceneFallback').hidden = false;
    return;
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const hash = (x, z) => {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const vnoise = (x, z) => {
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, z) => vnoise(x, z) * .5 + vnoise(x * 2.03 + 17, z * 2.03 + 5) * .25 + vnoise(x * 4.1 + 3, z * 4.1 + 41) * .125;
  const segDist = (px, pz, a, b) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
    const t = l ? clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / l, 0, 1) : 0;
    return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
  };
  const lineDist = (px, pz, pts) => {
    let d = 1e9;
    for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(px, pz, pts[i - 1], pts[i]));
    return d;
  };
  const fmt = (v, d = 0) => v == null || !isFinite(v) ? 'N/D' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });

  const zones = [];
  const stations = [];
  const pipes = [];
  const trunks = [];
  for (const sys of SYSTEMS) {
    const z = { ...sys, nodes: [], paths: [], index: zones.length, data: null, ok: null, fetchedAt: 0 };
    let nodes = [], paths = [];
    if (sys.geo === 'mtyv') {
      for (const [name, px, py] of MTYV_TANKS) nodes.push({ id: 'm_' + name, name, type: 'tank', p: mx([px, py]), code: name, mtyv: true });
      for (const [name, px, py, n] of MTYV_PUMPS) nodes.push({ id: 'p_' + name, name, type: 'skid', p: mx([px, py]), code: name, count: n, mtyv: true });
      for (const path of MTYV_PIPES) paths.push({ pts: path.map(mx) });
    } else {
      const g = GEO[sys.geo];
      for (const n of g.nodes) nodes.push({ id: n[0], name: n[1], type: n[2], p: [n[3], n[4]], code: n[5], road: n[6] || null, branch: n[7] });
      const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
      for (const [a, b] of g.lines) if (byId[a] && byId[b]) paths.push({ pts: [byId[a].p, byId[b].p], a: byId[a], b: byId[b] });
      if (sys.geo === 'buenosaires') {
        const road = g.roads[0];
        paths.push({ pts: [...road].reverse().concat([byId.ba00.p]), collector: true });
        for (const n of nodes) if (n.road) paths.push({ pts: [n.p, n.road], a: n });
      }
      if (sys.geo === 'china') {
        g.roads.forEach((road, i) => {
          const end = i === 0 ? byId.ba00 : byId.m2;
          paths.push({ pts: [...road].reverse().concat([[road[0][0] + 9, end.p[1]], end.p]), collector: true });
        });
        for (const n of nodes) if (n.road) paths.push({ pts: [n.p, n.road], a: n });
      }
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const n of nodes) {
      x0 = Math.min(x0, n.p[0]); x1 = Math.max(x1, n.p[0]); z0 = Math.min(z0, n.p[1]); z1 = Math.max(z1, n.p[1]);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const T = p => [sys.at[0] + (p[0] - cx) * sys.scale, sys.at[1] + (p[1] - cz) * sys.scale];
    z.half = [(x1 - x0) / 2 * sys.scale, (z1 - z0) / 2 * sys.scale];
    for (const n of nodes) {
      const st = { ...n, sys: z, x: T(n.p)[0], z: T(n.p)[1], y: 0, rot: 0, label: null, reading: null };
      if (n.road) st.road = T(n.road);
      stations.push(st);
      z.nodes.push(st);
    }
    for (const p of paths) z.paths.push({ pts: p.pts.map(T), a: p.a ? z.nodes.find(s => s.id === p.a.id) : null, b: p.b ? z.nodes.find(s => s.id === p.b.id) : null, collector: !!p.collector, sys: z });
    zones.push(z);
  }
  const Z = Object.fromEntries(zones.map(z => [z.id, z]));
  const node = (zid, id) => Z[zid].nodes.find(n => n.id === id);
  for (const lake of LAKES) {
    const n = Z[lake.sys].nodes.find(s => s.code === lake.code);
    lake.node = n;
    lake.c = [n.x + lake.off[0], n.z + lake.off[1]];
  }
  const mtyvInlet = (() => {
    const z = Z.mtyv, n = z.paths[z.paths.length - 1].pts[0];
    return n;
  })();
  const sr = node('cuchillo', 'sr');
  const trunkDefs = [
    { name: 'Acueducto Mina I', sys: 'mina', pts: [[node('mina', 'ec1').x, node('mina', 'ec1').z], [node('mina', 'ec1').x + 8, node('mina', 'ec1').z + 22], [4, -44]] },
    { name: 'Acueducto Mina II', sys: 'mina', pts: [[node('mina', 'ec2').x, node('mina', 'ec2').z], [node('mina', 'ec2').x + 3, node('mina', 'ec2').z + 16], [-6, -44]] },
    { name: 'Distribución Buenos Aires', sys: 'ba', pts: [[node('ba', 'dt').x, node('ba', 'dt').z], [-52, -6]] },
    { name: 'Distribución Buenos Aires', sys: 'ba', pts: [[node('ba', 'ho').x, node('ba', 'ho').z], [-60, 14], [-52, 14]] },
    { name: 'Llegada Santiago I', sys: 'santiago', pts: [[node('santiago', 'l1').x, node('santiago', 'l1').z], [-44, 40], [-34, 30]] },
    { name: 'Llegada Santiago II', sys: 'santiago', pts: [[node('santiago', 'l2').x, node('santiago', 'l2').z], [-28, 40], [-20, 30]] },
    { name: 'Acueducto Linares', sys: 'linares', pts: [[node('linares', 'li04').x, node('linares', 'li04').z], [node('linares', 'li04').x - 4, 50], [sr.x + 6, sr.z + 16], [sr.x, sr.z]] },
    { name: 'San Roque → Área Metropolitana', sys: 'cuchillo', pts: [[sr.x, sr.z], [30, 6]] },
    { name: 'Acueducto a Monterrey V', sys: 'mtyv', pts: [[sr.x, sr.z], [36, -8], [-30, -52], [mtyvInlet[0] + 10, mtyvInlet[1] - 2], mtyvInlet] }
  ];
  for (const t of trunkDefs) trunks.push({ ...t, sys: Z[t.sys] });

  const zoneEll = zones.map(z => ({ c: z.at, r: [z.half[0] + 16, z.half[1] + 16] }));
  const corridors = trunks.map(t => t.pts);
  const terrainH = (x, z) => {
    let mask = 0;
    for (const e of zoneEll) {
      const q = Math.hypot((x - e.c[0]) / e.r[0], (z - e.c[1]) / e.r[1]);
      mask = Math.max(mask, smooth(1.5, 1, q));
    }
    const mdx = Math.max(METRO.x0 - x, x - METRO.x1, 0), mdz = Math.max(METRO.z0 - z, z - METRO.z1, 0);
    mask = Math.max(mask, smooth(26, 4, Math.hypot(mdx, mdz)));
    for (const c of corridors) mask = Math.max(mask, smooth(16, 5, lineDist(x, z, c)));
    let m = 0;
    for (const r of RIDGES) {
      const d = lineDist(x, z, r.pts);
      if (d < r.W * 3) {
        const rid = 1 - Math.abs(2 * vnoise(x * .06 + r.H, z * .06) - 1), rid2 = 1 - Math.abs(2 * vnoise(x * .14 + 5, z * .14 + r.W) - 1);
        m += r.H * Math.exp(-(d * d) / (r.W * r.W)) * (.42 + .62 * rid * rid + .28 * rid2);
      }
    }
    const ex = Math.max(0, Math.max(BOUNDS.x0 + 70 - x, x - BOUNDS.x1 + 70) / 70), ez = Math.max(0, Math.max(BOUNDS.z0 + 60 - z, z - BOUNDS.z1 + 60) / 60);
    m += 46 * Math.pow(Math.min(1, Math.max(ex, ez)), 1.6) * (.7 + .5 * fbm(x * .03, z * .03));
    const hills = 5.5 * (fbm(x * .018 + 9, z * .018 + 3) - .38);
    const rough = 1.6 * (fbm(x * .11, z * .11) - .5);
    let h = .9 + lerp((m + hills + rough) * 1, .35 * (fbm(x * .04, z * .04) - .5), mask);
    for (const l of LAKES) {
      const dx = x - l.c[0], dz = z - l.c[1], c = Math.cos(l.rot), s = Math.sin(l.rot);
      const u = (dx * c - dz * s) / l.r[0], v = (dx * s + dz * c) / l.r[1];
      const q = Math.hypot(u, v) * (1 + .22 * (vnoise(x * .12 + 7, z * .12) - .5));
      if (q < 1.6) {
        const k = smooth(.72, 1.12, q);
        h = h * k + (-2.6 + .8 * q) * (1 - k);
      }
    }
    return h;
  };

  class Mesh {
    constructor() {
      this.d = [];
    }
    v(p, n, c, k = 0, u = 0) {
      this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], k, u);
    }
    tri(a, b, c, col, k = 0, ua = 0, ub = 0, uc = 0) {
      const n = norm(cross(sub(b, a), sub(c, a)));
      this.v(a, n, col, k, ua);
      this.v(b, n, col, k, ub);
      this.v(c, n, col, k, uc);
    }
    quad(a, b, c, d, col, k = 0) {
      this.tri(a, b, c, col, k);
      this.tri(a, c, d, col, k);
    }
    box(cx, y0, cz, sx, sy, sz, rot, col, top = null, k = 0) {
      const c = Math.cos(rot), s = Math.sin(rot);
      const P = (x, y, z) => [cx + x * c - z * s, y, cz + x * s + z * c];
      const hx = sx / 2, hz = sz / 2, y1 = y0 + sy;
      const p = [P(-hx, y0, -hz), P(hx, y0, -hz), P(hx, y0, hz), P(-hx, y0, hz), P(-hx, y1, -hz), P(hx, y1, -hz), P(hx, y1, hz), P(-hx, y1, hz)];
      const shade = f => col.map(v => v * f);
      this.quad(p[4], p[7], p[6], p[5], top || col, k);
      this.quad(p[4], p[5], p[1], p[0], shade(.92), k);
      this.quad(p[5], p[6], p[2], p[1], shade(.86), k);
      this.quad(p[6], p[7], p[3], p[2], shade(.95), k);
      this.quad(p[7], p[4], p[0], p[3], shade(.88), k);
    }
    cyl(cx, y0, cz, r, h, seg, col, top = null, k = 0, cap = true, r2 = r) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const b0 = [cx + c0 * r, y0, cz + s0 * r], b1 = [cx + c1 * r, y0, cz + s1 * r], t0 = [cx + c0 * r2, y0 + h, cz + s0 * r2], t1 = [cx + c1 * r2, y0 + h, cz + s1 * r2];
        const n0 = norm([c0, (r - r2) / h, s0]), n1 = norm([c1, (r - r2) / h, s1]);
        this.v(b0, n0, col, k); this.v(t1, n1, col, k); this.v(b1, n1, col, k);
        this.v(b0, n0, col, k); this.v(t0, n0, col, k); this.v(t1, n1, col, k);
        if (cap && r2 > 0) this.tri([cx, y0 + h, cz], t1, t0, top || col, k);
      }
    }
    cone(cx, y0, cz, r, h, seg, col) {
      const tip = [cx, y0 + h, cz];
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        const b0 = [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r], b1 = [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r];
        const f = .86 + .14 * Math.cos(a0 - 2.2);
        this.tri(b0, tip, b1, col.map(v => v * f));
      }
    }
    tube(pts, r, seg, col, k, phase = 0) {
      let dist = phase;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], d = sub(b, a), L = Math.hypot(d[0], d[1], d[2]);
        if (L < 1e-4) continue;
        const t = norm(d), up = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
        const nx = norm(cross(t, up)), ny = cross(nx, t);
        for (let j = 0; j < seg; j++) {
          const a0 = j / seg * Math.PI * 2, a1 = (j + 1) / seg * Math.PI * 2;
          const o0 = add(scale(nx, Math.cos(a0)), scale(ny, Math.sin(a0))), o1 = add(scale(nx, Math.cos(a1)), scale(ny, Math.sin(a1)));
          const p00 = add(a, scale(o0, r)), p01 = add(a, scale(o1, r)), p10 = add(b, scale(o0, r)), p11 = add(b, scale(o1, r));
          this.v(p00, o0, col, k, dist); this.v(p10, o0, col, k, dist + L); this.v(p11, o1, col, k, dist + L);
          this.v(p00, o0, col, k, dist); this.v(p11, o1, col, k, dist + L); this.v(p01, o1, col, k, dist);
        }
        dist += L;
      }
      return dist;
    }
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

  const resample = (pts, step) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
      for (let j = 1; j <= n; j++) out.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]);
    }
    return out;
  };
  const roundPath = (pts, r) => {
    if (pts.length < 3) return pts;
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const p = [b[0] - (b[0] - a[0]) / l1 * rr, b[1] - (b[1] - a[1]) / l1 * rr], q = [b[0] + (c[0] - b[0]) / l2 * rr, b[1] + (c[1] - b[1]) / l2 * rr];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6, u = 1 - t;
        out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const lift = (pts, dy) => pts.map(p => [p[0], Math.max(terrainH(p[0], p[1]), -.2) + dy, p[1]]);

  for (const st of stations) st.y = terrainH(st.x, st.z);
  for (const z of zones) for (const p of z.paths) {
    const a = p.pts[0], b = p.pts[p.pts.length - 1];
    if (p.a && p.a.rot === 0) p.a.rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (p.b && p.b.rot === 0) p.b.rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  for (const st of stations) if (st.road && st.type === 'well') st.rot = Math.atan2(st.road[1] - st.z, st.road[0] - st.x);
  for (const st of stations) if (st.mtyv && st.type === 'skid') st.rot = 0;

  const occupied = [];
  for (const st of stations) occupied.push([st.x, st.z, st.type === 'pump' ? 7 : st.type === 'facility' ? 8 : st.type === 'well' ? 2.2 : 4.5]);
  const pipeLines = [];
  for (const z of zones) for (const p of z.paths) pipeLines.push(p.pts);
  for (const t of trunks) pipeLines.push(t.pts);
  const roads = [];
  for (const t of trunks) {
    if (t.name.startsWith('Acueducto a Monterrey')) continue;
    const pts = t.pts, off = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      off.push([pts[i][0] - dz / l * 4.5, pts[i][1] + dx / l * 4.5]);
    }
    roads.push(off);
  }
  roads.push([[-52, 52], [-20, 30]], [[30, 30], [70, 48], [88, 64]], [[30, -44], [70, -60], [112, -70]], [[-52, -44], [-80, -60]], [[-52, -10], [-90, -8]], [[30, -10], [70, 0]]);

  const buildStatic = () => {
    const m = new Mesh();
    const N = 2.75, nx = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / N), nz = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / N);
    const H = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = terrainH(BOUNDS.x0 + i * N, BOUNDS.z0 + j * N);
    const hAt = (i, j) => H[clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)];
    const nAt = (i, j) => norm([hAt(i - 1, j) - hAt(i + 1, j), 2 * N, hAt(i, j - 1) - hAt(i, j + 1)]);
    const colAt = (i, j) => {
      const x = BOUNDS.x0 + i * N, z = BOUNDS.z0 + j * N, h = hAt(i, j), n = nAt(i, j);
      const g = fbm(x * .05, z * .05), g2 = vnoise(x * .3, z * .3);
      let c = [lerp(.27, .43, g) + g2 * .03, lerp(.47, .58, g) + g2 * .03, lerp(.19, .24, g)];
      const dry = smooth(.55, .8, fbm(x * .013 + 40, z * .013));
      c = [lerp(c[0], .55, dry * .55), lerp(c[1], .55, dry * .45), lerp(c[2], .3, dry * .4)];
      const forest = Math.max(smooth(.5, .68, fbm(x * .02 + 90, z * .02 + 12)), smooth(6, 14, h) * .8) * smooth(3, 8, h);
      c = [lerp(c[0], .2, forest * .65), lerp(c[1], .37, forest * .65), lerp(c[2], .17, forest * .65)];
      const rock = Math.max(smooth(.78, .55, n[1]) * .75, smooth(26, 40, h) * .8) * (.75 + .25 * g2);
      c = [lerp(c[0], .55, rock), lerp(c[1], .52, rock), lerp(c[2], .46, rock)];
      const shore = smooth(.7, -.1, h);
      c = [lerp(c[0], .7, shore), lerp(c[1], .64, shore), lerp(c[2], .47, shore)];
      if (h < -.6) c = [.42, .4, .32];
      for (const zz of zones) {
        const b = zz.bbox;
        if (!b || x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
        const r = zz.ring;
        let inside = false;
        for (let a = 0, q = r.length - 1; a < r.length; q = a++) if ((r[a][1] > z) !== (r[q][1] > z) && x < (r[q][0] - r[a][0]) * (z - r[a][1]) / (r[q][1] - r[a][1]) + r[a][0]) inside = !inside;
        if (inside) {
          const zc = hex(zz.color);
          c = [lerp(c[0], zc[0], .12), lerp(c[1], zc[1], .12), lerp(c[2], zc[2], .12)];
        }
      }
      return c;
    };
    const P = [], NR = [], C = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      P.push([BOUNDS.x0 + i * N, hAt(i, j), BOUNDS.z0 + j * N]);
      NR.push(nAt(i, j));
      C.push(colAt(i, j));
    }
    const id = (i, j) => j * (nx + 1) + i;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
      for (const k of [a, d, c, a, c, b]) m.v(P[k], NR[k], C[k], 0);
    }
    const ribbon = (pts, w, col, k, dy = .09) => {
      const p = resample(pts, 2);
      let dist = 0;
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        const ox = -dz / l * w / 2, oz = dx / l * w / 2;
        const ya = terrainH(a[0], a[1]) + dy, yb = terrainH(b[0], b[1]) + dy;
        const A = [a[0] + ox, Math.max(ya, .05), a[1] + oz], B = [a[0] - ox, Math.max(ya, .05), a[1] - oz], Cc = [b[0] - ox, Math.max(yb, .05), b[1] - oz], D = [b[0] + ox, Math.max(yb, .05), b[1] + oz];
        m.v(A, [0, 1, 0], col, k, dist); m.v(Cc, [0, 1, 0], col, k, dist + l); m.v(B, [0, 1, 0], col, k, dist);
        m.v(A, [0, 1, 0], col, k, dist); m.v(D, [0, 1, 0], col, k, dist + l); m.v(Cc, [0, 1, 0], col, k, dist + l);
        dist += l;
      }
    };
    for (const r of roads) ribbon(roundPath(r, 8), 2.6, [.3, .31, .33], 0);
    for (let x = METRO.x0; x <= METRO.x1 + .1; x += 10) ribbon([[x, METRO.z0], [x, METRO.z1]], 1.5, [.33, .34, .36], 0, .07);
    for (let z = METRO.z0; z <= METRO.z1 + .1; z += 10) ribbon([[METRO.x0, z], [METRO.x1, z]], 1.5, [.33, .34, .36], 0, .07);
    for (let bx = METRO.x0; bx < METRO.x1 - 1; bx += 10) for (let bz = METRO.z0; bz < METRO.z1 - 1; bz += 10) {
      const cx = bx + 5, cz = bz + 5;
      if (pipeLines.some(l => lineDist(cx, cz, l) < 5.5)) continue;
      const center = 1 - smooth(10, 45, Math.hypot(cx + 8, cz + 4));
      const k = Math.floor(hash(cx, cz) * 3) + 2;
      for (let q = 0; q < k; q++) {
        const ox = (q % 2 ? 1.9 : -1.9) + (hash(cx + q, cz) - .5) * .8, oz = (q > 1 ? 1.9 : -1.9) + (hash(cx, cz + q) - .5) * .8;
        const h = 1.2 + hash(cx * 3 + q, cz) * 3 + center * center * hash(cx, cz * 5 + q) * 15;
        const w = 2.4 + hash(q, cx) * 1.4, d = 2.4 + hash(cz, q) * 1.4, y = terrainH(cx + ox, cz + oz) - .2;
        const tint = .72 + hash(cx + q * 9, cz) * .18, warm = hash(cz + q, cx) * .08;
        m.box(cx + ox, y, cz + oz, w, h, d, 0, [tint + warm, tint + warm * .5, tint - warm * .2], [tint * .82, tint * .82, tint * .84], h > 4 ? 7 : 0);
      }
    }
    const treeOk = (x, z, h) => {
      if (h < .4 || h > 38) return false;
      if (x > METRO.x0 - 4 && x < METRO.x1 + 4 && z > METRO.z0 - 4 && z < METRO.z1 + 4) return false;
      for (const o of occupied) if (Math.abs(x - o[0]) < o[2] + 3 && Math.abs(z - o[1]) < o[2] + 3) return false;
      for (const l of pipeLines) if (lineDist(x, z, l) < 2.6) return false;
      for (const r of roads) if (lineDist(x, z, r) < 3.2) return false;
      return true;
    };
    for (let gx = BOUNDS.x0 + 2; gx < BOUNDS.x1 - 2; gx += 3.1) for (let gz = BOUNDS.z0 + 2; gz < BOUNDS.z1 - 2; gz += 3.1) {
      const x = gx + (hash(gx, gz) - .5) * 2.6, z = gz + (hash(gz, gx) - .5) * 2.6;
      const hh = terrainH(x, z);
      const dens = Math.max(smooth(.36, .62, fbm(x * .02 + 90, z * .02 + 12)), smooth(5, 14, hh) * .75);
      let inZone = 0;
      for (const e of zoneEll) inZone = Math.max(inZone, smooth(1.2, .9, Math.hypot((x - e.c[0]) / e.r[0], (z - e.c[1]) / e.r[1])));
      if (hash(x * 1.7, z * 2.3) > dens * (1 - inZone * .75) * .85 + .04) continue;
      const h = hh;
      if (!treeOk(x, z, h)) continue;
      const s = .8 + hash(x, z * 3) * .7, kind = hash(z, x * 7);
      const g = [.16 + hash(x * 5, z) * .08, .32 + hash(x, z * 5) * .12, .14 + hash(x * 2, z) * .05];
      m.cyl(x, h - .1, z, .14 * s, 1 * s, 4, [.38, .27, .17], null, 0, false);
      if (kind > .4) {
        m.cone(x, h + .6 * s, z, 1.3 * s, 2.6 * s, 6, g);
        m.cone(x, h + 1.7 * s, z, .95 * s, 2 * s, 6, g.map(v => v * 1.08));
      } else m.cyl(x, h + .7 * s, z, 1.25 * s, 1.7 * s, 6, g.map(v => v * 1.12), g.map(v => v * 1.25), 0, true, .55 * s);
    }
    return m;
  };

  const BLUE = [.16, .44, .86], STEEL = [.5, .56, .62], CONC = [.66, .66, .64], WALL = [.82, .83, .84], ROOF = [.5, .53, .57], DARK = [.24, .27, .31];
  const buildStations = () => {
    const m = new Mesh(), glass = new Mesh();
    for (const st of stations) {
      const x = st.x, z = st.z, y = st.y, r = st.rot, c = Math.cos(r), s = Math.sin(r);
      const L = (a, b) => [x + a * c - b * s, z + a * s + b * c];
      if (st.type === 'pump') {
        m.box(x, y - .3, z, 9, .45, 6.4, r, CONC);
        m.box(x, y, z, 7, 3.3, 4.2, r, WALL, ROOF);
        m.box(x, y + 3.3, z, 7.2, .25, 4.4, r, [.6, .62, .65]);
        for (const side of [-1, 1]) {
          const p = L(0, side * 2.12);
          m.box(p[0], y + 1.8, p[1], 5.6, .7, .06, r, [.3, .42, .52]);
        }
        const p = L(3.52, 0);
        m.box(p[0], y, p[1], .06, 2.2, 1.4, r, [.36, .4, .45]);
      } else if (st.type === 'tank') {
        const R = st.mtyv ? 2.5 : 2.15, Ht = st.mtyv ? 5 : 4.6;
        m.box(x, y - .3, z, R * 2.5, .5, R * 2.5, 0, [.22, .24, .27]);
        m.cyl(x, y + .2, z, R + .12, .25, 20, [.55, .58, .62]);
        m.cyl(x, y + Ht, z, R + .1, .18, 20, [.62, .65, .7], null, 0, false);
        glass.cyl(x, y + .2, z, R, Ht, 24, [.75, .88, .97], [.8, .9, .98], 4, true);
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          m.box(x + Math.cos(a) * R, y + .2, z + Math.sin(a) * R, .12, Ht, .12, a, [.62, .65, .7]);
        }
      } else if (st.type === 'facility') {
        const nm = st.name.toLowerCase();
        if (nm.includes('túnel')) {
          m.box(x, y - .3, z, 5, 3.4, 3, r, [.6, .58, .54], [.5, .52, .46]);
          const p = L(0, 1.52);
          m.box(p[0], y, p[1], 2.4, 2.2, .1, r, [.08, .09, .1]);
        } else if (nm.includes('cisterna') || nm.includes('rompedor')) {
          m.box(x, y - .3, z, 9, .5, 9, r, CONC);
          m.cyl(x, y, z, 3.6, 2.4, 22, [.74, .76, .78], [.55, .58, .6]);
          m.box(x, y, z + 5, 3, 2, 2.2, r, WALL, ROOF);
        } else if (nm.includes('manantial')) {
          m.box(x, y - .3, z, 6, .5, 6, r, CONC);
          m.box(x, y - .25, z, 4.6, .6, 4.6, r, [.6, .62, .6]);
        } else {
          m.box(x, y - .3, z, 13, .45, 9, r, CONC);
          const a = L(-3.2, -1.2), b = L(3.2, -1.2), q = L(0, 2.6);
          m.box(a[0], y, a[1], 5, .8, 4, r, [.7, .72, .73]);
          m.box(b[0], y, b[1], 5, .8, 4, r, [.7, .72, .73]);
          m.box(q[0], y, q[1], 7, 2.8, 3, r, WALL, ROOF);
        }
      } else if (st.type === 'meter') {
        m.box(x, y - .3, z, 3.4, .45, 3.4, r, CONC);
        m.box(x, y, z, 1.3, 1.7, .9, r, [.86, .87, .88], [.55, .6, .66]);
        m.box(x, y + 1.15, z, 1.32, .18, .92, r, [.2, .45, .8]);
      } else if (st.type === 'well') {
        m.box(x, y - .25, z, 1.9, .4, 1.9, r, CONC);
        m.cyl(x, y + .1, z, .38, 1.1, 8, [.2, .42, .7], [.3, .5, .8]);
        m.cyl(x, y + 1.2, z, .2, .35, 6, [.25, .28, .32]);
      } else if (st.type === 'reservoir') {
        const lake = LAKES.find(l => l.node === st);
        const ang = lake ? Math.atan2(lake.c[1] - z, lake.c[0] - x) : 0;
        m.box(x, y - 1.2, z, 2.2, 4.4, 14, ang, [.7, .68, .63], [.62, .6, .56]);
        m.cyl(x + Math.cos(ang) * 3.2, -1, z + Math.sin(ang) * 3.2, 1.1, 4.6, 10, [.78, .78, .76], [.5, .52, .55]);
      } else if (st.type === 'skid') {
        m.box(x, y - .3, z, st.count * 1.3 + 2, .45, 3.2, 0, CONC);
        m.box(x, y, z - 1.1, st.count * 1.3 + 1.4, 2.1, .9, 0, [.78, .8, .82], ROOF);
      }
    }
    return { m, glass };
  };

  const buildDynamic = () => {
    const m = new Mesh(), lights = new Mesh();
    const flowing = p => {
      const r = [p.a, p.b].filter(Boolean).map(s => s.reading).filter(r => r && r.flow != null);
      if (r.length) return r.some(q => q.flow > 0);
      return zoneFlowOn(p.sys);
    };
    for (const z of zones) for (const p of z.paths) {
      const pts = p.lifted || (p.lifted = lift(resample(roundPath(p.pts, 2.4), 1.6), p.collector ? .55 : .5));
      const on = flowing(p);
      m.tube(pts, p.collector ? .38 : .42, 7, on ? BLUE : STEEL, on ? 2 : 3);
    }
    for (const t of trunks) {
      const pts = t.lifted || (t.lifted = lift(resample(roundPath(t.pts, 10), 2), .75));
      const on = zoneFlowOn(t.sys);
      m.tube(pts, .62, 8, on ? BLUE : STEEL, on ? 2 : 3);
    }
    const lamp = (x, y, z, st, size = .22) => {
      const col = st === 1 ? [.2, 1, .35] : st === 0 ? [1, .25, .2] : [.6, .62, .65];
      lights.box(x, y, z, size, size, size, 0, col, col, 5);
    };
    for (const st of stations) {
      const rd = st.reading || {}, x = st.x, z = st.z, y = st.y, c = Math.cos(st.rot), s = Math.sin(st.rot);
      const L = (a, b) => [x + a * c - b * s, z + a * s + b * c];
      const stCode = rd.status === 'operando' ? 1 : rd.status === 'sin_comunicacion' ? 0 : -1;
      if (st.type === 'tank') {
        const R = st.mtyv ? 2.5 : 2.15, Ht = st.mtyv ? 5 : 4.6;
        const f = rd.frac == null ? 0 : clamp(rd.frac, .03, .98);
        if (f > 0) m.cyl(x, y + .22, z, R - .1, (Ht - .1) * f, 20, [.16, .45, .86], [.32, .62, .95], 1);
        lamp(x, y + Ht + .45, z, stCode, .3);
      } else if (st.type === 'pump') {
        const pumps = rd.pumps && rd.pumps.length ? rd.pumps : [null, null, null, null];
        const n = pumps.length, w = Math.min(1.25, 7 / n);
        pumps.forEach((on, i) => {
          const p = L((i - (n - 1) / 2) * w, -3.15);
          m.cyl(p[0], y, p[1], .34, .9, 8, [.22, .36, .52], [.3, .45, .6]);
          lamp(p[0], y + 1.05, p[1], on === true ? 1 : on === false ? 0 : -1, .2);
        });
        const q = L(0, 0);
        lamp(q[0], y + 3.75, q[1], stCode, .35);
      } else if (st.type === 'skid') {
        const pumps = rd.pumps && rd.pumps.length ? rd.pumps : Array(st.count).fill(null);
        pumps.forEach((on, i) => {
          const px = x + (i - (pumps.length - 1) / 2) * 1.3;
          m.cyl(px, y, z + .5, .4, 1, 8, [.22, .36, .52], [.3, .45, .6]);
          lamp(px, y + 1.15, z + .5, on === true ? 1 : on === false ? 0 : -1, .22);
        });
      } else if (st.type === 'well') {
        lamp(x, y + 1.8, z, stCode, .26);
      } else if (st.type === 'meter') {
        lamp(x, y + 2, z, stCode, .26);
      } else if (st.type === 'facility') {
        lamp(x, y + 3.6, z, stCode, .32);
      }
    }
    return { m, lights };
  };

  const buildZoneBorders = () => {
    const ground = new Mesh(), wall = new Mesh();
    for (const z of zones) {
      const pts = [];
      for (const n of z.nodes) pts.push([n.x, n.z]);
      for (const p of z.paths) for (const q of resample(p.pts, 6)) pts.push(q);
      pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const crossZ = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [], upper = [];
      for (const p of pts) {
        while (lower.length >= 2 && crossZ(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        while (upper.length >= 2 && crossZ(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
      }
      const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
      const R = 9, ring = [];
      for (let i = 0; i < hull.length; i++) {
        const prev = hull[(i + hull.length - 1) % hull.length], p = hull[i], next = hull[(i + 1) % hull.length];
        const a0 = Math.atan2(p[1] - prev[1], p[0] - prev[0]) - Math.PI / 2, a1 = Math.atan2(next[1] - p[1], next[0] - p[0]) - Math.PI / 2;
        let da = a1 - a0;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const steps = Math.max(1, Math.ceil(Math.abs(da) / .2));
        for (let k = 0; k <= steps; k++) {
          const a = a0 + da * k / steps;
          ring.push([p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R]);
        }
      }
      ring.push(ring[0]);
      const line = resample(ring, 2.2);
      z.ring = line;
      z.bbox = [Math.min(...line.map(p => p[0])), Math.max(...line.map(p => p[0])), Math.min(...line.map(p => p[1])), Math.max(...line.map(p => p[1]))];
      const col = hex(z.color);
      let dist = 0;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        const ox = -dz / l * .7, oz = dx / l * .7;
        const ya = Math.max(terrainH(a[0], a[1]), 0) + .14, yb = Math.max(terrainH(b[0], b[1]), 0) + .14;
        ground.quad([a[0] + ox, ya, a[1] + oz], [b[0] + ox, yb, b[1] + oz], [b[0] - ox, yb, b[1] - oz], [a[0] - ox, ya, a[1] - oz], col, 5);
        const A = [a[0], ya, a[1]], B = [b[0], yb, b[1]], A2 = [a[0], ya + 3.2, a[1]], B2 = [b[0], yb + 3.2, b[1]];
        const n = norm([-dz, 0, dx]);
        wall.v(A, n, col, 6, 0); wall.v(B, n, col, 6, 0); wall.v(B2, n, col, 6, 1);
        wall.v(A, n, col, 6, 0); wall.v(B2, n, col, 6, 1); wall.v(A2, n, col, 6, 1);
        dist += l;
      }
      let cx = 0, cz = 0;
      for (const p of hull) {
        cx += p[0];
        cz += p[1];
      }
      z.center = [cx / hull.length, cz / hull.length];
      let rad = 0;
      for (const p of hull) rad = Math.max(rad, Math.hypot(p[0] - z.center[0], (p[1] - z.center[1]) * 1.5));
      z.radius = rad + R;
    }
    return { ground, wall };
  };

  const buildWater = () => {
    const m = new Mesh();
    for (const l of LAKES) {
      const R = Math.max(l.r[0], l.r[1]) * 1.75, n = 24;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x0 = l.c[0] - R + i / n * 2 * R, x1 = l.c[0] - R + (i + 1) / n * 2 * R, z0 = l.c[1] - R + j / n * 2 * R, z1 = l.c[1] - R + (j + 1) / n * 2 * R;
        const mn = Math.min(terrainH(x0, z0), terrainH(x1, z0), terrainH(x0, z1), terrainH(x1, z1));
        if (mn > -.05) continue;
        m.quad([x0, -.35, z0], [x0, -.35, z1], [x1, -.35, z1], [x1, -.35, z0], [.2, .45, .62], 1);
      }
    }
    return m;
  };

  const VS = `attribute vec3 aPos;attribute vec3 aNrm;attribute vec3 aCol;attribute vec2 aAux;uniform mat4 uVP;varying vec3 vPos;varying vec3 vNrm;varying vec3 vCol;varying vec2 vAux;void main(){vPos=aPos;vNrm=aNrm;vCol=aCol;vAux=aAux;gl_Position=uVP*vec4(aPos,1.0);}`;
  const FS = `precision highp float;varying vec3 vPos;varying vec3 vNrm;varying vec3 vCol;varying vec2 vAux;uniform vec3 uCamera;uniform vec3 uSun;uniform vec3 uSky;uniform vec3 uGround;uniform vec3 uFog;uniform float uTime;uniform float uFlowT;uniform float uNight;uniform vec2 uFogR;uniform float uWater;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float k=floor(vAux.x+0.5);vec3 n=normalize(vNrm);vec3 V=normalize(uCamera-vPos);vec3 c=vCol;float a=1.0;vec3 emit=vec3(0.0);
if(k>0.5&&k<1.5){vec2 q=vPos.xz*0.35;float w=sin(q.x*1.7+uTime*1.1*uWater)*sin(q.y*1.3-uTime*0.9*uWater)+0.5*sin((q.x+q.y)*2.9+uTime*1.7*uWater);n=normalize(vec3(w*0.06,1.0,w*0.05));float fr=pow(1.0-max(dot(n,V),0.0),3.0);c=mix(vec3(0.1,0.32,0.45),vec3(0.55,0.72,0.82),fr*0.8);a=0.92;}
if(k>1.5&&k<2.5){float s=fract(vAux.y*0.22-uFlowT);float st=smoothstep(0.0,0.12,s)*(1.0-smoothstep(0.4,0.55,s));c=mix(c,vec3(0.62,0.86,1.0),st*0.55*uWater);}
if(k>3.5&&k<4.5){float fr=pow(1.0-abs(dot(n,V)),2.0);a=0.16+fr*0.5;}
if(k>6.5&&k<7.5){float fy=fract(vPos.y*0.9);float fx=fract((vPos.x+vPos.z)*0.8);float win=step(0.35,fy)*step(fy,0.8)*step(0.25,fx)*step(fx,0.75)*step(0.5,abs(n.x)+abs(n.z));c=mix(c,vec3(0.32,0.42,0.52),win*0.6);emit+=win*uNight*step(0.45,h21(floor(vPos.xz*0.8)+floor(vPos.y*0.9)))*vec3(1.0,0.82,0.5)*0.9;}
float dif=max(dot(n,uSun),0.0);vec3 hemi=mix(uGround,uSky,n.y*0.5+0.5);vec3 col=c*(hemi*0.62+dif*vec3(1.0,0.96,0.88)*0.72*(1.0-uNight*0.85));
if(k>0.5&&k<1.5){vec3 hv=normalize(uSun+V);col+=pow(max(dot(n,hv),0.0),90.0)*vec3(1.0,0.95,0.85)*(1.0-uNight*0.7);}
if(k>3.5&&k<4.5){vec3 hv=normalize(uSun+V);col+=pow(max(dot(n,hv),0.0),60.0)*0.6;}
if(k>4.5&&k<5.5){col=c*(0.85+0.15*uNight)+c*uNight*0.6;}
if(k>5.5&&k<6.5){col=c*1.1;a=(1.0-vAux.y)*0.34*(1.0+uNight*0.6);}
col+=emit;float f=smoothstep(uFogR.x,uFogR.y,distance(vPos,uCamera));col=mix(col,uFog,f*0.9);gl_FragColor=vec4(col,a);}`;
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const A = { pos: gl.getAttribLocation(prog, 'aPos'), nrm: gl.getAttribLocation(prog, 'aNrm'), col: gl.getAttribLocation(prog, 'aCol'), aux: gl.getAttribLocation(prog, 'aAux') };
  const U = {};
  for (const n of ['uVP', 'uCamera', 'uSun', 'uSky', 'uGround', 'uFog', 'uTime', 'uFlowT', 'uNight', 'uFogR', 'uWater']) U[n] = gl.getUniformLocation(prog, n);
  const upload = (mesh, old) => {
    const buf = old && old.buf || gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.d), gl.STATIC_DRAW);
    return { buf, n: mesh.d.length / 11 };
  };
  const draw = obj => {
    if (!obj || !obj.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, obj.buf);
    gl.vertexAttribPointer(A.pos, 3, gl.FLOAT, false, 44, 0);
    gl.vertexAttribPointer(A.nrm, 3, gl.FLOAT, false, 44, 12);
    gl.vertexAttribPointer(A.col, 3, gl.FLOAT, false, 44, 24);
    gl.vertexAttribPointer(A.aux, 2, gl.FLOAT, false, 44, 36);
    gl.drawArrays(gl.TRIANGLES, 0, obj.n);
  };
  for (const k in A) gl.enableVertexAttribArray(A[k]);

  const state = { night: false, water: true, speed: 1, flowLabels: true, levels: true, labels: true, alerts: true, date: true, showInfo: true, auto: '', free: 0, spinFast: false, selected: null, zoneSel: null, presIndex: 0, presPaused: false, presAt: 0, tourIndex: 0, tourAt: 0, autoZoom: 1 };

  const zoneFlowOn = z => {
    if (!z.data) return true;
    const v = zoneMain(z);
    return v.value == null ? true : v.value > 0;
  };
  const zoneMain = z => {
    if (!z.data) return { value: null, label: z.main.label };
    if (z.id === 'mtyv') {
      const f = z.data.flujos && z.data.flujos.monterreyv_salida;
      return { value: f && f.lps != null ? +f.lps : null, label: z.main.label };
    }
    let sum = 0, any = false;
    for (const c of z.main.codes) {
      const it = z.data.items && z.data.items[c];
      if (it && it.flow != null && isFinite(it.flow)) {
        sum += +it.flow;
        any = true;
      }
    }
    return { value: any ? sum : null, label: z.main.label };
  };
  const readStation = st => {
    const z = st.sys, d = z.data;
    if (!d) return { status: 'sin_datos', flow: null, level: null };
    if (st.mtyv) {
      if (st.type === 'skid') {
        const b = d.bombas && d.bombas[st.code];
        return { status: b ? 'operando' : 'sin_datos', pumps: b || null, flow: null, level: null };
      }
      const t = d.tanques && d.tanques[st.code];
      if (!t) return { status: 'sin_datos', flow: null, level: null };
      const cap = t.capacidad_cm ? t.capacidad_cm / 100 : 8;
      return { status: t.estado === 'actual' ? 'operando' : t.estado || 'sin_datos', level: t.nivel_m, trend: t.tendencia_m, frac: t.nivel_m != null ? t.nivel_m / cap : null, updated: t.hora, observation: !!t.en_observacion, flow: null, cap };
    }
    const it = st.code && d.items ? d.items[st.code] : null;
    if (!it) return { status: 'sin_datos', flow: null, level: null };
    const max = it.maximum && it.maximum > 0 ? it.maximum : st.type === 'tank' ? 6 : null;
    const pct = (it.extra || []).find(e => e.unit === '%');
    return { status: it.status || 'sin_datos', flow: it.flow, level: it.level, frac: it.level != null && max ? it.level / max : null, updated: it.updated, pumps: it.pumps ? it.pumps.map(p => !!p.on) : null, pumpNames: it.pumps ? it.pumps.map(p => p.name) : null, extra: it.extra || [], observation: !!it.observation, pct: pct ? pct.value : null };
  };
  const STATUS_TEXT = { operando: 'Operando', sin_comunicacion: 'Sin comunicación', sin_datos: 'Sin datos' };
  const TYPE_TEXT = { pump: 'Planta de bombeo', tank: 'Tanque', facility: 'Instalación', meter: 'Medidor', well: 'Pozo', reservoir: 'Presa', skid: 'Equipo de bombeo' };

  let gStatic = null, gStations = null, gGlass = null, gDyn = null, gLights = null, gBorder = null, gWall = null, gWater = null;
  const buildAll = () => {
    const bz = buildZoneBorders();
    gBorder = upload(bz.ground);
    gWall = upload(bz.wall);
    gStatic = upload(buildStatic());
    const s = buildStations();
    gStations = upload(s.m);
    gGlass = upload(s.glass);
    gWater = upload(buildWater());
    rebuildDynamic();
  };
  let dynSig = '';
  const rebuildDynamic = () => {
    for (const st of stations) st.reading = readStation(st);
    const sig = stations.map(st => {
      const r = st.reading;
      return [r.status, r.flow > 0 ? 1 : r.flow == null ? 2 : 0, r.frac == null ? '' : Math.round(r.frac * 200), r.pumps ? r.pumps.map(Number).join('') : ''].join(',');
    }).join(';') + zones.map(z => zoneFlowOn(z) ? 1 : 0).join('');
    if (sig === dynSig && gDyn) return;
    dynSig = sig;
    const d = buildDynamic();
    gDyn = upload(d.m, gDyn);
    gLights = upload(d.lights, gLights);
  };

  const perspective = (fov, asp, n, f) => {
    const t = 1 / Math.tan(fov / 2);
    return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
  };
  const lookAt = (e, t, u) => {
    const z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
  };
  const matMul = (a, b) => {
    const r = new Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3];
    return r;
  };

  const FOV = 42 * Math.PI / 180;
  let vw = 1, vh = 1, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
  };
  resize();
  window.addEventListener('resize', resize);

  const occ = { l: 0, r: 0, at: -1e9, s: 0, v: 0 };
  const occlusion = now => {
    if (now - occ.at < 250) return occ;
    occ.at = now;
    const sp = $('summaryPanel'), pp = $('presentationPanel');
    occ.l = vw > 760 && sp && !sp.hidden ? sp.getBoundingClientRect().right + 6 : 0;
    occ.r = vw > 760 && pp && !pp.hidden ? vw - pp.getBoundingClientRect().left + 6 : 0;
    return occ;
  };
  const freeFrac = () => clamp((vw - occ.l - occ.r) / vw, .35, 1);
  const overviewView = () => {
    const tanV = Math.tan(FOV / 2), tanH = tanV * vw / vh * freeFrac();
    const portrait = vh > vw;
    const d = Math.max((portrait ? 214 : 200) / tanH, (portrait ? 120 : 150) / tanV) * .98;
    return { t: [12, 0, 6], yaw: 0, pitch: portrait ? 1.12 : .9, dist: clamp(d, 200, 1200) };
  };
  const zoneView = (z, yaw = 0, pitch = .62) => {
    const tanV = Math.tan(FOV / 2), tanH = tanV * vw / vh * freeFrac(), c = Math.cos(yaw), s = Math.sin(yaw);
    let hw = 0, hd = 0;
    for (const p of z.ring) {
      const dx = p[0] - z.center[0], dz = p[1] - z.center[1];
      hw = Math.max(hw, Math.abs(dx * c - dz * s));
      hd = Math.max(hd, Math.abs(dx * s + dz * c));
    }
    const d = Math.max(hw / tanH, hd * Math.sin(pitch) / tanV * 1.3) * .9 + 6;
    return { t: [z.center[0], 2, z.center[1]], yaw, pitch, dist: clamp(d, 60, 320) };
  };
  const cam = { t: [0, 0, 0], yaw: 0, pitch: .9, dist: 400, vt: [0, 0, 0], vyaw: 0, vpitch: 0, vdist: 0 };
  const goal = { t: [0, 0, 0], yaw: 0, pitch: .9, dist: 400 };
  let eye = [0, 0, 0], VP = null, inputAt = -1e9;
  const setGoal = v => {
    goal.t = [...v.t];
    goal.yaw = v.yaw;
    goal.pitch = v.pitch;
    goal.dist = v.dist;
  };
  const snap = () => {
    cam.t = [...goal.t];
    cam.yaw = goal.yaw;
    cam.pitch = goal.pitch;
    cam.dist = goal.dist;
    cam.vt = [0, 0, 0];
    cam.vyaw = cam.vpitch = cam.vdist = 0;
  };
  const stepCamera = (dt, now) => {
    const user = now - inputAt < 450;
    const w = user ? 9 : 1.9, steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps;
    const amax = user ? 1e9 : cam.dist * .9 + 30, vmax = user ? 1e9 : cam.dist * .9 + 40;
    let dy = goal.yaw - cam.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const yawGoal = cam.yaw + dy;
    const ld = Math.log(cam.dist), lg = Math.log(goal.dist);
    let lv = cam.vdist, lcur = ld;
    for (let s = 0; s < steps; s++) {
      const a = [0, 1, 2].map(i => w * w * (goal.t[i] - cam.t[i]) - 2 * w * cam.vt[i]);
      const as = Math.hypot(a[0], a[1], a[2]);
      if (as > amax && a[0] * cam.vt[0] + a[1] * cam.vt[1] + a[2] * cam.vt[2] >= 0) for (let i = 0; i < 3; i++) a[i] *= amax / as;
      for (let i = 0; i < 3; i++) cam.vt[i] += a[i] * h;
      const sp = Math.hypot(cam.vt[0], cam.vt[1], cam.vt[2]);
      if (sp > vmax) for (let i = 0; i < 3; i++) cam.vt[i] *= vmax / sp;
      for (let i = 0; i < 3; i++) cam.t[i] += cam.vt[i] * h;
      const wy = user ? 12 : 1.7;
      cam.vyaw += (wy * wy * (yawGoal - cam.yaw) - 2 * wy * cam.vyaw) * h;
      cam.vyaw = clamp(cam.vyaw, -1.2, 1.2);
      cam.yaw += cam.vyaw * h;
      cam.vpitch += (wy * wy * (goal.pitch - cam.pitch) - 2 * wy * cam.vpitch) * h;
      cam.pitch += cam.vpitch * h;
      const wd = user ? 10 : 1.8;
      lv += (wd * wd * (lg - lcur) - 2 * wd * lv) * h;
      lv = clamp(lv, -1.1, 1.1);
      lcur += lv * h;
    }
    cam.vdist = lv;
    cam.dist = Math.exp(lcur);
    cam.pitch = clamp(cam.pitch, .12, 1.52);
    const cp = Math.cos(cam.pitch);
    eye = [cam.t[0] + cam.dist * cp * Math.sin(cam.yaw), cam.t[1] + cam.dist * Math.sin(cam.pitch), cam.t[2] + cam.dist * cp * Math.cos(cam.yaw)];
    const floor = Math.max(terrainH(eye[0], eye[2]), 0) + 4;
    if (eye[1] < floor) eye[1] = floor;
  };

  const goalFromAuto = (now, dt) => {
    const rate = state.spinFast ? 1.8 : 1;
    if (state.auto === 'around') {
      const o = overviewView();
      goal.t = o.t;
      goal.pitch = .66;
      goal.dist = o.dist * .9 * state.autoZoom;
      goal.yaw += dt * .075 * rate;
    } else if (state.auto === 'spin') {
      if (now - state.tourAt > 17000 / rate) {
        state.tourIndex = (state.tourIndex + 1) % zones.length;
        state.tourAt = now;
      }
      const z = zones[state.tourIndex];
      if (!z.fitAt || now - z.fitAt > 1000) {
        z.fit = zoneView(z, 0, .58);
        const f2 = zoneView(z, Math.PI / 2, .58);
        z.fit.dist = Math.max(z.fit.dist, f2.dist) * .92;
        z.fitAt = now;
      }
      goal.t = z.fit.t;
      goal.pitch = .58;
      goal.dist = z.fit.dist * state.autoZoom;
      goal.yaw += dt * .16 * rate;
    } else if (state.auto === 'presentation') {
      const z = zones[state.presIndex], v = zoneView(z);
      if (!state.presPaused && now - state.presAt > 15000) {
        presGo(state.presIndex + 1);
        return;
      }
      const base = state.presBase || 0, t = (now - state.presAt) / 1000;
      const yaw = base + Math.sin(t * .22) * .3;
      const fit = zoneView(z, base, .6);
      goal.t = fit.t;
      goal.yaw = yaw;
      goal.pitch = .6;
      goal.dist = fit.dist * state.autoZoom;
    }
  };

  const project = p => {
    if (!VP) return null;
    const m = VP, x = p[0], y = p[1], z = p[2];
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w < .1) return null;
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * vw, (-(m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5 + .5) * vh, w];
  };

  const labelsEl = $('labels');
  const zonePills = zones.map(z => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'rd-zone';
    el.style.setProperty('--zc', z.color);
    if (z.id === 'linares') el.classList.add('rd-zone-light');
    el.innerHTML = '<span class="rd-zone-name"></span><span class="rd-zone-value"></span><span class="rd-zone-alert" hidden></span>';
    el.onclick = () => selectZone(z, true);
    labelsEl.appendChild(el);
    z.pill = el;
    return el;
  });
  const lakeTags = LAKES.map(l => {
    const el = document.createElement('div');
    el.className = 'rd-lake';
    labelsEl.appendChild(el);
    l.el = el;
    return el;
  });
  const metroTag = document.createElement('div');
  metroTag.className = 'rd-metro';
  metroTag.textContent = 'ÁREA METROPOLITANA DE MONTERREY';
  labelsEl.appendChild(metroTag);
  for (const st of stations) {
    if (st.type === 'reservoir') continue;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'rd-tag';
    el.innerHTML = '<span class="rd-tag-name"></span><span class="rd-tag-value"></span>';
    el.onclick = () => selectStation(st, true);
    el.hidden = true;
    labelsEl.appendChild(el);
    st.label = el;
    st.label.querySelector('.rd-tag-name').textContent = st.name;
  }

  const stationValue = st => {
    const r = st.reading || {};
    const parts = [];
    if (state.flowLabels && r.flow != null) parts.push(fmt(r.flow) + ' LPS');
    if (state.levels && r.level != null) parts.push(st.type === 'reservoir' ? fmt(r.level, 2) + ' msnm' : fmt(r.level, 2) + ' m');
    if (st.type === 'skid' && r.pumps) parts.push(r.pumps.filter(Boolean).length + '/' + r.pumps.length + ' equipos');
    if (!parts.length && r.status !== 'operando') parts.push(STATUS_TEXT[r.status] || 'Sin datos');
    return parts.join(' · ');
  };
  const refreshLabels = () => {
    for (const z of zones) {
      const v = zoneMain(z);
      z.pill.querySelector('.rd-zone-name').textContent = z.name.toUpperCase();
      let val = z.data ? (v.value != null ? fmt(v.value) + ' LPS' : 'N/D') : z.ok === false ? 'Sin conexión' : 'Consultando…';
      if (z.id === 'mtyv' && z.data) {
        const avg = mtyvAverage(z);
        if (avg != null) val += ' · ' + fmt(avg) + '% nivel';
      }
      z.pill.querySelector('.rd-zone-value').textContent = val;
      const al = zoneAlerts(z).length, b = z.pill.querySelector('.rd-zone-alert');
      b.hidden = !al && z.ok !== false;
      b.textContent = z.ok === false ? '!' : al;
      b.title = z.ok === false ? 'Sin respuesta de datos' : al + ' sin comunicación';
    }
    for (const st of stations) {
      if (!st.label) continue;
      const r = st.reading || {};
      st.label.dataset.status = r.status || 'sin_datos';
      const v = stationValue(st);
      const ve = st.label.querySelector('.rd-tag-value');
      ve.textContent = v;
      ve.hidden = !v;
    }
    for (const l of LAKES) {
      const r = l.node.reading || {};
      const val = r.pct != null ? fmt(r.pct, 1) + ' %' : r.level != null ? fmt(r.level, 2) + ' msnm' : '';
      l.el.innerHTML = '';
      const a = document.createElement('strong');
      a.textContent = l.name;
      l.el.appendChild(a);
      if (val) {
        const b = document.createElement('span');
        b.textContent = val;
        l.el.appendChild(b);
      }
    }
  };
  const mtyvAverage = z => {
    const fr = z.nodes.filter(n => n.type === 'tank').map(n => n.reading && n.reading.frac).filter(v => v != null && isFinite(v));
    return fr.length ? fr.reduce((a, b) => a + b, 0) / fr.length * 100 : null;
  };
  const zoneAlerts = z => z.nodes.filter(n => n.reading && n.reading.status === 'sin_comunicacion' && n.type !== 'skid');

  let labelFrame = 0;
  const placeLabels = () => {
    const placed = [];
    const overlaps = r => placed.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
    const blockers = [];
    for (const id of ['presentationPanel', 'summaryPanel', 'alertBar', 'mvPanoramaHeading', 'controlsDock']) {
      const e = $(id);
      if (!e || e.hidden || !e.offsetParent && id !== 'controlsDock') continue;
      const b = e.getBoundingClientRect();
      if (b.width && b.height) blockers.push({ x0: b.left, x1: b.right, y0: b.top, y1: b.bottom });
    }
    const blocked = r => blockers.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
    const pillsShown = [];
    for (const z of zones) {
      const top = Math.max(terrainH(z.center[0], z.center[1]), 0) + 10 + z.radius * .08;
      const p = project([z.center[0], top, z.center[1] - z.radius * .15]);
      const near = Math.hypot(eye[0] - z.center[0], eye[2] - z.center[1]) < z.radius * 1.1 && cam.dist < z.radius * 1.4;
      const show = p && p[0] > -80 && p[0] < vw + 80 && p[1] > -40 && p[1] < vh + 40;
      z.pill.hidden = !show;
      if (!show) continue;
      z.pill.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-100%)`;
      z.pill.classList.toggle('rd-zone-near', near);
      z.pill.classList.toggle('rd-zone-active', state.zoneSel === z);
      const w = z.pill.offsetWidth || 180, h = z.pill.offsetHeight || 40;
      const r = { x0: p[0] - w / 2, x1: p[0] + w / 2, y0: p[1] - h, y1: p[1] };
      placed.push(r);
      pillsShown.push(r);
    }
    for (const l of LAKES) {
      const p = project([l.c[0], 1.5, l.c[1]]);
      const show = p && cam.dist < 330 && p[0] > 0 && p[0] < vw && p[1] > 0 && p[1] < vh;
      l.el.hidden = !show;
      if (show) l.el.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-50%)`;
    }
    {
      const p = project([-10, 22, -6]);
      const show = !!p && cam.dist > 120;
      metroTag.hidden = !show;
      if (show) metroTag.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-50%)`;
    }
    const cand = [];
    const limit = cam.dist > 260 ? 0 : clamp(cam.dist * 1.3, 90, 210);
    for (const st of stations) {
      if (!st.label) continue;
      const d = Math.hypot(eye[0] - st.x, eye[1] - st.y, eye[2] - st.z);
      const sel = state.selected === st;
      if (!sel && (!state.labels || d > limit)) {
        st.label.hidden = true;
        continue;
      }
      const hgt = st.type === 'pump' ? 5 : st.type === 'tank' ? (st.mtyv ? 6.6 : 6) : st.type === 'facility' ? 4.8 : st.type === 'skid' ? 3 : 2.6;
      const p = project([st.x, st.y + hgt, st.z]);
      if (!p || p[0] < -60 || p[0] > vw + 60 || p[1] < -30 || p[1] > vh + 30) {
        st.label.hidden = true;
        continue;
      }
      cand.push({ st, p, d, sel, pr: sel ? -1 : st.type === 'well' ? d * 1.6 : st.type === 'skid' ? d * 1.3 : d });
    }
    cand.sort((a, b) => a.pr - b.pr);
    let shown = 0;
    for (const c of cand) {
      const el = c.st.label;
      const w = c.st._w || 120, h = c.st._h || 34;
      const r = { x0: c.p[0] - w / 2 - 3, x1: c.p[0] + w / 2 + 3, y0: c.p[1] - h - 3, y1: c.p[1] + 1 };
      if (!c.sel && (overlaps(r) || blocked(r) || shown > 60)) {
        el.hidden = true;
        continue;
      }
      el.hidden = false;
      el.classList.toggle('rd-tag-sel', c.sel);
      el.classList.toggle('rd-tag-far', c.d > limit * .62 && !c.sel);
      el.style.transform = `translate3d(${c.p[0].toFixed(1)}px,${c.p[1].toFixed(1)}px,0) translate(-50%,-100%)`;
      if (!c.st._w || labelFrame % 30 === 0) {
        c.st._w = el.offsetWidth;
        c.st._h = el.offsetHeight;
      }
      placed.push(r);
      shown++;
    }
    labelFrame++;
  };

  const panel = $('presentationPanel');
  const setText = (id, t) => {
    const e = $(id);
    if (e) e.textContent = t;
  };
  const showPanel = on => {
    panel.hidden = !(on && state.showInfo);
  };
  const statusLine = r => STATUS_TEXT[r.status] || 'Sin datos';
  const fillRows = rows => {
    const box = $('secondaryReadings');
    box.innerHTML = '';
    for (const [k, v, cls] of rows) {
      const row = document.createElement('div');
      row.className = 'rd-row' + (cls ? ' ' + cls : '');
      const a = document.createElement('span');
      a.textContent = k;
      const b = document.createElement('strong');
      b.textContent = v;
      row.append(a, b);
      box.appendChild(row);
    }
    box.hidden = !rows.length;
  };
  const fillPumps = (pumps, names) => {
    const sec = $('pumpSection'), list = $('pumpList');
    list.innerHTML = '';
    if (!pumps || !pumps.length) {
      sec.hidden = true;
      return;
    }
    pumps.forEach((on, i) => {
      const p = document.createElement('div');
      p.className = 'rd-pump ' + (on ? 'on' : 'off');
      const a = document.createElement('i');
      const b = document.createElement('span');
      b.textContent = (names && names[i]) || 'Equipo ' + (i + 1);
      const c = document.createElement('small');
      c.textContent = on ? 'Operando' : 'Detenido';
      p.append(a, b, c);
      list.appendChild(p);
    });
    sec.hidden = false;
  };
  const renderZonePanel = z => {
    const v = zoneMain(z), n = z.nodes.filter(s => s.type !== 'skid' && s.type !== 'reservoir');
    const ok = n.filter(s => s.reading && s.reading.status === 'operando').length, sc = n.filter(s => s.reading && s.reading.status === 'sin_comunicacion').length, sd = n.length - ok - sc;
    setText('presentationStep', 'SISTEMA ' + (z.index + 1) + ' DE ' + zones.length);
    setText('presentationName', z.name);
    $('presentationName').style.setProperty('--zc', z.color);
    setText('primaryLabel', v.label);
    setText('primaryValue', v.value != null ? fmt(v.value) + ' LPS' : 'N/D');
    setText('stateLabel', 'Estado');
    setText('stateValue', !z.data ? (z.ok === false ? 'Sin conexión' : 'Consultando…') : sc ? sc + ' sin comunicación' : 'Operando');
    const rows = [];
    if (z.id === 'mtyv') {
      const avg = mtyvAverage(z);
      rows.push(['Nivel promedio de tanques', avg != null ? fmt(avg) + ' %' : 'N/D']);
      const fl = z.data && z.data.flujos || {};
      for (const [k, t] of [['santarosa_llegada', 'Llegada Santa Rosa'], ['castilla3_amp', 'Nueva Castilla AMP'], ['derivaciones', 'Derivaciones']]) if (fl[k]) rows.push([t, fmt(fl[k].lps) + ' LPS']);
      let on = 0, tot = 0;
      for (const k in z.data && z.data.bombas || {}) for (const b of z.data.bombas[k]) {
        tot++;
        if (b) on++;
      }
      if (tot) rows.push(['Equipos de bombeo', on + ' de ' + tot + ' operando']);
    } else {
      const key = z.nodes.filter(s => s.type !== 'well' && !z.main.codes.includes(s.code) && s.reading && (s.reading.flow != null || s.reading.level != null)).slice(0, 6);
      for (const s of key) rows.push([s.name, stationValue(s) || statusLine(s.reading)]);
      const wells = z.nodes.filter(s => s.type === 'well');
      if (wells.length) {
        const on = wells.filter(s => s.reading && s.reading.flow > 0).length;
        const sum = wells.reduce((a, s) => a + (s.reading && s.reading.flow > 0 ? +s.reading.flow : 0), 0);
        rows.push(['Pozos operando', on + ' de ' + wells.length]);
        rows.push(['Extracción de pozos', fmt(sum) + ' LPS']);
      }
    }
    rows.push(['Instalaciones', n.length + ' · ' + ok + ' operando' + (sc ? ' · ' + sc + ' sin com.' : '') + (sd ? ' · ' + sd + ' sin datos' : '')]);
    fillRows(rows);
    fillPumps(null);
    $('flowSection').hidden = true;
    $('presentationOpen').onclick = () => window.location.assign(z.route);
    $('presentationOpen').textContent = 'Abrir ' + z.short.toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase()) + ' 3D';
    setText('lastReading', z.fetchedAt ? 'Actualizado: ' + new Date(z.fetchedAt).toLocaleTimeString('es-MX') : '');
    $('presentationProgress').style.width = state.auto === 'presentation' ? '0%' : '100%';
  };
  const renderStationPanel = st => {
    const r = st.reading || {}, z = st.sys;
    setText('presentationStep', (TYPE_TEXT[st.type] || 'Instalación').toUpperCase() + ' · ' + z.short);
    setText('presentationName', st.name);
    $('presentationName').style.setProperty('--zc', z.color);
    if (r.flow != null || st.type === 'well' || st.type === 'pump' || st.type === 'meter') {
      setText('primaryLabel', 'Flujo');
      setText('primaryValue', r.flow != null ? fmt(r.flow) + ' LPS' : 'N/D');
    } else {
      setText('primaryLabel', st.type === 'reservoir' ? 'Elevación' : 'Nivel actual');
      setText('primaryValue', r.level != null ? fmt(r.level, 2) + (st.type === 'reservoir' ? ' msnm' : ' m') : 'N/D');
    }
    setText('stateValue', statusLine(r) + (r.observation ? ' · En observación' : ''));
    const rows = [];
    if (r.flow != null && r.level != null) rows.push([st.type === 'reservoir' ? 'Elevación' : 'Nivel', fmt(r.level, 2) + (st.type === 'reservoir' ? ' msnm' : ' m')]);
    if (r.frac != null && st.type === 'tank') rows.push(['Llenado', fmt(r.frac * 100) + ' %']);
    if (r.trend != null) rows.push(['Tendencia', (r.trend > 0 ? '▲ +' : r.trend < 0 ? '▼ ' : '') + fmt(r.trend, 2) + ' m']);
    for (const e of r.extra || []) rows.push([e.label, (e.value == null ? 'N/D' : fmt(e.value, Math.abs(e.value) < 100 && e.value % 1 ? 2 : 0)) + (e.unit ? ' ' + e.unit : '')]);
    if (st.code && !st.mtyv) rows.push(['Instrumento', st.code]);
    fillRows(rows);
    fillPumps(r.pumps, r.pumpNames);
    $('flowSection').hidden = true;
    $('presentationOpen').onclick = () => window.location.assign(z.route);
    $('presentationOpen').textContent = 'Abrir sistema 3D';
    setText('lastReading', r.updated ? 'Última lectura: ' + r.updated : '');
    $('presentationProgress').style.width = '100%';
  };
  const selectZone = (z, fly) => {
    state.selected = null;
    state.zoneSel = z;
    renderZonePanel(z);
    showPanel(true);
    if (fly) {
      if (state.auto === 'presentation') {
        presGo(z.index);
        return;
      }
      stopAuto();
      occ.at = -1e9;
      requestAnimationFrame(() => {
        occlusion(performance.now());
        const y = Math.round(cam.yaw / (Math.PI * 2)) * Math.PI * 2;
        setGoal(zoneView(z, y, .62));
      });
    }
    syncSummary();
  };
  const selectStation = (st, fly) => {
    if (state.auto === 'presentation' || state.auto === 'spin' || state.auto === 'around') stopAuto();
    state.selected = st;
    state.zoneSel = st.sys;
    renderStationPanel(st);
    showPanel(true);
    if (fly) setGoal({ t: [st.x, st.y + 1, st.z], yaw: cam.yaw, pitch: Math.max(.45, Math.min(.8, cam.pitch)), dist: clamp(cam.dist, 32, 60) });
    syncSummary();
  };
  const clearSelection = () => {
    state.selected = null;
    state.zoneSel = null;
    showPanel(false);
    syncSummary();
  };

  const presGo = i => {
    state.presIndex = (i + zones.length) % zones.length;
    state.presAt = performance.now();
    const z = zones[state.presIndex];
    state.presBase = Math.round(cam.yaw / (Math.PI * 2)) * Math.PI * 2 + (z.id === 'cuchillo' || z.id === 'linares' ? .25 : z.id === 'ba' || z.id === 'mtyv' ? -.25 : 0);
    state.zoneSel = z;
    state.selected = null;
    renderZonePanel(z);
    showPanel(true);
    syncSummary();
  };
  const startPresentation = () => {
    stopAuto(true);
    state.auto = 'presentation';
    state.presPaused = false;
    presGo(0);
    syncButtons();
  };
  const startSpin = () => {
    stopAuto(true);
    state.auto = 'spin';
    state.tourAt = performance.now();
    let best = 0, bd = 1e9;
    zones.forEach((z, i) => {
      const d = Math.hypot(z.center[0] - cam.t[0], z.center[1] - cam.t[2]);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    state.tourIndex = cam.dist > 200 ? 0 : best;
    goal.yaw = cam.yaw;
    syncButtons();
  };
  const startAround = () => {
    stopAuto(true);
    state.auto = 'around';
    goal.yaw = cam.yaw;
    syncButtons();
  };
  const stopAuto = keep => {
    const was = state.auto;
    state.auto = '';
    state.autoZoom = 1;
    if (was === 'presentation' && !keep) showPanel(!!state.selected || !!state.zoneSel);
    syncButtons();
  };

  const syncButtons = () => {
    const set = (id, on) => {
      const e = $(id);
      if (e) e.classList.toggle('active', !!on);
    };
    set('spin', state.auto === 'spin');
    set('around', state.auto === 'around');
    set('presentationToggle', state.auto === 'presentation');
    set('free', state.free > 0);
    set('water', state.water);
    set('flowLabelsToggle', state.flowLabels);
    set('levelsToggle', state.levels);
    set('labelsToggle', state.labels);
    set('alertsToggle', state.alerts);
    set('dateToggle', state.date);
    set('modeToggle', state.night);
    setBtnText('spinSpeed', state.spinFast ? 'Giro: Rápida' : 'Giro: Normal');
    setBtnText('free', state.free === 1 ? 'Manos libres: Mover' : state.free === 2 ? 'Manos libres: Girar' : 'Manos libres');
    setBtnText('presentationToggle', state.auto === 'presentation' ? 'Salir de presentación' : 'Presentación');
    setBtnText('hideInfo', state.showInfo ? 'Ocultar información' : 'Mostrar información');
    setBtnText('flowSpeed', 'Velocidad visual ×' + state.speed);
    setBtnText('alertsToggle', state.alerts ? 'Alertas: activadas' : 'Alertas: desactivadas');
    setBtnText('dateToggle', state.date ? 'Fecha y hora: activadas' : 'Fecha y hora: desactivadas');
    const mt = $('modeToggle');
    if (mt) mt.innerHTML = state.night ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/></svg><span>Modo noche</span>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg><span>Modo día</span>';
    $('presentationPause').textContent = state.presPaused ? 'Continuar' : 'Pausar';
    $('presentationMore').hidden = state.auto !== 'presentation';
    $('presentationOptions').hidden = state.auto !== 'presentation';
    document.body.classList.toggle('rd-night', state.night);
    document.body.classList.toggle('rd-no-date', !state.date);
    $('alertBar').hidden = !state.alerts;
    canvas.style.cursor = state.free === 1 ? 'grab' : state.free === 2 ? 'move' : '';
  };
  const setBtnText = (id, text) => {
    const b = $(id);
    if (!b) return;
    const svg = b.querySelector('svg');
    b.textContent = '';
    if (svg) b.appendChild(svg);
    const s = document.createElement('span');
    s.textContent = text;
    b.appendChild(s);
  };

  const summary = $('summaryList');
  const summaryRows = zones.map(z => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'rd-sum-row';
    row.style.setProperty('--zc', z.color);
    row.innerHTML = '<i></i><span class="rd-sum-name"></span><strong class="rd-sum-value"></strong><small class="rd-sum-state"></small>';
    row.querySelector('.rd-sum-name').textContent = z.name;
    row.onclick = () => selectZone(z, true);
    summary.appendChild(row);
    return row;
  });
  const syncSummary = () => {
    let total = 0, any = false;
    zones.forEach((z, i) => {
      const row = summaryRows[i], v = zoneMain(z);
      row.classList.toggle('active', state.zoneSel === z);
      let val = z.data ? (v.value != null ? fmt(v.value) + ' LPS' : 'N/D') : z.ok === false ? 'Sin conexión' : '…';
      if (z.id === 'mtyv' && z.data) {
        const avg = mtyvAverage(z);
        if (avg != null) val = fmt(avg) + ' % · ' + val;
      }
      row.querySelector('.rd-sum-value').textContent = val;
      const al = zoneAlerts(z).length;
      const n = z.nodes.filter(s => s.type !== 'skid' && s.type !== 'reservoir').length;
      row.querySelector('.rd-sum-state').textContent = !z.data ? (z.ok === false ? 'Sin respuesta del servidor' : 'Consultando…') : al ? al + ' de ' + n + ' sin comunicación' : n + ' instalaciones en línea';
      row.classList.toggle('alert', !!al || z.ok === false);
      if (z.id !== 'mtyv' && v.value != null) {
        total += v.value;
        any = true;
      }
    });
    setText('summaryTotal', any ? fmt(total) + ' LPS' : 'N/D');
  };

  const alertList = $('alertsList');
  const syncAlerts = () => {
    const items = [];
    let stationsDown = 0;
    for (const z of zones) {
      stationsDown += zoneAlerts(z).length;
      if (z.ok === false) items.push({ z, text: z.name + ': sin respuesta de datos' });
      for (const s of zoneAlerts(z)) items.push({ z, s, text: s.name + ' · ' + z.short });
    }
    const cnt = $('alertCount');
    cnt.textContent = items.length;
    cnt.hidden = !items.length;
    const sysDown = items.length - stationsDown;
    $('alertSummary').textContent = !items.length ? 'Sin alertas activas' : items.length === 1 ? items[0].text : [stationsDown ? stationsDown + (stationsDown === 1 ? ' instalación' : ' instalaciones') + ' sin comunicación' : '', sysDown ? sysDown + (sysDown === 1 ? ' sistema' : ' sistemas') + ' sin datos' : ''].filter(Boolean).join(' · ');
    $('alertBar').classList.toggle('rd-has-alerts', !!items.length);
    alertList.innerHTML = '';
    for (const it of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rd-alert-item';
      b.style.setProperty('--zc', it.z.color);
      b.textContent = it.text;
      b.onclick = () => {
        alertList.hidden = true;
        if (it.s) selectStation(it.s, true); else selectZone(it.z, true);
      };
      alertList.appendChild(b);
    }
    $('alertsAll').disabled = !items.length;
  };
  $('alertsAll').onclick = () => {
    alertList.hidden = !alertList.hidden;
  };

  const fetchZone = async z => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(z.url + '?t=' + Date.now(), { cache: 'no-store', signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (!d || d.ok === false) throw new Error('sin datos');
      z.data = d;
      z.ok = true;
      z.fetchedAt = Date.now();
    } catch (e) {
      z.ok = false;
      if (z.fetchedAt && Date.now() - z.fetchedAt < 300000) z.ok = true;
      if (!z.ok) z.data = null;
    } finally {
      clearTimeout(timer);
    }
  };
  let loading = false;
  const refresh = async () => {
    if (loading) return;
    loading = true;
    await Promise.all(zones.map(fetchZone));
    loading = false;
    rebuildDynamic();
    refreshLabels();
    syncSummary();
    syncAlerts();
    if (state.selected) renderStationPanel(state.selected); else if (state.zoneSel) renderZonePanel(state.zoneSel);
    const total = stations.filter(s => s.type !== 'skid' && s.type !== 'reservoir').length;
    setText('headingSub', zones.length + ' SISTEMAS · ' + total + ' INSTALACIONES');
  };

  const pointers = new Map();
  let drag = null, pinch = null;
  const groundHit = (sx, sy) => {
    if (!VP) return null;
    const ndc = [sx / vw * 2 - 1, 1 - sy / vh * 2];
    const f = norm(sub(cam.t, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    const th = Math.tan(FOV / 2);
    const dir = norm(add(f, add(scale(r, ndc[0] * th * vw / vh), scale(u, ndc[1] * th))));
    if (dir[1] > -.02) return null;
    const t = (1 - eye[1]) / dir[1];
    return [eye[0] + dir[0] * t, 1, eye[2] + dir[2] * t];
  };
  const userInput = () => {
    inputAt = performance.now();
    if (state.auto === 'spin' || state.auto === 'around') stopAuto();
    if (state.auto === 'presentation' && !state.presPaused) {
      state.presPaused = true;
      syncButtons();
    }
  };
  const clampGoal = () => {
    goal.t[0] = clamp(goal.t[0], -260, 260);
    goal.t[2] = clamp(goal.t[2], -190, 170);
    goal.dist = clamp(goal.dist, 16, vh > vw ? 1200 : 700);
    goal.pitch = clamp(goal.pitch, .16, 1.52);
  };
  const pan = (dx, dy) => {
    const k = goal.dist * 1.15 / vh;
    const c = Math.cos(goal.yaw), s = Math.sin(goal.yaw), sp = 1 / Math.max(.35, Math.sin(goal.pitch));
    goal.t[0] -= (dx * c + dy * s * sp) * k;
    goal.t[2] -= (-dx * s + dy * c * sp) * k;
  };
  const rotate = (dx, dy) => {
    goal.yaw -= dx * .006;
    goal.pitch += dy * .005;
  };
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, ang: Math.atan2(b.y - a.y, b.x - a.x) };
      drag = null;
    } else drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, btn: e.button, shift: e.shiftKey, moved: 0 };
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x);
      userInput();
      goal.dist *= pinch.d / Math.max(d, 1);
      pan(cx - pinch.cx, cy - pinch.cy);
      goal.yaw += ang - pinch.ang;
      pinch = { d, cx, cy, ang };
      clampGoal();
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved < 4) return;
    userInput();
    const panMode = state.free === 1 ? !(drag.btn === 2 || drag.shift) : drag.btn === 2 || drag.btn === 1 || drag.shift;
    if (panMode) pan(dx, dy); else rotate(dx, dy);
    clampGoal();
  });
  const endPointer = e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag && drag.moved < 6 && e.type === 'pointerup') pick(e.clientX, e.clientY);
    drag = null;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    userInput();
    const f = Math.exp(clamp(e.deltaY, -300, 300) * .0012);
    const hit = groundHit(e.clientX, e.clientY);
    if (hit && f < 1) {
      goal.t[0] += (hit[0] - goal.t[0]) * (1 - f) * .9;
      goal.t[2] += (hit[2] - goal.t[2]) * (1 - f) * .9;
    }
    goal.dist *= f;
    clampGoal();
  }, { passive: false });
  const pick = (x, y) => {
    let best = null, bd = 28;
    for (const st of stations) {
      const p = project([st.x, st.y + 1.5, st.z]);
      if (!p) continue;
      const d = Math.hypot(p[0] - x, p[1] - y);
      if (d < bd) {
        bd = d;
        best = st;
      }
    }
    if (best && cam.dist < 300) {
      selectStation(best, false);
      return;
    }
    for (const z of zones) {
      if (!z.ring) continue;
      const h = groundHit(x, y);
      if (!h) break;
      let inside = false;
      const r = z.ring;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > h[2]) !== (r[j][1] > h[2]) && h[0] < (r[j][0] - r[i][0]) * (h[2] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
      if (inside) {
        selectZone(z, false);
        return;
      }
    }
    if (state.auto !== 'presentation') clearSelection();
  };

  const zoomBy = f => {
    if (state.auto) {
      state.autoZoom = clamp(state.autoZoom * f, .45, 1.6);
      return;
    }
    inputAt = performance.now() - 300;
    goal.dist *= f;
    clampGoal();
  };
  const on = (id, fn) => {
    const e = $(id);
    if (e) e.addEventListener('click', fn);
  };
  on('reset', () => {
    stopAuto();
    state.free = 0;
    clearSelection();
    occ.at = -1e9;
    occlusion(performance.now());
    setGoal(overviewView());
    syncButtons();
  });
  on('top', () => {
    stopAuto();
    const o = overviewView();
    setGoal({ t: o.t, yaw: 0, pitch: 1.5, dist: o.dist * .92 });
    syncButtons();
  });
  on('zoomIn', () => zoomBy(.8));
  on('zoomOut', () => zoomBy(1.25));
  on('full', () => {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { });
  });
  on('spin', () => state.auto === 'spin' ? stopAuto() : startSpin());
  on('spinSpeed', () => {
    state.spinFast = !state.spinFast;
    syncButtons();
  });
  on('around', () => state.auto === 'around' ? stopAuto() : startAround());
  on('free', () => {
    state.free = (state.free + 1) % 3;
    if (state.free === 1) stopAuto();
    syncButtons();
  });
  on('presentationToggle', () => state.auto === 'presentation' ? (stopAuto(), clearSelection()) : startPresentation());
  on('hideInfo', () => {
    state.showInfo = !state.showInfo;
    showPanel(!!state.selected || !!state.zoneSel);
    $('summaryPanel').hidden = !state.showInfo;
    syncButtons();
  });
  on('water', () => {
    state.water = !state.water;
    syncButtons();
  });
  on('flowSpeed', () => {
    state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1;
    syncButtons();
  });
  on('flowLabelsToggle', () => {
    state.flowLabels = !state.flowLabels;
    refreshLabels();
    syncButtons();
  });
  on('levelsToggle', () => {
    state.levels = !state.levels;
    refreshLabels();
    syncButtons();
  });
  on('labelsToggle', () => {
    state.labels = !state.labels;
    syncButtons();
  });
  on('alertsToggle', () => {
    state.alerts = !state.alerts;
    syncButtons();
  });
  on('dateToggle', () => {
    state.date = !state.date;
    syncButtons();
  });
  on('modeToggle', () => {
    state.night = !state.night;
    syncButtons();
  });
  on('presentationPrev', () => presGo(state.presIndex - 1));
  on('presentationNext', () => presGo(state.presIndex + 1));
  on('presentationPause', () => {
    state.presPaused = !state.presPaused;
    if (!state.presPaused) state.presAt = performance.now() - 2000;
    syncButtons();
  });
  on('presentationOptions', () => {
    const m = $('presentationMore');
    m.hidden = !m.hidden;
  });
  on('presentationClose', () => {
    if (state.auto === 'presentation') stopAuto();
    clearSelection();
  });
  on('summaryToggle', () => document.body.classList.toggle('rd-summary-closed'));
  const heading = $('mvPanoramaHeading'), dock = $('controlsPanel');
  const toggleControls = () => {
    dock.hidden = !dock.hidden;
    heading.setAttribute('aria-expanded', String(!dock.hidden));
    $('controlsToggle').setAttribute('aria-expanded', String(!dock.hidden));
    heading.classList.toggle('rd-open', !dock.hidden);
  };
  $('controlsToggle').addEventListener('click', e => {
    e.stopPropagation();
    toggleControls();
  });
  heading.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleControls();
    }
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (state.auto) stopAuto();
      clearSelection();
    }
  });
  const clock = () => {
    const d = new Date();
    setText('clockText', d.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('es-MX'));
  };
  clock();
  setInterval(clock, 1000);

  const buildStart = performance.now();
  try {
    buildAll();
  } catch (e) {
    $('sceneFallback').hidden = false;
    $('sceneFallback').textContent = 'No se pudo construir la escena 3D: ' + e.message;
    throw e;
  }
  if (vw < 640) document.body.classList.add('rd-summary-closed');
  occlusion(performance.now());
  setGoal(overviewView());
  goal.dist *= 1.35;
  goal.pitch = 1.1;
  snap();
  setGoal(overviewView());
  refreshLabels();
  syncSummary();
  syncAlerts();
  syncButtons();
  refresh();
  setInterval(refresh, 60000);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  let last = performance.now(), flowT = 0, waterT = 0;
  const frame = now => {
    const dt = Math.min(.1, Math.max(0, (now - last) / 1000));
    last = now;
    goalFromAuto(now, dt);
    stepCamera(dt, now);
    if (state.auto === 'presentation') {
      const p = state.presPaused ? null : clamp((now - state.presAt) / 15000, 0, 1);
      if (p != null) $('presentationProgress').style.width = (p * 100).toFixed(1) + '%';
    }
    if (state.water) {
      flowT += dt * .55 * state.speed;
      waterT += dt;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    const night = state.night ? 1 : 0;
    const sky = night ? [.06, .09, .15] : [.74, .84, .92];
    gl.clearColor(sky[0], sky[1], sky[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const far = Math.max(1400, cam.dist * 4);
    occlusion(now);
    for (let k = 0, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; k < n; k++) {
      occ.v += (9 * ((occ.l - occ.r) / vw - occ.s) - 6 * occ.v) * h;
      occ.s += occ.v * h;
    }
    const proj = perspective(FOV, vw / vh, Math.max(.5, cam.dist * .01), far);
    proj[8] = -occ.s;
    VP = matMul(proj, lookAt(eye, cam.t, [0, 1, 0]));
    gl.uniformMatrix4fv(U.uVP, false, new Float32Array(VP));
    gl.uniform3fv(U.uCamera, eye);
    gl.uniform3fv(U.uSun, norm(night ? [-.3, .8, .4] : [.45, .78, .42]));
    gl.uniform3fv(U.uSky, night ? [.3, .36, .5] : [.78, .86, .95]);
    gl.uniform3fv(U.uGround, night ? [.1, .11, .14] : [.42, .4, .34]);
    gl.uniform3fv(U.uFog, sky);
    gl.uniform2f(U.uFogR, cam.dist * .9 + 120, cam.dist * 2.6 + 520);
    gl.uniform1f(U.uTime, waterT);
    gl.uniform1f(U.uFlowT, flowT);
    gl.uniform1f(U.uNight, night);
    gl.uniform1f(U.uWater, state.water ? 1 : 0);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    draw(gStatic);
    draw(gStations);
    draw(gDyn);
    draw(gLights);
    draw(gBorder);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    draw(gWater);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    draw(gWall);
    draw(gGlass);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    placeLabels();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
  </script>
</body>

</html>
