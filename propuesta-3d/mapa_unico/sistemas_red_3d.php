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

.rd-tag {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  color: #111a20;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

.rd-tag-name {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: .1px;
  text-shadow: 0 0 2px #fff, 0 0 3px #fff, 0 0 6px rgba(255, 255, 255, .9);
}

.rd-tag-vals {
  display: flex;
  gap: 3px;
}

.rd-tag-vals i,
#legend i {
  font-style: normal;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  padding: 3px 7px;
  border-radius: 9px;
  color: #10181d;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .35);
}

.rd-tag-vals i[hidden] {
  display: none;
}

.rd-lv {
  background: #f4f6f7;
  border: 1px solid #9aa7ae;
}

.rd-fl {
  background: #f7e41c;
  border: 1px solid #8a7d00;
}

.rd-tag[data-status="sin_comunicacion"] .rd-tag-vals i {
  border-color: #d32f2f;
  box-shadow: 0 0 0 1px #d32f2f;
}

.rd-tag[data-status="sin_comunicacion"] .rd-tag-name {
  color: #b71c1c;
}

.rd-tag-small .rd-tag-name {
  font-size: 10px;
}

.rd-tag-small .rd-tag-vals i {
  font-size: 9.5px;
  padding: 2px 5px;
}

.rd-t-well .rd-tag-name,
.rd-t-skid .rd-tag-name {
  font-size: 10px;
}

.rd-tag-sel .rd-tag-name {
  padding: 1px 6px;
  border-radius: 4px;
  background: #1f2d36;
  color: #fff;
  text-shadow: none;
}

.rd-mount {
  color: #3a2a14;
  font-size: 12px;
  font-weight: 700;
  font-style: italic;
  letter-spacing: .4px;
  text-shadow: 0 0 3px rgba(255, 236, 200, .95), 0 0 7px rgba(255, 236, 200, .8);
  white-space: nowrap;
}

.rd-misc {
  color: #1d2830;
  font-size: 10px;
  font-weight: 700;
  text-shadow: 0 0 2px #fff, 0 0 5px rgba(255, 255, 255, .9);
  white-space: nowrap;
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

.rd-summary-closed .rd-sum-body {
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

.rd-sum-body {
  max-height: calc(100dvh - 150px);
  overflow-y: auto;
}

.rd-sum-tanks {
  padding: 6px 12px 8px;
  border-top: 1px solid #e2e9ee;
}

.rd-kv {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  padding: 3px 0;
  font-size: 11px;
  color: #4d5d67;
  font-weight: 600;
}

.rd-kv b {
  font-size: 13px;
  color: #152a35;
}

.rd-wells {
  border-top: 1px solid #e2e9ee;
}

.rd-wells summary {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  padding: 8px 12px;
  font-size: 11.5px;
  font-weight: 700;
  color: #26333b;
  cursor: pointer;
  list-style: none;
}

.rd-wells summary::-webkit-details-marker {
  display: none;
}

.rd-wells summary::before {
  content: "▸";
  margin-right: 4px;
  color: #7a8a94;
}

.rd-wells[open] summary::before {
  content: "▾";
}

.rd-wells summary span {
  flex: 1;
}

.rd-wells summary b {
  font-size: 13px;
  color: #152a35;
}

.rd-well-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 8px;
  padding: 0 10px 8px;
}

.rd-well {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  padding: 3px 6px;
  border: 0;
  border-radius: 4px;
  background: #f4f6f8;
  font: inherit;
  font-size: 11px;
  color: #42525c;
  cursor: pointer;
}

.rd-well b {
  min-width: 34px;
  padding: 0 5px;
  border-radius: 7px;
  background: #e5e9ec;
  color: #5a6a74;
  text-align: center;
}

.rd-well.on b {
  background: #f7e41c;
  color: #10181d;
}

.rd-well:hover {
  background: #e8eef3;
}

#legend {
  position: fixed;
  right: 12px;
  bottom: 12px;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border: 1px solid #d2dce2;
  border-radius: 8px;
  background: rgba(255, 255, 255, .92);
  box-shadow: 0 4px 14px rgba(0, 0, 0, .16);
  font-size: 11px;
  color: #3d4c55;
}

.rd-leg-title {
  font-weight: 700;
  color: #26333b;
}

.rd-leg-arrow {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
}

.rd-leg-arrow svg {
  width: 30px;
  height: 10px;
  fill: none;
  stroke: #10181d;
  stroke-width: 2;
}

.rd-night #legend {
  background: rgba(30, 38, 50, .9);
  border-color: #3b4a5a;
  color: #d9e2ea;
}

.rd-night .rd-leg-title {
  color: #eef3f7;
}

.rd-night .rd-leg-arrow svg {
  stroke: #e6edf3;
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

  .rd-tag-name {
    font-size: 10px;
  }

  .rd-tag-vals i {
    font-size: 9.5px;
    padding: 2px 5px;
  }

  #legend {
    display: none;
  }

  .rd-sum-body {
    max-height: 38dvh;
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

  <script>
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ACCENT = '#2b7bb9';
  const SYSTEMS = [
    { id: 'mina', name: 'Sistema Mina', short: 'MINA', route: '/CHINA3D', url: '/Telemetria/php/china_3d_datos.php', main: { label: 'Acueductos Mina I + II', codes: ['ACUEM001', 'ACUEM002'] } },
    { id: 'ba', name: 'Sistema Buenos Aires', short: 'BUENOS AIRES', route: '/BUENOSAIRES3D', url: '/Telemetria/php/buenosaires_3d_datos.php', main: { label: 'Cisterna Santa Catarina', codes: ['BATOTAL'] } },
    { id: 'santiago', name: 'Sistema Santiago I y II', short: 'SANTIAGO I Y II', route: '/SANTIAGO3D', url: '/Telemetria/php/santiago_3d_datos.php', main: { label: 'Acueductos Santiago I + II', codes: ['ACSI0001', 'ACSII002'] } },
    { id: 'linares', name: 'Sistema Linares', short: 'LINARES', route: '/LINARES3D', url: '/Telemetria/php/linares_3d_datos.php', main: { label: 'Salida PB1 Linares', codes: ['LINPB001'] } },
    { id: 'cuchillo', name: 'Sistema Cuchillo I y II', short: 'CUCHILLO I Y II', route: '/CUCHILLO3D', url: '/Telemetria/php/cuchillo_3d_datos.php', main: { label: 'Salida PB0 China I + II', codes: ['CHIPB000', 'CHIPB200'] } },
    { id: 'mtyv', name: 'Monterrey V', short: 'MONTERREY V', route: '/MTYV3D', url: '/Telemetria/php/monterreyv_3d_datos.php', tanks: true, main: { label: 'Salida Monterrey V', codes: [] } },
    { id: 'anillo', name: 'Anillo de Transferencia', short: 'ANILLO TV', route: '/ANILLOTV3D', url: '/Telemetria/php/anillo_tv_3d_datos.php', tanks: true, main: { label: 'Llenado promedio de tanques', codes: [] } }
  ];
  const W = (px, py) => [(px - 760) * .5 * (1 + (400 - py) * .0004), (py - 400) * .62];
  const BOUNDS = { x0: -400, x1: 400, z0: -262, z1: 262 };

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
  P('mina', .78, [[672, 130], [673, 170], [676, 210], [680, 260], [683, 300], [684, 330], [676, 360], [662, 381]], 'ACUEM002');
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
  P('santiago', .5, [[532, 565], [620, 565]], 'PEST0001');
  P('santiago', .5, [[572, 624], [600, 628], [620, 630]], 'TSFCO001');
  P('santiago', .5, [[503, 668], [550, 668], [600, 690], [620, 700]], 'TCDC0002');
  P('santiago', .5, [[480, 692], [550, 705], [600, 714], [620, 718]], 'TCDC0001');
  P('santiago', .5, [[620, 640], [648, 640]], 'EST30001');

  S('linares', 'Presa Cerro Prieto', 'reservoir', 1172, 690, 'PRESACP');
  S('linares', 'PB1 Linares', 'pump', 1160, 634, 'LINPB001');
  S('linares', 'PB2 Linares', 'pump', 1100, 628, 'LINPB002');
  S('linares', 'PB2A Linares', 'pump', 1037, 621, 'LINPB02A');
  S('linares', 'PB3 Linares', 'pump', 972, 616, 'LINPB003');
  S('linares', 'T. Garrapatas', 'tank', 905, 603, 'TGRP0001');
  S('linares', 'Rompedor de Cargas', 'facility', 872, 579, 'ROMPE001');
  S('linares', 'PB4 Linares', 'pump', 818, 539, 'LINPB004');
  P('linares', .8, [[1172, 686], [1166, 662], [1160, 646], [1100, 640], [1037, 633], [972, 628], [935, 618], [905, 612], [885, 596], [872, 580], [845, 560], [822, 547]], 'LINPB001');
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

  const AN = [['Escobedo', 717, 261, 'ESCOBEDO'], ['Apodaca', 776, 261, 'APODACA'], ['Cañada', 652, 269, 'CAÑADA'], ['San Nicolás', 652, 292, 'SAN NICOLÁS'], ['Topo Chico', 652, 314, 'TOPO CHICO'], ['San Martín I', 575, 264, 'SAN MARTÍN 1'], ['San Bernabé R', 507, 290, 'SAN BERNABÉ RECTANGULAR'], ['San Bernabé C', 557, 289, 'SAN BERNABÉ CIRCULAR', 'cyl'], ['Penal', 602, 326, 'PENAL'], ['Obispado', 579, 369, 'OBISPADO'], ['Loma Larga', 641, 384, 'LOMA LARGA'], ['Sur', 670, 412, 'SUR', 'cyl'], ['La Silla I', 772, 420, 'LA SILLA 1'], ['Altamira II', 726, 462, 'ALTAMIRA 2'], ['Altamira I', 711, 437, null], ['La Silla I Amp.', 810, 394, null], ['La Silla II', 797, 452, null], ['Juárez', 960, 376, 'JUÁREZ'], ['Arboledas II', 971, 405, 'ARBOLEDAS 2'], ['Arboledas I', 886, 406, null], ['Miguel Alemán', 896, 309, 'MIGUEL ALEMÁN'], ['San Roque I', 877, 374, 'SAN ROQUE OTE'], ['Valle II', 557, 434, 'VALLE 2', 'cyl'], ['Valle IV', 533, 460, 'VALLE 4'], ['San Pedro I', 490, 442, null], ['Estanzuela I', 673, 532, null, 'cyl']];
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
  P('anillo', .6, [[652, 319], [650, 330], [608, 330]]);
  P('anillo', .6, [[636, 386], [602, 386], [602, 333]]);
  P('anillo', .5, [[602, 370], [585, 370]]);
  P('anillo', .6, [[668, 409], [660, 395], [647, 388]]);
  P('anillo', .5, [[678, 271], [658, 270]]);
  P('anillo', .5, [[680, 292], [658, 292]]);
  P('anillo', .5, [[683, 312], [658, 314]]);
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
  const MOUNTS = [
    { name: 'Sierra Madre Oriental', H: 44, fall: 34, f: .15, center: [150, 560], base: .36, amp: .66, label: [340, 575], valley: BAP, poly: [[20, 205], [150, 237], [200, 245], [250, 264], [300, 272], [350, 285], [380, 300], [390, 334], [388, 355], [398, 378], [420, 410], [430, 426], [432, 475], [455, 505], [480, 525], [498, 548], [470, 575], [430, 596], [390, 625], [360, 650], [320, 676], [290, 705], [268, 770], [20, 800]] },
    { name: 'Sierra El Fraile', H: 17, fall: 10, f: .55, dir: [1, .12], base: .72, amp: .3, label: [545, 150], poly: [[410, 141], [450, 136], [500, 133], [545, 127], [575, 122], [600, 123], [630, 135], [658, 151], [667, 167], [650, 178], [612, 182], [578, 180], [545, 172], [505, 166], [460, 160], [420, 155]] },
    { name: 'Sierra de Las Mitras', H: 25, fall: 13, f: .5, dir: [.48, .88], base: .72, amp: .3, label: [473, 306], poly: [[432, 262], [455, 257], [478, 267], [497, 289], [512, 317], [515, 340], [505, 356], [481, 352], [458, 335], [441, 305], [430, 280]] },
    { name: 'Cerro Topo Chico', H: 19, fall: 10, f: .55, dir: [.62, .78], base: .72, amp: .3, label: [612, 268], poly: [[575, 238], [598, 228], [618, 238], [634, 258], [646, 285], [644, 306], [630, 310], [606, 290], [586, 262]] },
    { name: 'Cerro de La Silla', H: 27, fall: 10, f: .55, dir: [.36, .93], base: .72, amp: .3, label: [788, 478], poly: [[744, 455], [763, 434], [788, 456], [810, 493], [826, 522], [814, 532], [790, 518], [768, 494], [750, 474]] },
    { name: '', H: 23, fall: 9, f: .55, dir: [.36, .93], base: .72, amp: .3, poly: [[818, 584], [836, 568], [852, 588], [859, 619], [849, 646], [832, 641], [821, 612]] }
  ];
  const LAKES = [
    { name: 'Presa La Boca', code: 'PRESALB', label: [745, 566], poly: [[729, 537], [745, 531], [759, 544], [768, 567], [763, 592], [749, 603], [733, 597], [724, 576], [722, 554]] },
    { name: 'Presa El Cuchillo', code: 'PRESACU', label: [1320, 595], poly: [[1262, 527], [1290, 534], [1325, 539], [1366, 547], [1408, 548], [1440, 575], [1452, 620], [1430, 672], [1395, 676], [1362, 660], [1340, 642], [1324, 619], [1300, 603], [1270, 597], [1240, 593], [1221, 585], [1238, 572], [1258, 566], [1268, 549]] },
    { name: 'Presa Cerro Prieto', code: 'PRESACP', label: [1112, 712], poly: [[1020, 714], [1044, 696], [1080, 689], [1115, 692], [1150, 681], [1183, 685], [1206, 701], [1202, 724], [1172, 744], [1040, 746]] },
    { name: '', poly: [[912, 619], [928, 615], [941, 623], [935, 634], [916, 635]] }
  ];
  const TAGS = [['Red a Zuazua', 893, 194], ['Red a Ciénega de Flores', 920, 215], ['Red a Pesquería', 955, 229], ['A MTY V', 1040, 395], ['Ac. Santiago I', 606, 470], ['Ac. Santiago II', 652, 510], ['Acueducto Mina I', 708, 128], ['Acueducto Mina II', 640, 150]];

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
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const fmt = (v, d = 0) => v == null || !isFinite(v) ? 'N/D' : Number(v).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });

  const zones = SYSTEMS.map((s, i) => ({ ...s, color: ACCENT, nodes: [], paths: [], index: i, data: null, ok: null, fetchedAt: 0 }));
  const Z = Object.fromEntries(zones.map(z => [z.id, z]));
  const stations = ST.map(s => {
    const w = W(s.px, s.py);
    const st = { ...s, sys: Z[s.sys], x: w[0], z: w[1], y: 0, rot: 0, label: null, reading: null };
    st.sys.nodes.push(st);
    return st;
  });
  const byCode = {};
  for (const st of stations) if (st.code && !byCode[st.code]) byCode[st.code] = st;
  const pipes = PIPES.map(p => {
    const q = { ...p, sys: Z[p.sys], pts: p.pts.map(a => W(a[0], a[1])) };
    q.sys.paths.push(q);
    return q;
  });
  const prepPoly = o => {
    o.P = o.poly.map(p => W(p[0], p[1]));
    const xs = o.P.map(p => p[0]), zs = o.P.map(p => p[1]);
    o.bb = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    if (o.center) o.c = W(o.center[0], o.center[1]);
    if (o.valley) o.V = o.valley.map(p => W(p[0], p[1]));
  };
  MOUNTS.forEach(prepPoly);
  LAKES.forEach(prepPoly);
  const sdPoly = (x, z, o, lim) => {
    const b = o.bb;
    if (x < b[0] - lim || x > b[1] + lim || z < b[2] - lim || z > b[3] + lim) return -lim;
    const Pp = o.P;
    let d = 1e9, inside = false;
    for (let i = 0, j = Pp.length - 1; i < Pp.length; j = i++) {
      const a = Pp[j], c = Pp[i];
      d = Math.min(d, segDist(x, z, a, c));
      if ((c[1] > z) !== (a[1] > z) && x < (a[0] - c[0]) * (z - c[1]) / (a[1] - c[1]) + c[0]) inside = !inside;
    }
    return inside ? d : -d;
  };
  const FLAT_R = { pump: 10, facility: 11, tank: 6, mtank: 7, meter: 4, well: 3, skid: 5, reservoir: 6 };
  const flats = stations.map(s => [s.x, s.z, (FLAT_R[s.type] || 5) * (s.big ? 1.4 : 1)]);
  const groundBase = (x, z) => .55 + 1.5 * (fbm(x * .017 + 9, z * .017 + 3) - .45) + .35 * (fbm(x * .09, z * .09) - .5);
  const outer = (x, z) => {
    const ex = Math.max(0, Math.abs(x) - 360) / 260, ez = Math.max(0, Math.max(-z - 235, z - 250)) / 220;
    const e = Math.min(1, Math.max(ex, ez));
    return e * e * 40 * (.45 + .8 * fbm(x * .012, z * .012));
  };
  const terrainParts = (x, z) => {
    let m = 0;
    for (const M of MOUNTS) {
      const d = sdPoly(x, z, M, 4);
      if (d <= -4) continue;
      const prof = Math.pow(smooth(-4, M.fall, d), .85);
      const warp = fbm(x * .017 + M.H, z * .017) * (M.c ? 6 : 3.4) + (M.c ? 1.6 * vnoise(x * .06, z * .06) : 0);
      const s = (M.c ? Math.hypot(x - M.c[0], z - M.c[1]) : x * M.dir[0] + z * M.dir[1]) * M.f + warp;
      const sn = Math.sin(s), r = 1.2 - Math.sqrt(sn * sn + .06) * 1.15;
      const r2 = 1 - Math.abs(2 * vnoise(x * .11 + 3, z * .11 + M.H) - 1);
      let h = M.H * prof * (M.base + M.amp * r * Math.abs(r) + .16 * r2) * (.78 + .44 * fbm(x * .013 + 5, z * .013 + M.H));
      if (M.V) h *= .1 + .9 * smooth(4, 19, lineDist(x, z, M.V));
      m = Math.max(m, h);
    }
    if (m > 0) for (const f of flats) {
      const dd = Math.hypot(x - f[0], z - f[1]);
      if (dd < f[2] + 9) m *= 1 - smooth(f[2] + 9, f[2] + 1, dd);
    }
    let h = groundBase(x, z) + outer(x, z) + m;
    let lake = 0;
    for (const l of LAKES) {
      const d = sdPoly(x, z, l, 7);
      if (d <= -7) continue;
      const k = smooth(-7, 2.5, d);
      lake = Math.max(lake, k);
      h = lerp(h, -2.6 - .8 * smooth(2, 14, d), k);
    }
    return { h, m, lake };
  };
  const terrainH = (x, z) => terrainParts(x, z).h;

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
      const Q = (x, y, z) => [cx + x * c - z * s, y, cz + x * s + z * c];
      const hx = sx / 2, hz = sz / 2, y1 = y0 + sy;
      const p = [Q(-hx, y0, -hz), Q(hx, y0, -hz), Q(hx, y0, hz), Q(-hx, y0, hz), Q(-hx, y1, -hz), Q(hx, y1, -hz), Q(hx, y1, hz), Q(-hx, y1, hz)];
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
    disc(cx, y, cz, r, seg, col, k) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        this.v([cx, y, cz], [0, 1, 0], col, k, 0);
        this.v([cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r], [0, 1, 0], col, k, 1);
        this.v([cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r], [0, 1, 0], col, k, 1);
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
    gable(x, y, z, lx, lz, rh, r, col, endCol) {
      const c = Math.cos(r), s = Math.sin(r);
      const Q = (a, b, h) => [x + a * c - b * s, y + h, z + a * s + b * c];
      const hx = lx / 2, hz = lz / 2;
      this.quad(Q(-hx, -hz, 0), Q(-hx, 0, rh), Q(hx, 0, rh), Q(hx, -hz, 0), col.map(v => v * .9));
      this.quad(Q(hx, hz, 0), Q(hx, 0, rh), Q(-hx, 0, rh), Q(-hx, hz, 0), col);
      this.tri(Q(-hx, -hz, 0), Q(-hx, hz, 0), Q(-hx, 0, rh), endCol);
      this.tri(Q(hx, hz, 0), Q(hx, -hz, 0), Q(hx, 0, rh), endCol);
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
  const lift = (pts, dy) => {
    const out = pts.map(p => [p[0], Math.max(terrainH(p[0], p[1]), -.35) + dy, p[1]]);
    for (let i = 1; i < out.length - 1; i++) out[i][1] = Math.max(out[i][1], (out[i - 1][1] + out[i + 1][1]) / 2 - .05);
    return out;
  };

  for (const st of stations) st.y = Math.max(terrainH(st.x, st.z), .1);
  for (const st of stations) {
    if (st.type === 'well' || st.type === 'meter' || st.type === 'reservoir') {
      let best = null, bd = 1e9;
      for (const p of pipes) for (let i = 1; i < p.pts.length; i++) {
        const d = segDist(st.x, st.z, p.pts[i - 1], p.pts[i]);
        if (d < bd) {
          bd = d;
          best = [p.pts[i - 1], p.pts[i]];
        }
      }
      if (best) st.rot = Math.atan2(best[1][1] - best[0][1], best[1][0] - best[0][0]);
    }
  }
  for (const p of pipes) {
    const sp = p.lat ? p.pts : roundPath(p.pts, p.r > .7 ? 6 : 3.5);
    p.lifted = lift(resample(sp, p.lat ? 1.2 : 2.2), p.r + .35);
  }
  const occupied = stations.map(st => [st.x, st.z, (FLAT_R[st.type] || 5) * (st.big ? 1.4 : 1) + 1]);
  const pipeLines = pipes.map(p => p.pts);

  const CONC = [.66, .66, .63], WALL = [.9, .9, .89], ROOFB = [.2, .28, .4], ROOFG = [.54, .57, .6], STEEL = [.6, .64, .68], DARK = [.16, .18, .21], RED = [.8, .1, .08], BLUEB = [.16, .34, .66];
  const nearestLifted = (x, z) => {
    let best = null, bd = 1e9, bp = null, bi = 0;
    for (const p of pipes) {
      const L = p.lifted;
      for (let i = 0; i < L.length; i++) {
        const d = Math.hypot(L[i][0] - x, L[i][2] - z);
        if (d < bd) {
          bd = d;
          best = L[i];
          bp = p;
          bi = i;
        }
      }
    }
    return { pt: best, pipe: bp, i: bi, d: bd };
  };
  const pipeDir = (L, i) => {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)];
    return Math.atan2(b[2] - a[2], b[0] - a[0]);
  };

  const buildStatic = () => {
    const m = new Mesh(), pools = new Mesh();
    const N = 2.6, nx = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / N), nz = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / N);
    const H = new Float32Array((nx + 1) * (nz + 1)), MM = new Float32Array((nx + 1) * (nz + 1)), LK = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const q = terrainParts(BOUNDS.x0 + i * N, BOUNDS.z0 + j * N), k = j * (nx + 1) + i;
      H[k] = q.h;
      MM[k] = q.m;
      LK[k] = q.lake;
    }
    const at = (A, i, j) => A[clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)];
    const nAt = (i, j) => norm([at(H, i - 1, j) - at(H, i + 1, j), 2 * N, at(H, i, j - 1) - at(H, i, j + 1)]);
    const colAt = (i, j, n) => {
      const x = BOUNDS.x0 + i * N, z = BOUNDS.z0 + j * N, h = at(H, i, j), mm = at(MM, i, j), lk = at(LK, i, j);
      const g = fbm(x * .05, z * .05), g2 = vnoise(x * .27, z * .27);
      let c = [lerp(.35, .48, g) + g2 * .04, lerp(.5, .61, g) + g2 * .03, lerp(.15, .21, g)];
      c = mix3(c, [.55, .56, .3], smooth(.56, .8, fbm(x * .012 + 40, z * .012)) * .35);
      const mt = smooth(.6, 4.5, mm);
      const sand = [lerp(.84, .93, g2), lerp(.68, .78, g2), lerp(.46, .55, g2)];
      const rock = mix3(sand, [.74, .58, .4], smooth(.85, .45, n[1]) * .45);
      c = mix3(c, rock, mt);
      const shore = smooth(.05, .5, lk) * (1 - smooth(-.1, 1.1, h));
      c = mix3(c, [.72, .66, .49], shore);
      if (h < -.5) c = [.3, .34, .27];
      return c;
    };
    const Pt = [], NR = [], C = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const n = nAt(i, j);
      Pt.push([BOUNDS.x0 + i * N, at(H, i, j), BOUNDS.z0 + j * N]);
      NR.push(n);
      C.push(colAt(i, j, n));
    }
    const id = (i, j) => j * (nx + 1) + i;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
      for (const k of [a, d, c, a, c, b]) m.v(Pt[k], NR[k], C[k], 8);
    }
    {
      const N2 = 9, X0 = -1100, X1 = 1100, Z0 = -800, Z1 = 760;
      const gx = Math.ceil((X1 - X0) / N2), gz = Math.ceil((Z1 - Z0) / N2);
      const hh = (x, z) => terrainH(x, z) - .25;
      const vtx = (x, z) => {
        const h = hh(x, z), n = norm([hh(x - N2, z) - hh(x + N2, z), 2 * N2, hh(x, z - N2) - hh(x, z + N2)]);
        const g = fbm(x * .05, z * .05), g2 = vnoise(x * .27, z * .27);
        return [[x, h, z], n, mix3([lerp(.35, .48, g) + g2 * .04, lerp(.5, .61, g) + g2 * .03, lerp(.15, .21, g)], [.55, .56, .3], smooth(.56, .8, fbm(x * .012 + 40, z * .012)) * .35)];
      };
      for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) {
        const x = X0 + i * N2, z = Z0 + j * N2;
        if (x >= BOUNDS.x0 + N2 && x + N2 <= BOUNDS.x1 - N2 && z >= BOUNDS.z0 + N2 && z + N2 <= BOUNDS.z1 - N2) continue;
        const a = vtx(x, z), b = vtx(x + N2, z), c = vtx(x + N2, z + N2), d = vtx(x, z + N2);
        for (const v of [a, d, c, a, c, b]) m.v(v[0], v[1], v[2], 8);
      }
    }
    for (const p of pipes) {
      if (p.lat) continue;
      const L = p.lifted;
      let acc = 0, accF = 4;
      for (let i = 1; i < L.length; i++) {
        const seg = Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2]);
        acc += seg;
        accF += seg;
        if (accF > 11 && i < L.length - 1) {
          accF = 0;
          const d = norm(sub(L[i + 1], L[i - 1]));
          m.tube([sub(L[i], scale(d, .2)), add(L[i], scale(d, .2))], p.r * 1.2, 10, STEEL, 3);
        }
        if (acc > 9 && p.r >= .5 && i < L.length - 1) {
          acc = 0;
          const g = terrainH(L[i][0], L[i][2]), top = L[i][1] - p.r;
          if (top - g > .05) m.box(L[i][0], g - .1, L[i][2], p.r * 2.2, top - g + .1, .7, pipeDir(L, i) + Math.PI / 2, CONC);
        }
      }
    }
    for (const v of VALVES) {
      const w = W(v[0], v[1]), q = nearestLifted(w[0], w[1]);
      if (!q.pt || q.d > 8) continue;
      const a = pipeDir(q.pipe.lifted, q.i), r = q.pipe.r;
      const d = [Math.cos(a), 0, Math.sin(a)];
      m.tube([sub(q.pt, scale(d, .55)), add(q.pt, scale(d, .55))], r * 1.35, 10, RED, 0);
      m.cyl(q.pt[0], q.pt[1] + r, q.pt[2], .14, .9, 6, [.3, .3, .32]);
      m.cyl(q.pt[0], q.pt[1] + r + .9, q.pt[2], .75, .16, 12, RED);
    }
    const lampAt = (x, z) => {
      const y = terrainH(x, z);
      m.cyl(x, y, z, .12, 5.2, 6, [.32, .34, .36]);
      m.box(x, y + 5.1, z, .7, .28, .7, 0, [.85, .85, .8], null, 9);
      pools.disc(x, y + .12, z, 7, 18, [1, .8, .5], 10);
    };
    for (const st of stations) {
      if (st.type !== 'pump' && st.type !== 'facility') continue;
      const w = st.big ? 11 : 9, d = st.big ? 8 : 6.5;
      lampAt(st.x - w, st.z + d);
      lampAt(st.x + w, st.z + d);
    }
    for (let gx = BOUNDS.x0 + 2; gx < BOUNDS.x1 - 2; gx += 3.3) for (let gz = BOUNDS.z0 + 2; gz < BOUNDS.z1 - 2; gz += 3.3) {
      const x = gx + (hash(gx, gz) - .5) * 2.8, z = gz + (hash(gz, gx) - .5) * 2.8;
      const cl = smooth(.56, .74, fbm(x * .021 + 90, z * .021 + 12));
      const dens = cl * .5 + .025;
      if (hash(x * 1.7, z * 2.3) > dens) continue;
      const q = terrainParts(x, z);
      if (q.lake > .02 || q.h < .25 || q.m > 9 || (q.m > 1.2 && hash(z, x) > .3)) continue;
      let ok = true;
      for (const o of occupied) if (Math.abs(x - o[0]) < o[2] + 2.5 && Math.abs(z - o[1]) < o[2] + 2.5) {
        ok = false;
        break;
      }
      if (!ok) continue;
      for (const l of pipeLines) if (lineDist(x, z, l) < 2.8) {
        ok = false;
        break;
      }
      if (!ok) continue;
      const h = q.h, s = .8 + hash(x, z * 3) * .75, kind = hash(z, x * 7);
      const g = [.14 + hash(x * 5, z) * .08, .3 + hash(x, z * 5) * .12, .1 + hash(x * 2, z) * .05];
      m.cyl(x, h - .1, z, .15 * s, 1.1 * s, 4, [.38, .27, .17], null, 0, false);
      if (kind > .55) {
        m.cone(x, h + .7 * s, z, 1.3 * s, 2.7 * s, 6, g);
        m.cone(x, h + 1.8 * s, z, .95 * s, 2.1 * s, 6, g.map(v => v * 1.08));
      } else m.cyl(x, h + .8 * s, z, 1.35 * s, 1.8 * s, 7, g.map(v => v * 1.12), g.map(v => v * 1.25), 0, true, .6 * s);
    }
    return { m, pools };
  };

  const TANK = st => st.type === 'mtank' ? (st.shape === 'rect' ? { rect: true, w: 8.4, d: 5.8, H: 4.8 } : { R: 3.3, H: 6.2 }) : st.small ? { R: 1.7, H: 3.6 } : { R: 2.9, H: 5.4 };
  const buildStations = () => {
    const m = new Mesh(), glass = new Mesh();
    for (const st of stations) {
      const x = st.x, z = st.z, y = st.y;
      const nm = st.name.toLowerCase();
      if (st.type === 'pump') {
        m.box(x, y - .55, z, 15, .75, 11.5, 0, CONC);
        m.box(x, y, z - 1, 11, 4.2, 6.4, 0, WALL, null, 7);
        m.gable(x, y + 4.2, z - 1, 11.8, 7.2, 1.9, 0, ROOFB, WALL);
        m.box(x - 3.4, y, z + 2.22, 1.7, 2.8, .12, 0, [.3, .36, .42]);
        m.box(x, y + 1.35, z + 3.6, 10, .3, .3, 0, STEEL);
        m.box(x, y + 3.2, z + 2.22, 11.04, .35, .1, 0, BLUEB);
      } else if (st.type === 'tank' || st.type === 'mtank') {
        const T = TANK(st);
        if (T.rect) {
          m.box(x, y - .5, z, T.w + 1.8, .75, T.d + 1.8, 0, CONC);
          glass.box(x, y + .25, z, T.w, T.H, T.d, 0, [.75, .88, .97], null, 4);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box(x + sx * T.w / 2, y + .25, z + sz * T.d / 2, .22, T.H + .1, .22, 0, STEEL);
          m.box(x, y + T.H + .25, z - T.d / 2, T.w + .2, .2, .2, 0, STEEL);
          m.box(x, y + T.H + .25, z + T.d / 2, T.w + .2, .2, .2, 0, STEEL);
          m.box(x - T.w / 2, y + T.H + .25, z, .2, .2, T.d + .2, 0, STEEL);
          m.box(x + T.w / 2, y + T.H + .25, z, .2, .2, T.d + .2, 0, STEEL);
          m.box(x, y + .25, z, T.w + .1, .35, T.d + .1, 0, [.6, .62, .64]);
        } else {
          m.cyl(x, y - .5, z, T.R + 1, .75, 24, CONC);
          m.cyl(x, y + .25, z, T.R + .14, .3, 24, [.6, .62, .65]);
          glass.cyl(x, y + .25, z, T.R, T.H, 28, [.75, .88, .97], [.8, .9, .98], 4, true);
          m.cyl(x, y + T.H + .2, z, T.R + .12, .22, 24, STEEL, null, 0, false);
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2;
            m.box(x + Math.cos(a) * T.R, y + .25, z + Math.sin(a) * T.R, .16, T.H, .16, -a, STEEL);
          }
          m.box(x, y + .25, z + T.R + .25, .55, T.H + .6, .08, 0, [.42, .45, .48]);
        }
      } else if (st.type === 'facility') {
        if (nm.includes('túnel')) {
          m.box(x, y - .4, z, 7, 4.4, 4.4, 0, [.62, .6, .56], [.5, .52, .46]);
          m.box(x, y - .2, z + 2.21, 3.2, 3, .12, 0, DARK);
          m.box(x, y + 2.9, z + 2.26, 3.8, .45, .12, 0, BLUEB);
        } else if (nm.includes('cisterna')) {
          m.box(x, y - .5, z, 16, .7, 12, 0, CONC);
          m.cyl(x - 2.5, y, z, 4.8, 2.6, 28, [.78, .79, .8], [.6, .62, .64]);
          m.cyl(x - 2.5, y + 2.6, z, 4.8, .9, 28, [.68, .7, .72], null, 0, true, 2);
          m.box(x + 4.8, y, z + 1.5, 5, 3.4, 4.2, 0, WALL, null, 7);
          m.gable(x + 4.8, y + 3.4, z + 1.5, 5.6, 4.8, 1.2, 0, ROOFB, WALL);
        } else if (nm.includes('rompedor')) {
          m.box(x, y - .5, z, 12, .7, 12, 0, CONC);
          m.cyl(x, y, z, 4.4, 2.6, 26, [.74, .75, .76], [.6, .62, .64]);
          m.box(x + 4.5, y, z + 3.6, 3, 2.6, 2.4, 0, WALL, ROOFG);
        } else if (nm.includes('manantial')) {
          m.box(x, y - .5, z, 18, .7, 7, 0, CONC);
          m.box(x, y, z, 15, 3.2, 4.4, 0, WALL, ROOFG, 7);
          m.box(x, y + 1.3, z + 2.22, 15.04, .5, .08, 0, [.7, .16, .14]);
          m.box(x, y + 2.2, z + 2.22, 15.04, .4, .08, 0, BLUEB);
        } else if (nm.includes('p.p. la boca')) {
          m.box(x, y - .5, z, 21, .75, 14, 0, CONC);
          m.box(x, y, z - 1, 17, 6, 10, 0, WALL, ROOFG, 7);
          m.box(x, y + 6, z - 1, 17.4, .4, 10.4, 0, [.62, .64, .66]);
          m.box(x, y + .4, z + 4.02, 17.04, .9, .1, 0, BLUEB);
          for (let i = 0; i < 6; i++) m.box(x - 7 + i * 2.8, y, z + 5.1, .5, 1.4, .5, 0, STEEL);
        } else if (nm.includes('san roque')) {
          m.box(x, y - .5, z, 24, .7, 15, 0, CONC);
          m.box(x - 6, y, z - 3, 9, 4, 6, 0, WALL, null, 7);
          m.gable(x - 6, y + 4, z - 3, 9.6, 6.6, 1.6, 0, ROOFB, WALL);
          for (const bx of [2.5, 8.5]) {
            m.box(x + bx, y - .1, z + 1, 5.4, 1.4, 9, 0, [.72, .73, .72]);
            m.box(x + bx, y + 1.25, z + 1, 4.6, .06, 8.2, 0, [.1, .45, .6], null, 1);
          }
          m.cyl(x - 6, y, z + 5, 2.2, 3.8, 18, [.82, .83, .84], [.62, .64, .66]);
        } else if (st.big) {
          m.box(x, y - .55, z, 22, .75, 16, 0, CONC);
          m.box(x + 2, y, z - 1, 14, 5.4, 9, 0, WALL, null, 7);
          m.gable(x + 2, y + 5.4, z - 1, 14.8, 9.8, 2.4, 0, ROOFB, WALL);
          m.cyl(x - 8, y, z + 1, 3.2, 5.2, 22, [.84, .85, .86], [.66, .68, .7]);
          m.box(x + 2, y + 4.1, z + 3.52, 14.04, .4, .1, 0, BLUEB);
        } else if (nm.includes('pozos metropolitanos')) {
          m.box(x, y - .5, z, 18, .7, 11, 0, CONC);
          m.box(x - 3.5, y, z, 8, 3.6, 6, 0, WALL, ROOFG, 7);
          m.box(x + 4.5, y, z + .5, 6, 2.8, 5, 0, [.84, .87, .92], [.24, .4, .7], 7);
        } else {
          m.box(x, y - .5, z, 11, .7, 8.5, 0, CONC);
          m.box(x, y, z - .6, 7.5, 3.6, 5, 0, WALL, null, 7);
          m.gable(x, y + 3.6, z - .6, 8.1, 5.6, 1.4, 0, ROOFB, WALL);
        }
      } else if (st.type === 'meter') {
        m.box(x, y - .4, z, 3.6, .6, 3.2, st.rot, CONC);
        m.box(x, y, z, 2.2, 2, 1.5, st.rot, [.88, .89, .9], [.55, .6, .66]);
        m.box(x, y + 1.6, z, 2.24, .3, 1.54, st.rot, [.18, .42, .78]);
      } else if (st.type === 'well') {
        m.box(x, y - .3, z, 2.4, .5, 2.4, 0, CONC);
        m.cyl(x, y, z, .42, 1.1, 8, [.24, .44, .7], [.32, .52, .8]);
        m.cyl(x, y, z + .9, .11, 3.7, 5, [.34, .36, .38]);
      } else if (st.type === 'reservoir') {
        m.cyl(x, -1.6, z, 1.9, Math.max(st.y, 0) + 6.6, 14, [.78, .78, .76], [.5, .52, .55]);
        m.box(x, Math.max(st.y, 0) + 4.6, z, 2.6, 1.6, 2.6, 0, WALL, ROOFG);
      } else if (st.type === 'skid') {
        const w = st.count * 1.5 + 2;
        m.box(x, y - .4, z, w, .6, 3.8, 0, CONC);
        m.box(x, y + 2.3, z, w, .18, 3.4, 0, [.6, .63, .66]);
        for (const sx of [-1, 1]) m.box(x + sx * (w / 2 - .2), y, z - 1.5, .16, 2.3, .16, 0, STEEL);
      }
    }
    return { m, glass };
  };

  const pipeOn = p => {
    const z = p.sys;
    if (!z.data) return z.ok !== false;
    if (p.src && byCode[p.src]) {
      const r = byCode[p.src].reading;
      if (r && r.flow != null) return r.flow > 0;
    }
    return zoneFlowOn(z);
  };
  const statusRGB = s => s === 1 ? [.14, .86, .3] : s === 0 ? [.92, .18, .14] : [.62, .65, .68];
  const buildDynamic = () => {
    const m = new Mesh(), lights = new Mesh();
    for (const p of pipes) {
      const on = pipeOn(p);
      m.tube(p.lifted, p.r, p.lat ? 6 : p.r > .7 ? 12 : 9, on ? [.1, .4, .8] : [.56, .6, .64], on ? 2 : 3);
    }
    const lamp = (x, y, z, s, size = .3) => {
      const col = statusRGB(s);
      lights.box(x, y, z, size, size, size, 0, col, col, 5);
    };
    for (const st of stations) {
      const rd = st.reading || {}, x = st.x, z = st.z, y = st.y;
      const sc = rd.status === 'operando' ? 1 : rd.status === 'sin_comunicacion' ? 0 : -1;
      if (st.type === 'tank' || st.type === 'mtank') {
        const T = TANK(st);
        const f = rd.frac == null ? 0 : clamp(rd.frac, .03, .98);
        if (f > 0) {
          if (T.rect) m.box(x, y + .3, z, T.w - .25, (T.H - .15) * f, T.d - .25, 0, [.1, .4, .8], null, 6);
          else m.cyl(x, y + .3, z, T.R - .14, (T.H - .15) * f, 24, [.1, .4, .8], null, 6);
        }
        lamp(x, y + T.H + .7, z, sc, .45);
      } else if (st.type === 'pump') {
        const pumps = rd.pumps && rd.pumps.length ? rd.pumps : [null, null, null, null];
        const n = pumps.length, w = Math.min(2.2, 9.5 / n);
        pumps.forEach((on, i) => {
          const px = x + (i - (n - 1) / 2) * w;
          m.box(px, y, z + 3.6, .9, .35, 1.3, 0, [.3, .32, .35]);
          if (on === true) m.cyl(px, y + .3, z + 3.6, .48, 1.3, 10, [.035, .75, .15], [.06, .85, .22], 11);
          else m.cyl(px, y + .3, z + 3.6, .48, 1.3, 10, on === false ? [.5, .52, .55] : [.62, .64, .67], null, 0);
        });
        lamp(x, y + 6.4, z - 1, sc, .5);
      } else if (st.type === 'skid') {
        const pumps = rd.pumps && rd.pumps.length ? rd.pumps : Array(st.count).fill(null);
        pumps.forEach((on, i) => {
          const px = x + (i - (pumps.length - 1) / 2) * 1.5;
          if (on === true) m.cyl(px, y, z + .3, .45, 1.2, 9, [.035, .75, .15], [.06, .85, .22], 11);
          else m.cyl(px, y, z + .3, .45, 1.2, 9, on === false ? [.5, .52, .55] : [.62, .64, .67]);
        });
      } else if (st.type === 'well') {
        const s = rd.flow != null ? (rd.flow > 0 ? 1 : 0) : rd.status === 'sin_comunicacion' ? 0 : -1;
        const col = statusRGB(s), yy = y + 3.6;
        lights.cyl(x, yy, z + .9, .3, 1.1, 10, col, col, 5, false, 1.6);
        lights.cyl(x, yy + 1.1, z + .9, 1.6, 1.1, 10, col, col, 5, true, .3);
      } else if (st.type === 'meter') {
        lamp(x, y + 2.2, z, sc, .32);
      } else if (st.type === 'facility') {
        lamp(x, y + (st.big ? 8.4 : 6), z, sc, .5);
      }
    }
    return { m, lights };
  };

  const VS = `attribute vec3 aPos;attribute vec3 aNrm;attribute vec3 aCol;attribute vec2 aAux;uniform mat4 uVP;varying vec3 vPos;varying vec3 vNrm;varying vec3 vCol;varying vec2 vAux;void main(){vPos=aPos;vNrm=aNrm;vCol=aCol;vAux=aAux;gl_Position=uVP*vec4(aPos,1.0);}`;
  const FS = `precision highp float;varying vec3 vPos;varying vec3 vNrm;varying vec3 vCol;varying vec2 vAux;uniform vec3 uCamera;uniform vec3 uFog;uniform float uTime;uniform float uFlowT;uniform float uEve;uniform vec2 uFogR;uniform float uWater;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
float wn(vec2 p){return 0.54*n2(p)+0.29*n2(p*2.04+vec2(11.1,-7.2))+0.17*n2(p*4.15+vec2(-3.2,8.4));}
vec3 sky(vec3 d){d=normalize(vec3(d.x,max(d.y,0.03),d.z));vec3 s=mix(vec3(0.78,0.86,0.93),vec3(0.24,0.48,0.82),pow(clamp(d.y,0.0,1.0),0.55));return s*mix(vec3(1.0),vec3(0.45,0.52,0.66),uEve);}
void main(){float k=floor(vAux.x+0.5);vec3 N=normalize(vNrm);if(!gl_FrontFacing)N=-N;
vec3 L=normalize(vec3(-0.42,0.95,0.56));vec3 L2=normalize(vec3(0.7,0.8,-0.4));float d=max(dot(N,L),0.0);float d2=max(dot(N,L2),0.0);
vec3 V=normalize(uCamera-vPos);vec3 H=normalize(L+V);float spec=pow(max(dot(N,H),0.0),29.0);float fres=pow(1.0-max(dot(N,V),0.0),2.0);
vec3 base=vCol;float a=1.0;float win=0.0;
if(k>7.5&&k<8.5){float g=n2(vPos.xz*0.9)*0.6+n2(vPos.xz*3.1)*0.4;base*=0.86+0.28*g;}
vec3 c=base*(0.36+0.55*d*(1.0-0.4*uEve)+0.22*d2)+vec3(0.65,0.86,1.0)*spec*0.05;
if(k>0.5&&k<1.5){vec2 uv=vPos.xz*0.35;float t=uTime*uWater;float w1=wn(uv*0.55+vec2(t*0.05,-t*0.04));float w2=wn(uv*1.7+vec2(-t*0.12,t*0.09));vec3 Nw=normalize(vec3((w1-0.5)*0.35+(w2-0.5)*0.2,1.0,(w2-0.5)*0.35));float fr=pow(1.0-max(dot(Nw,V),0.0),3.0);c=mix(vec3(0.02,0.2,0.36),vec3(0.06,0.38,0.58),0.35+0.5*w2);c=mix(c,sky(reflect(-V,Nw))*0.85,clamp(0.12+fr*0.7,0.0,0.8));c+=vec3(1.0,0.96,0.86)*pow(max(dot(Nw,normalize(L+V)),0.0),220.0)*2.0*(1.0-0.75*uEve);a=0.93;}
if(k>1.5&&k<2.5){float travel=vAux.y*0.6-uFlowT*2.6;float cir=atan(N.z,N.y+0.001);float broad=wn(vec2(travel*0.45,cir*0.72+sin(travel*0.28)));float eddy=wn(vec2(travel*1.32+broad*1.4,cir*1.53-uTime*0.2*uWater));float micro=wn(vec2(travel*3.9+eddy*2.0,cir*2.6+broad));float pig=clamp(0.16+0.7*eddy+0.24*micro,0.0,1.0);c=mix(vec3(0.008,0.105,0.35),vec3(0.014,0.36,0.76),pig);c+=vec3(0.24,0.72,0.97)*pow(smoothstep(0.56,0.93,micro+eddy*0.13),2.2)*0.3;c+=vec3(0.23,0.61,0.93)*pow(smoothstep(0.59,0.83,broad),3.0)*0.18;c*=0.78+0.32*d;c+=vec3(0.57,0.83,1.0)*(pow(max(dot(N,H),0.0),33.0)*0.3+fres*0.2);}
if(k>2.5&&k<3.5){c=vCol*(0.38+0.55*d+0.2*d2)+vec3(1.0)*pow(max(dot(N,H),0.0),40.0)*0.28;}
if(k>3.5&&k<4.5){c=vec3(0.12,0.45,0.56)*(0.53+0.18*d)+vec3(0.55,0.88,0.98)*(fres*0.92+spec*0.45)+vec3(0.012,0.054,0.066);c=mix(c,sky(reflect(-V,N))*0.92,clamp(0.04+fres*0.3,0.0,0.26));c+=vec3(1.0,0.97,0.9)*pow(max(dot(N,H),0.0),220.0);a=0.26+fres*0.42;}
if(k>5.5&&k<6.5){float t=uTime*uWater;float wave=wn(vPos.xz*1.5+vec2(t*0.41,-t*0.29));float caust=wn(vec2(vPos.y*2.9-t*0.85,vPos.x+vPos.z*0.64));c=mix(vec3(0.005,0.095,0.34),vec3(0.018,0.35,0.74),clamp(0.1+0.72*wave+0.3*caust,0.0,1.0));c+=vec3(0.3,0.68,0.92)*pow(max(0.0,caust-0.51)*2.0,2.0)*0.22+vec3(0.12,0.29,0.48)*fres*0.24;c+=vec3(0.23,0.6,0.87)*(0.12+wave*0.23);}
if(k>6.5&&k<7.5){float fy=fract(vPos.y*0.55);float fx=fract((vPos.x+vPos.z)*0.45);win=step(0.4,fy)*step(fy,0.78)*step(0.3,fx)*step(fx,0.7)*step(0.5,abs(N.x)+abs(N.z));c=mix(c,vec3(0.16,0.22,0.3)*(0.6+0.4*d)+vec3(0.5,0.7,0.85)*fres*0.3,win*0.85);}
if(k>10.5&&k<11.5){float pulse=0.88+0.12*sin(uTime*1.7*uWater+vPos.x*0.55+vPos.z*0.35);c=vCol*(0.8+0.45*d)*(0.9+0.2*pulse)+vec3(0.08,0.23,0.1)*pulse;}
c*=mix(vec3(1.0),vec3(0.66,0.72,0.83),uEve);
if(k>4.5&&k<5.5){c=vCol*(0.95+0.25*d)*(1.0+0.35*uEve);}
if(k>6.5&&k<7.5){c+=win*uEve*step(0.4,h21(floor(vPos.xz*0.45)+floor(vPos.y*0.55)))*vec3(1.0,0.8,0.5)*0.95;}
if(k>8.5&&k<9.5){c=mix(vec3(0.78,0.78,0.72)*(0.7+0.3*d),vec3(1.0,0.88,0.62)*1.35,uEve);}
if(k>9.5&&k<10.5){c=vec3(1.0,0.8,0.5);a=uEve*0.42*(1.0-vAux.y)*(1.0-vAux.y);}
float f=smoothstep(uFogR.x,uFogR.y,distance(vPos,uCamera));c=mix(c,uFog,f*0.9);gl_FragColor=vec4(c,a);}`;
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
  for (const n of ['uVP', 'uCamera', 'uFog', 'uTime', 'uFlowT', 'uEve', 'uFogR', 'uWater']) U[n] = gl.getUniformLocation(prog, n);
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

  const buildWater = () => {
    const m = new Mesh();
    for (const l of LAKES) {
      const b = l.bb, step = 3;
      for (let x = b[0] - 8; x < b[1] + 8; x += step) for (let z = b[2] - 8; z < b[3] + 8; z += step) {
        const mn = Math.min(terrainH(x, z), terrainH(x + step, z), terrainH(x, z + step), terrainH(x + step, z + step));
        if (mn > -.3) continue;
        m.quad([x, -.35, z], [x, -.35, z + step], [x + step, -.35, z + step], [x + step, -.35, z], [.2, .45, .62], 1);
      }
    }
    return m;
  };

  const computeZoneShapes = () => {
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
      z.ring = ring;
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
  };

  const state = { night: false, water: true, speed: 1, flowLabels: true, levels: true, labels: true, alerts: true, date: true, showInfo: true, auto: '', free: 0, spinFast: false, selected: null, zoneSel: null, presIndex: 0, presPaused: false, presAt: 0, tourIndex: 0, tourAt: 0, autoZoom: 1 };

  const tankAverage = z => {
    const fr = z.nodes.filter(n => n.type === 'mtank').map(n => n.reading && n.reading.frac).filter(v => v != null && isFinite(v));
    return fr.length ? fr.reduce((a, b) => a + b, 0) / fr.length * 100 : null;
  };
  const zoneFlowOn = z => {
    if (!z.data || z.id === 'anillo') return true;
    const v = zoneMain(z);
    return v.value == null ? true : v.value > 0;
  };
  const zoneMain = z => {
    const unit = z.id === 'anillo' ? '%' : 'LPS';
    if (!z.data) return { value: null, label: z.main.label, unit };
    if (z.id === 'anillo') return { value: tankAverage(z), label: z.main.label, unit };
    if (z.id === 'mtyv') {
      const f = z.data.flujos && z.data.flujos.monterreyv_salida;
      return { value: f && f.lps != null ? +f.lps : null, label: z.main.label, unit };
    }
    let sum = 0, any = false;
    for (const c of z.main.codes) {
      const it = z.data.items && z.data.items[c];
      if (it && it.flow != null && isFinite(it.flow)) {
        sum += +it.flow;
        any = true;
      }
    }
    return { value: any ? sum : null, label: z.main.label, unit };
  };
  const zoneValueText = z => {
    const v = zoneMain(z);
    return v.value == null ? 'N/D' : v.unit === '%' ? fmt(v.value) + ' %' : fmt(v.value) + ' LPS';
  };
  const readStation = st => {
    const z = st.sys, d = z.data;
    if (!d || !st.code) return { status: 'sin_datos', flow: null, level: null };
    if (st.type === 'skid') {
      const b = d.bombas && d.bombas[st.code];
      return { status: b ? 'operando' : 'sin_datos', pumps: b || null, flow: null, level: null };
    }
    if (st.type === 'mtank') {
      const t = d.tanques && d.tanques[st.code];
      if (!t) return { status: 'sin_datos', flow: null, level: null };
      const cap = t.capacidad_cm ? t.capacidad_cm / 100 : 8;
      return { status: t.estado === 'actual' ? 'operando' : t.estado || 'sin_datos', level: t.nivel_m, trend: t.tendencia_m, frac: t.nivel_m != null ? t.nivel_m / cap : null, updated: t.hora, observation: !!t.en_observacion, flow: null, cap };
    }
    const it = d.items ? d.items[st.code] : null;
    if (!it) return { status: 'sin_datos', flow: null, level: null };
    const max = it.maximum && it.maximum > 0 ? it.maximum : st.type === 'tank' ? 6 : null;
    const pct = (it.extra || []).find(e => e.unit === '%');
    return { status: it.status || 'sin_datos', flow: it.flow, level: it.level, frac: it.level != null && max ? it.level / max : null, updated: it.updated, pumps: it.pumps ? it.pumps.map(p => !!p.on) : null, pumpNames: it.pumps ? it.pumps.map(p => p.name) : null, extra: it.extra || [], observation: !!it.observation, pct: pct ? pct.value : null };
  };
  const STATUS_TEXT = { operando: 'Operando', sin_comunicacion: 'Sin comunicación', sin_datos: 'Sin datos' };
  const TYPE_TEXT = { pump: 'Planta de bombeo', tank: 'Tanque', mtank: 'Tanque', facility: 'Instalación', meter: 'Medidor', well: 'Pozo', reservoir: 'Presa', skid: 'Equipo de bombeo' };

  let gStatic = null, gPools = null, gStations = null, gGlass = null, gDyn = null, gLights = null, gWater = null;
  const buildAll = () => {
    computeZoneShapes();
    const s0 = buildStatic();
    gStatic = upload(s0.m);
    gPools = upload(s0.pools);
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
    }).join(';') + zones.map(z => (zoneFlowOn(z) ? 1 : 0) + '' + (z.ok === false ? 0 : 1)).join('');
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

  const FOV = 42 * Math.PI / 180, FOV_FAR = 27 * Math.PI / 180;
  const fovAt = d => lerp(FOV, FOV_FAR, smooth(300, 640, d));
  let fovNow = FOV;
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
    const portrait = vh > vw;
    let d = 700;
    for (let i = 0; i < 3; i++) {
      const tanV = Math.tan(fovAt(d) / 2), tanH = tanV * vw / vh * freeFrac();
      d = Math.max((portrait ? 245 : 292) / tanH, (portrait ? 150 : 172) / tanV) * .91;
    }
    return { t: [portrait ? 20 : 0, 0, portrait ? 8 : 16], yaw: 0, pitch: portrait ? 1.22 : .98, dist: clamp(d, 260, 2000) };
  };
  const zoneView = (z, yaw = 0, pitch = .62) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    let hw = 0, hd = 0;
    for (const p of z.ring) {
      const dx = p[0] - z.center[0], dz = p[1] - z.center[1];
      hw = Math.max(hw, Math.abs(dx * c - dz * s));
      hd = Math.max(hd, Math.abs(dx * s + dz * c));
    }
    let d = 200;
    for (let i = 0; i < 3; i++) {
      const tanV = Math.tan(fovAt(d) / 2), tanH = tanV * vw / vh * freeFrac();
      d = Math.max(hw / tanH, hd * Math.sin(pitch) / tanV * 1.3) * .9 + 6;
    }
    return { t: [z.center[0], 2, z.center[1]], yaw, pitch, dist: clamp(d, 55, 380) };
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
  const mkTag = (cls, text) => {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    el.hidden = true;
    labelsEl.appendChild(el);
    return el;
  };
  for (const l of LAKES) {
    if (!l.name) continue;
    l.el = mkTag('rd-lake', '');
    l.w = W(l.label[0], l.label[1]);
    l.node = byCode[l.code];
  }
  const mountTags = MOUNTS.filter(m => m.name).map(m => {
    const w = W(m.label[0], m.label[1]);
    return { el: mkTag('rd-mount', m.name), p: [w[0], terrainH(w[0], w[1]) + 3, w[1]] };
  });
  const miscTags = TAGS.map(t => {
    const w = W(t[1], t[2]);
    return { el: mkTag('rd-misc', t[0]), p: [w[0], Math.max(terrainH(w[0], w[1]), 0) + 2.5, w[1]] };
  });
  for (const st of stations) {
    if (st.type === 'reservoir') continue;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'rd-tag rd-t-' + st.type;
    el.innerHTML = '<span class="rd-tag-name"></span><span class="rd-tag-vals"><i class="rd-lv" hidden></i><i class="rd-fl" hidden></i></span>';
    el.onclick = () => selectStation(st, true);
    el.hidden = true;
    labelsEl.appendChild(el);
    st.label = el;
    st.lv = el.querySelector('.rd-lv');
    st.fl = el.querySelector('.rd-fl');
    el.querySelector('.rd-tag-name').textContent = st.name;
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
    for (const st of stations) {
      if (!st.label) continue;
      const r = st.reading || {};
      st.label.dataset.status = st.code ? r.status || 'sin_datos' : 'none';
      const lv = state.levels && r.level != null ? fmt(r.level, 2) + ' m' : '';
      let fl = state.flowLabels && r.flow != null ? fmt(r.flow) + ' lps' : '';
      if (!fl && st.type === 'skid' && r.pumps) fl = r.pumps.filter(Boolean).length + '/' + r.pumps.length + ' eq.';
      st.lv.textContent = lv;
      st.lv.hidden = !lv;
      st.fl.textContent = fl;
      st.fl.hidden = !fl;
    }
    for (const l of LAKES) {
      if (!l.el) continue;
      const r = l.node && l.node.reading || {};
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
  const zoneAlerts = z => z.nodes.filter(n => n.code && n.reading && n.reading.status === 'sin_comunicacion' && n.type !== 'skid');

  let labelFrame = 0;
  const TYPE_RANK = { pump: 0, facility: 0, mtank: 0, tank: 1, meter: 2, skid: 3, well: 4 };
  const LABEL_H = { pump: 7.4, facility: 7, mtank: 7.6, tank: 6.4, meter: 3, skid: 3.2, well: 6.6 };
  const placeLabels = () => {
    const placed = [];
    const overlaps = r => placed.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
    const blockers = [];
    for (const id of ['presentationPanel', 'summaryPanel', 'alertBar', 'mvPanoramaHeading', 'controlsDock', 'legend']) {
      const e = $(id);
      if (!e || e.hidden || !e.offsetParent && id !== 'controlsDock') continue;
      const b = e.getBoundingClientRect();
      if (b.width && b.height) blockers.push({ x0: b.left, x1: b.right, y0: b.top, y1: b.bottom });
    }
    const blocked = r => blockers.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
    const inView = p => p && p[0] > -60 && p[0] < vw + 60 && p[1] > -30 && p[1] < vh + 30;
    const put = (el, p, ax, ay) => {
      el.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(${ax}%,${ay}%)`;
    };
    for (const l of LAKES) {
      if (!l.el) continue;
      const p = project([l.w[0], 1, l.w[1]]);
      const show = inView(p);
      l.el.hidden = !show;
      if (!show) continue;
      put(l.el, p, -50, -50);
      const w = l.el.offsetWidth, h = l.el.offsetHeight;
      placed.push({ x0: p[0] - w / 2, x1: p[0] + w / 2, y0: p[1] - h / 2, y1: p[1] + h / 2 });
    }
    const cand = [];
    for (const st of stations) {
      if (!st.label) continue;
      const d = Math.hypot(eye[0] - st.x, eye[1] - st.y, eye[2] - st.z);
      const sel = state.selected === st;
      const rank = TYPE_RANK[st.type] == null ? 2 : TYPE_RANK[st.type];
      const maxD = rank >= 4 ? 175 : rank === 3 ? 240 : 1e9;
      if (!sel && (!state.labels || d > maxD)) {
        st.label.hidden = true;
        continue;
      }
      const p = project([st.x, st.y + (LABEL_H[st.type] || 4), st.z]);
      if (!inView(p)) {
        st.label.hidden = true;
        continue;
      }
      cand.push({ st, p, d, sel, pr: sel ? -1 : rank * 700 + d });
    }
    cand.sort((a, b) => a.pr - b.pr);
    let shown = 0;
    for (const c of cand) {
      const el = c.st.label;
      const small = !c.sel && c.d > 430;
      if (el._small !== small) {
        el.classList.toggle('rd-tag-small', small);
        el._small = small;
        c.st._w = 0;
      }
      const w = c.st._w || 90, h = c.st._h || 30;
      const r = { x0: c.p[0] - w / 2 - 2, x1: c.p[0] + w / 2 + 2, y0: c.p[1] - h - 2, y1: c.p[1] + 1 };
      if (!c.sel && (overlaps(r) || blocked(r) || shown > 120)) {
        el.hidden = true;
        continue;
      }
      el.hidden = false;
      el.classList.toggle('rd-tag-sel', c.sel);
      put(el, c.p, -50, -100);
      if (!c.st._w || labelFrame % 30 === 0) {
        c.st._w = el.offsetWidth;
        c.st._h = el.offsetHeight;
      }
      placed.push(r);
      shown++;
    }
    const tagPass = (list, maxDist) => {
      for (const t of list) {
        const p = state.labels && cam.dist < maxDist ? project(t.p) : null;
        if (!inView(p)) {
          t.el.hidden = true;
          continue;
        }
        const w = t.w || 80, h = t.h || 16;
        const r = { x0: p[0] - w / 2, x1: p[0] + w / 2, y0: p[1] - h / 2, y1: p[1] + h / 2 };
        if (overlaps(r) || blocked(r)) {
          t.el.hidden = true;
          continue;
        }
        t.el.hidden = false;
        put(t.el, p, -50, -50);
        if (!t.w || labelFrame % 60 === 0) {
          t.w = t.el.offsetWidth;
          t.h = t.el.offsetHeight;
        }
        placed.push(r);
      }
    };
    tagPass(mountTags, 1400);
    tagPass(miscTags, 420);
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
    const v = zoneMain(z), n = z.nodes.filter(s => s.code && s.type !== 'skid' && s.type !== 'reservoir');
    const ok = n.filter(s => s.reading && s.reading.status === 'operando').length, sc = n.filter(s => s.reading && s.reading.status === 'sin_comunicacion').length, sd = n.length - ok - sc;
    setText('presentationStep', 'SISTEMA ' + (z.index + 1) + ' DE ' + zones.length);
    setText('presentationName', z.name);
    $('presentationName').style.setProperty('--zc', z.color);
    setText('primaryLabel', v.label);
    setText('primaryValue', zoneValueText(z));
    setText('stateLabel', 'Estado');
    setText('stateValue', !z.data ? (z.ok === false ? 'Sin conexión' : 'Consultando…') : sc ? sc + ' sin comunicación' : 'Operando');
    const rows = [];
    if (z.tanks) {
      const avg = tankAverage(z);
      rows.push(['Llenado promedio de tanques', avg != null ? fmt(avg) + ' %' : 'N/D']);
      const tk = z.nodes.filter(s => s.type === 'mtank' && s.reading && s.reading.frac != null).sort((a, b) => a.reading.frac - b.reading.frac);
      if (tk.length) rows.push(['Tanque más bajo', tk[0].name + ' · ' + fmt(tk[0].reading.frac * 100) + ' %']);
      if (tk.length > 1) rows.push(['Tanque más alto', tk[tk.length - 1].name + ' · ' + fmt(tk[tk.length - 1].reading.frac * 100) + ' %']);
    }
    if (z.id === 'mtyv') {
      const fl = z.data && z.data.flujos || {};
      for (const [k, t] of [['santarosa_llegada', 'Llegada Santa Rosa'], ['castilla3_amp', 'Nueva Castilla AMP'], ['derivaciones', 'Derivaciones']]) if (fl[k]) rows.push([t, fmt(fl[k].lps) + ' LPS']);
      let on = 0, tot = 0;
      for (const k in z.data && z.data.bombas || {}) for (const b of z.data.bombas[k]) {
        tot++;
        if (b) on++;
      }
      if (tot) rows.push(['Equipos de bombeo', on + ' de ' + tot + ' operando']);
    } else if (!z.tanks) {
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
    if (st.code && st.type !== 'mtank' && st.type !== 'skid') rows.push(['Instrumento', st.code]);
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
  const wellLists = [['mina', 'wellsMinaList', 'wellsMinaTotal'], ['ba', 'wellsBaList', 'wellsBaTotal']].map(([zid, lid, tid]) => {
    const list = $(lid);
    const rows = Z[zid].nodes.filter(s => s.type === 'well').map(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rd-well';
      const a = document.createElement('span');
      a.textContent = s.name;
      const v = document.createElement('b');
      v.textContent = '…';
      b.append(a, v);
      b.onclick = () => selectStation(s, true);
      if (list) list.appendChild(b);
      return { s, b, v };
    });
    return { rows, tid };
  });
  const syncWells = () => {
    for (const w of wellLists) {
      let sum = 0, any = false;
      for (const { s, b, v } of w.rows) {
        const r = s.reading || {};
        v.textContent = r.flow != null ? fmt(r.flow) : '—';
        b.classList.toggle('on', r.flow > 0);
        if (r.flow != null) {
          any = true;
          sum += r.flow > 0 ? +r.flow : 0;
        }
      }
      setText(w.tid, any ? fmt(sum) + ' lps' : 'N/D');
    }
  };
  const syncSummary = () => {
    let total = 0, any = false;
    zones.forEach((z, i) => {
      const row = summaryRows[i], v = zoneMain(z);
      row.classList.toggle('active', state.zoneSel === z);
      let val = z.data ? zoneValueText(z) : z.ok === false ? 'Sin conexión' : '…';
      if (z.id === 'mtyv' && z.data) {
        const avg = tankAverage(z);
        if (avg != null) val = fmt(avg) + ' % · ' + val;
      }
      row.querySelector('.rd-sum-value').textContent = val;
      const al = zoneAlerts(z).length;
      const n = z.nodes.filter(s => s.code && s.type !== 'skid' && s.type !== 'reservoir').length;
      row.querySelector('.rd-sum-state').textContent = !z.data ? (z.ok === false ? 'Sin respuesta del servidor' : 'Consultando…') : al ? al + ' de ' + n + ' sin comunicación' : n + ' instalaciones en línea';
      row.classList.toggle('alert', !!al || z.ok === false);
      if (!z.tanks && v.value != null) {
        total += v.value;
        any = true;
      }
    });
    setText('summaryTotal', any ? fmt(total) + ' LPS' : 'N/D');
    const ta = tankAverage(Z.anillo), tm = tankAverage(Z.mtyv);
    setText('tankAnillo', ta != null ? fmt(ta, 1) + ' %' : 'N/D');
    setText('tankMtyv', tm != null ? fmt(tm, 1) + ' %' : 'N/D');
    syncWells();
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
    const total = stations.filter(s => s.code && s.type !== 'skid' && s.type !== 'reservoir').length;
    setText('headingSub', zones.length + ' SISTEMAS · ' + total + ' INSTALACIONES');
  };

  const pointers = new Map();
  let drag = null, pinch = null;
  const groundHit = (sx, sy) => {
    if (!VP) return null;
    const ndc = [sx / vw * 2 - 1, 1 - sy / vh * 2];
    const f = norm(sub(cam.t, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    const th = Math.tan(fovNow / 2);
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
    goal.t[0] = clamp(goal.t[0], -340, 340);
    goal.t[2] = clamp(goal.t[2], -230, 230);
    goal.dist = clamp(goal.dist, 16, vh > vw ? 2000 : 1400);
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
  let last = performance.now(), flowT = 0, waterT = 0, eve = 0;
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
    eve += ((state.night ? 1 : 0) - eve) * Math.min(1, Math.min(dt, .05) * 2.3);
    const sky = mix3([.76, .84, .9], [.35, .42, .55], eve);
    gl.clearColor(sky[0], sky[1], sky[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const far = Math.max(1800, cam.dist * 4);
    occlusion(now);
    for (let k = 0, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; k < n; k++) {
      occ.v += (9 * ((occ.l - occ.r) / vw - occ.s) - 6 * occ.v) * h;
      occ.s += occ.v * h;
    }
    fovNow = fovAt(cam.dist);
    const proj = perspective(fovNow, vw / vh, Math.max(.5, cam.dist * .01), far);
    proj[8] = -occ.s;
    VP = matMul(proj, lookAt(eye, cam.t, [0, 1, 0]));
    gl.uniformMatrix4fv(U.uVP, false, new Float32Array(VP));
    gl.uniform3fv(U.uCamera, eye);
    gl.uniform3fv(U.uFog, sky);
    gl.uniform2f(U.uFogR, cam.dist * .9 + 160, cam.dist * 2.6 + 700);
    gl.uniform1f(U.uTime, waterT);
    gl.uniform1f(U.uFlowT, flowT);
    gl.uniform1f(U.uEve, eve);
    gl.uniform1f(U.uWater, state.water ? 1 : 0);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    draw(gStatic);
    draw(gStations);
    draw(gDyn);
    draw(gLights);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    draw(gWater);
    gl.depthMask(false);
    draw(gPools);
    gl.disable(gl.CULL_FACE);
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
