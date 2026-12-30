const BASEMAP_DEFS = {
  osm: {
    label: 'Jalan',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18
  },
  satellite: {
    label: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    subdomains: '',
    attribution: '&copy; Esri World Imagery',
    maxZoom: 18
  },
  topo: {
    label: 'Topografi',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenTopoMap contributors',
    maxZoom: 17
  },
  dark: {
    label: 'Gelap',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    subdomains: 'abcd',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxZoom: 19
  }
};

const DashboardState = {
  map: null,
  activeBasemap: 'osm',
  baseLayers: {},
  layerNormal: null,
  layerWaspada: null,
  layerSiaga: null,
  batasLayer: null,
  batasGeoJson: null,
  batasAvailable: false,
  batasVisible: true,
  mapLayerActive: {
    normal: false,
    waspada: true,
    siaga: true
  },
  gpsLayer: null,
  userGps: null,
  filters: {
    tanggal: '',
    kecamatan: 'all',
    desa_kelurahan: 'all',
    kode_adm4: '',
    slot_waktu: 'all',
    status_cuaca: 'all',
    durasi_filter: 'all'
  },
  activeHourlyDesa: '',
  clickedHourlyVillage: null,
  filterEventsBound: false,
  mapLocked: false,
  rows: [],
  mapSourceRows: [],
  visibleVillageMarkers: [],
  fallbackTriedCodes: new Set(),
  fallbackPendingCode: '',
  fallbackErrors: {}
};

function initDashboardModule() {
  window.AppState.dashboardLoaded = true;
  const container = document.getElementById('tab-dashboard');
  if (!container) return;

  container.innerHTML =
    '<div class="row g-2 g-sm-3 mb-3">' +
      '<div class="col-6 col-lg-3">' +
        '<div class="aw-widget aw-total">' +
          '<div class="aw-widget-top">' +
            '<span class="aw-widget-label">TOTAL DATA</span>' +
            '<span class="aw-widget-icon"><i class="bi bi-geo-alt-fill"></i></span>' +
          '</div>' +
          '<div id="dash-stat-total" class="aw-widget-value">0</div>' +
          '<div id="dash-stat-kec" class="aw-widget-sub">0 kecamatan</div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="aw-widget aw-normal">' +
          '<div class="aw-widget-top">' +
            '<span class="aw-widget-label">NORMAL</span>' +
            '<span class="aw-widget-icon"><i class="bi bi-sun-fill"></i></span>' +
          '</div>' +
          '<div id="dash-stat-normal" class="aw-widget-value">0</div>' +
          '<div class="aw-widget-sub">Cerah / Berawan</div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="aw-widget aw-waspada">' +
          '<div class="aw-widget-top">' +
            '<span class="aw-widget-label">WASPADA</span>' +
            '<span class="aw-widget-icon"><i class="bi bi-cloud-rain-fill"></i></span>' +
          '</div>' +
          '<div id="dash-stat-waspada" class="aw-widget-value">0</div>' +
          '<div class="aw-widget-sub">Ringan / Sedang</div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="aw-widget aw-siaga">' +
          '<div class="aw-widget-top">' +
            '<span class="aw-widget-label">SIAGA</span>' +
            '<span class="aw-widget-icon"><i class="bi bi-cloud-lightning-rain-fill"></i></span>' +
          '</div>' +
          '<div id="dash-stat-siaga" class="aw-widget-value">0</div>' +
          '<div class="aw-widget-sub">Lebat / Petir</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="panel-card p-2 p-sm-3 mb-3">' +
      '<div class="dash-toolbar-row">' +
        '<button id="dash-btn-open-filter" type="button" class="btn btn-primary dash-toolbar-btn magnetic-btn">' +
          '<i class="bi bi-funnel-fill"></i><span>Filter</span><span id="dash-filter-badge" class="dash-filter-badge d-none">0</span>' +
        '</button>' +
        '<button id="dash-btn-gps" type="button" class="btn btn-outline-success dash-toolbar-btn">' +
          '<i class="bi bi-crosshair"></i><span>GPS</span>' +
        '</button>' +
        '<button id="dash-btn-reset" type="button" class="btn btn-outline-secondary dash-toolbar-btn">' +
          '<i class="bi bi-arrow-counterclockwise"></i><span>Reset</span>' +
        '</button>' +
      '</div>' +
    '</div>' +

    '<div class="panel-card px-3 py-2 mb-3">' +
      '<div class="d-flex align-items-center justify-content-between gap-2 mb-2">' +
        '<h3 class="dash-section-title mb-0"><i class="bi bi-calendar3 text-primary me-1"></i>Prakiraan Harian</h3>' +
        '<span id="dash-active-date-label" class="small text-muted fw-medium"></span>' +
      '</div>' +
      '<div id="dash-day-strip" class="dash-day-grid"></div>' +
    '</div>' +

    '<div class="panel-card p-3 mb-3">' +
      '<div class="map-toolbar-actions mb-2">' +
        '<h3 class="dash-section-title mb-0"><i class="bi bi-map-fill text-primary me-1"></i>Peta Sebaran Cuaca OKU Timur</h3>' +
        '<div class="legend-toggle-bar" role="group" aria-label="Filter lapisan legenda peta">' +
          '<button id="legend-toggle-normal" type="button" class="legend-toggle-btn is-normal is-off" data-layer="normal" aria-pressed="false">' +
            '<span class="legend-dot"></span><span>Normal</span>' +
          '</button>' +
          '<button id="legend-toggle-waspada" type="button" class="legend-toggle-btn is-waspada" data-layer="waspada" aria-pressed="true">' +
            '<span class="legend-dot"></span><span>Waspada</span>' +
          '</button>' +
          '<button id="legend-toggle-siaga" type="button" class="legend-toggle-btn is-siaga" data-layer="siaga" aria-pressed="true">' +
            '<span class="legend-dot"></span><span>Siaga</span>' +
          '</button>' +
          '<button id="legend-toggle-batas" type="button" class="legend-toggle-btn is-batas d-none" aria-pressed="true">' +
            '<span class="legend-dot"></span><span>Batas</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div id="dashboard-map"></div>' +
      '<div id="dash-map-info" class="small text-muted mt-2 mb-2">Ketuk titik desa pada peta untuk melihat prakiraan per jam di bawah.</div>' +
      '<div class="d-flex justify-content-md-end">' +
        '<button id="dash-btn-download-map" type="button" class="btn btn-dark rounded-pill px-4 fw-semibold dash-download-full magnetic-btn">' +
          '<i class="bi bi-cloud-arrow-down me-1"></i>Unduh Peta &amp; Data' +
        '</button>' +
      '</div>' +
    '</div>' +

    '<div id="dash-hourly-card" class="panel-card p-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div class="min-w-0">' +
          '<h3 id="dash-hourly-title" class="dash-section-title mb-0 text-truncate"><i class="bi bi-clock-history text-primary me-1"></i>Prakiraan Per Jam (WIB)</h3>' +
          '<div id="dash-hourly-subtitle" class="small text-muted">Menampilkan data per jam BMKG</div>' +
        '</div>' +
        '<span id="dash-hourly-badge" class="badge rounded-pill bg-light text-secondary border small">Semua Prakiraan</span>' +
      '</div>' +
      '<div id="dash-hourly-strip" class="h-scroll"></div>' +
    '</div>';

  initDashboardMap_();
  bindDashboardEvents_();
  const filterModalEl = document.getElementById('modal-dash-filter');
  if (typeof enhanceGlassSelects === 'function' && filterModalEl) enhanceGlassSelects(filterModalEl);
  updateDashboardFilterBadge_();
  renderDashboardFromCache();
}

function initDashboardMap_() {
  const mapEl = document.getElementById('dashboard-map');
  if (!mapEl || DashboardState.map) return;
  const map = L.map('dashboard-map', {
    preferCanvas: true,
    zoomControl: true
  }).setView([-4.12, 104.58], 10);
  DashboardState.map = map;

  const paneBatas = map.createPane('paneBatas');
  paneBatas.style.zIndex = '350';
  paneBatas.style.pointerEvents = 'none';
  const paneNormal = map.createPane('paneNormal');
  paneNormal.style.zIndex = '410';
  const paneWaspada = map.createPane('paneWaspada');
  paneWaspada.style.zIndex = '420';
  const paneSiaga = map.createPane('paneSiaga');
  paneSiaga.style.zIndex = '430';

  DashboardState.baseLayers = {};
  Object.keys(BASEMAP_DEFS).forEach(function (key) {
    const def = BASEMAP_DEFS[key];
    const opts = {
      attribution: def.attribution,
      maxZoom: def.maxZoom,
      crossOrigin: 'anonymous'
    };
    if (def.subdomains) opts.subdomains = def.subdomains;
    DashboardState.baseLayers[key] = L.tileLayer(def.url, opts);
  });
  DashboardState.baseLayers[DashboardState.activeBasemap].addTo(map);

  DashboardState.layerNormal = L.layerGroup().addTo(map);
  DashboardState.layerWaspada = L.layerGroup().addTo(map);
  DashboardState.layerSiaga = L.layerGroup().addTo(map);
  DashboardState.gpsLayer = L.layerGroup().addTo(map);

  DashboardState.mapLocked = Boolean(window.matchMedia && window.matchMedia('(max-width: 767.98px)').matches);
  addBasemapSwitcherControl_(map);
  applyMapLockState_();
  loadBatasWilayahLayer_();
}

function applyMapLockState_() {
  const map = DashboardState.map;
  if (!map) return;
  const locked = Boolean(DashboardState.mapLocked);
  if (locked) {
    if (map.dragging) map.dragging.disable();
    if (map.touchZoom) map.touchZoom.disable();
    if (map.scrollWheelZoom) map.scrollWheelZoom.disable();
    if (map.doubleClickZoom) map.doubleClickZoom.disable();
  } else {
    if (map.dragging) map.dragging.enable();
    if (map.touchZoom) map.touchZoom.enable();
    if (map.scrollWheelZoom) map.scrollWheelZoom.enable();
    if (map.doubleClickZoom) map.doubleClickZoom.enable();
  }
  const btn = document.getElementById('btn-map-lock-toggle');
  if (btn) {
    btn.classList.toggle('is-locked', locked);
    btn.setAttribute('aria-pressed', locked ? 'true' : 'false');
    btn.innerHTML = locked
      ? '<i class="bi bi-lock-fill"></i><span>Peta Terkunci</span>'
      : '<i class="bi bi-unlock-fill text-primary"></i><span>Geser Peta</span>';
  }
}

function getBatasStyle_(feature) {
  const isDark = DashboardState.activeBasemap === 'dark';
  const isKab = feature && feature.properties && feature.properties.tipe === 'kabupaten';
  return {
    color: isDark ? '#93c5fd' : '#1e3a8a',
    weight: isKab ? 2.4 : 1.8,
    opacity: isKab ? 0.85 : 0.72,
    dashArray: isKab ? '' : '4 3',
    fillOpacity: 0,
    interactive: false
  };
}

async function loadBatasWilayahLayer_() {
  if (!DashboardState.map) return;
  try {
    const res = await fetch('./data/batas_okut.geojson');
    if (!res.ok) return;
    const geojson = await res.json();
    if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features) || geojson.features.length === 0) {
      return;
    }
    DashboardState.batasGeoJson = geojson;
    DashboardState.batasAvailable = true;
    DashboardState.batasLayer = L.geoJSON(geojson, {
      pane: 'paneBatas',
      interactive: false,
      style: getBatasStyle_
    });
    if (DashboardState.batasVisible) {
      DashboardState.batasLayer.addTo(DashboardState.map);
    }
    const batasBtn = document.getElementById('legend-toggle-batas');
    if (batasBtn) {
      batasBtn.classList.remove('d-none');
      batasBtn.classList.toggle('is-off', !DashboardState.batasVisible);
      batasBtn.setAttribute('aria-pressed', DashboardState.batasVisible ? 'true' : 'false');
    }
  } catch (err) {
    DashboardState.batasAvailable = false;
  }
}

function addBasemapSwitcherControl_(map) {
  const BasemapControl = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      const wrap = L.DomUtil.create('div', 'leaflet-basemap-control');
      wrap.innerHTML =
        '<button type="button" id="btn-basemap-toggle" class="basemap-toggle-btn" aria-expanded="false" aria-label="Pilih peta dasar">' +
          '<i class="bi bi-layers-fill text-primary"></i><span id="basemap-active-label">' + escapeHtml(BASEMAP_DEFS[DashboardState.activeBasemap].label) + '</span>' +
        '</button>' +
        '<div id="basemap-menu" class="basemap-menu d-none" role="menu">' +
          Object.keys(BASEMAP_DEFS).map(function (key) {
            const active = key === DashboardState.activeBasemap;
            return '<button type="button" class="basemap-option' + (active ? ' active' : '') + '" data-basemap="' + key + '">' +
              '<span>' + escapeHtml(BASEMAP_DEFS[key].label) + '</span>' +
              (active ? '<i class="bi bi-check2"></i>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" id="btn-map-lock-toggle" class="map-lock-btn" aria-pressed="false" aria-label="Kunci atau buka geser peta"></button>';

      L.DomEvent.disableClickPropagation(wrap);
      L.DomEvent.disableScrollPropagation(wrap);

      const lockBtn = wrap.querySelector('#btn-map-lock-toggle');
      if (lockBtn) {
        lockBtn.addEventListener('click', function () {
          DashboardState.mapLocked = !DashboardState.mapLocked;
          applyMapLockState_();
        });
      }

      const toggleBtn = wrap.querySelector('#btn-basemap-toggle');
      const menuEl = wrap.querySelector('#basemap-menu');
      const activeLabel = wrap.querySelector('#basemap-active-label');

      toggleBtn.addEventListener('click', function () {
        const opening = menuEl.classList.contains('d-none');
        menuEl.classList.toggle('d-none', !opening);
        toggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      });

      wrap.querySelectorAll('.basemap-option').forEach(function (optBtn) {
        optBtn.addEventListener('click', function () {
          const nextKey = optBtn.getAttribute('data-basemap');
          if (nextKey && BASEMAP_DEFS[nextKey] && nextKey !== DashboardState.activeBasemap) {
            map.removeLayer(DashboardState.baseLayers[DashboardState.activeBasemap]);
            DashboardState.activeBasemap = nextKey;
            DashboardState.baseLayers[nextKey].addTo(map);
            activeLabel.textContent = BASEMAP_DEFS[nextKey].label;
            if (DashboardState.batasLayer) {
              DashboardState.batasLayer.setStyle(getBatasStyle_);
            }
          }
          wrap.querySelectorAll('.basemap-option').forEach(function (b) {
            const isAct = b.getAttribute('data-basemap') === DashboardState.activeBasemap;
            b.classList.toggle('active', isAct);
            const icon = b.querySelector('i');
            if (isAct && !icon) {
              const chk = document.createElement('i');
              chk.className = 'bi bi-check2';
              b.appendChild(chk);
            } else if (!isAct && icon) {
              icon.remove();
            }
          });
          menuEl.classList.add('d-none');
          toggleBtn.setAttribute('aria-expanded', 'false');
        });
      });

      map.on('click', function () {
        menuEl.classList.add('d-none');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });

      return wrap;
    }
  });
  new BasemapControl().addTo(map);
}

function refreshDashboardMapSize() {
  if (DashboardState.map) {
    DashboardState.map.invalidateSize();
  }
}

function updateDashboardFilterBadge_() {
  const badge = document.getElementById('dash-filter-badge');
  if (!badge) return;
  let count = 0;
  if (DashboardState.filters.kecamatan && DashboardState.filters.kecamatan !== 'all') count++;
  if (DashboardState.filters.desa_kelurahan && DashboardState.filters.desa_kelurahan !== 'all') count++;
  if (DashboardState.filters.slot_waktu && DashboardState.filters.slot_waktu !== 'all') count++;
  if (DashboardState.filters.status_cuaca && DashboardState.filters.status_cuaca !== 'all') count++;
  if (DashboardState.filters.durasi_filter && DashboardState.filters.durasi_filter !== 'all') count++;
  badge.textContent = String(count);
  badge.classList.toggle('d-none', count === 0);
}

function bindDashboardEvents_() {
  const openFilterBtn = document.getElementById('dash-btn-open-filter');
  if (openFilterBtn) {
    openFilterBtn.addEventListener('click', function () {
      const modalEl = document.getElementById('modal-dash-filter');
      if (modalEl) {
        if (typeof syncAllGlassSelectTriggers === 'function') syncAllGlassSelectTriggers(modalEl);
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });
  }

  const kecEl = document.getElementById('dash-filter-kec');
  const desaEl = document.getElementById('dash-filter-desa');
  const slotEl = document.getElementById('dash-filter-slot');
  const statusEl = document.getElementById('dash-filter-status');
  const durasiEl = document.getElementById('dash-filter-durasi');

  if (!DashboardState.filterEventsBound && kecEl && desaEl && slotEl && statusEl && durasiEl) {
    DashboardState.filterEventsBound = true;

    kecEl.addEventListener('change', function () {
      DashboardState.filters.kecamatan = kecEl.value;
      DashboardState.filters.desa_kelurahan = 'all';
      DashboardState.filters.kode_adm4 = '';
      DashboardState.activeHourlyDesa = '';
      DashboardState.clickedHourlyVillage = null;
      populateDashboardDesaOptions_();
      updateDashboardFilterBadge_();
      renderDashboardFromCache();
    });

    desaEl.addEventListener('change', function () {
      DashboardState.filters.desa_kelurahan = desaEl.value;
      DashboardState.clickedHourlyVillage = null;
      if (desaEl.value === 'all') {
        DashboardState.filters.kode_adm4 = '';
        DashboardState.activeHourlyDesa = '';
      } else {
        const matched = findWilayahEntry(DashboardState.filters.kecamatan, desaEl.value);
        DashboardState.filters.kode_adm4 = matched ? matched.kode_adm4 : '';
        DashboardState.activeHourlyDesa = desaEl.value;
        if (matched && DashboardState.filters.kecamatan === 'all' && matched.kecamatan) {
          DashboardState.filters.kecamatan = matched.kecamatan;
          kecEl.value = matched.kecamatan;
          populateDashboardDesaOptions_();
        }
      }
      updateDashboardFilterBadge_();
      renderDashboardFromCache();
    });

    slotEl.addEventListener('change', function () {
      DashboardState.filters.slot_waktu = slotEl.value;
      updateDashboardFilterBadge_();
      renderDashboardFromCache();
    });

    statusEl.addEventListener('change', function () {
      const val = statusEl.value;
      DashboardState.filters.status_cuaca = val;
      if (val === 'Siaga/Ekstrem') {
        DashboardState.mapLayerActive = { normal: false, waspada: false, siaga: true };
      } else if (val === 'Waspada Hujan') {
        DashboardState.mapLayerActive = { normal: false, waspada: true, siaga: false };
      } else if (val === 'Normal') {
        DashboardState.mapLayerActive = { normal: true, waspada: false, siaga: false };
      } else {
        DashboardState.mapLayerActive = { normal: false, waspada: true, siaga: true };
      }
      syncLegendToggleButtons_();
      updateDashboardFilterBadge_();
      renderDashboardFromCache();
    });

    durasiEl.addEventListener('change', function () {
      DashboardState.filters.durasi_filter = durasiEl.value;
      updateDashboardFilterBadge_();
      renderDashboardFromCache();
    });
  }

  document.getElementById('dash-btn-gps').addEventListener('click', locateUserByGps_);

  document.getElementById('dash-btn-reset').addEventListener('click', function () {
    DashboardState.filters = {
      tanggal: DashboardState.filters.tanggal,
      kecamatan: 'all',
      desa_kelurahan: 'all',
      kode_adm4: '',
      slot_waktu: 'all',
      status_cuaca: 'all',
      durasi_filter: 'all'
    };
    DashboardState.mapLayerActive = { normal: false, waspada: true, siaga: true };
    DashboardState.activeHourlyDesa = '';
    DashboardState.clickedHourlyVillage = null;
    DashboardState.userGps = null;
    if (DashboardState.gpsLayer) DashboardState.gpsLayer.clearLayers();
    if (kecEl) kecEl.value = 'all';
    populateDashboardDesaOptions_();
    if (desaEl) desaEl.value = 'all';
    if (slotEl) slotEl.value = 'all';
    if (statusEl) statusEl.value = 'all';
    if (durasiEl) durasiEl.value = 'all';
    syncLegendToggleButtons_();
    updateDashboardFilterBadge_();
    const filterModalEl = document.getElementById('modal-dash-filter');
    if (typeof syncAllGlassSelectTriggers === 'function' && filterModalEl) syncAllGlassSelectTriggers(filterModalEl);
    renderDashboardFromCache();
  });

  document.getElementById('dash-btn-download-map').addEventListener('click', openExportMapSheet_);

  document.querySelectorAll('.legend-toggle-btn[data-layer]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const layerKey = btn.getAttribute('data-layer');
      DashboardState.mapLayerActive[layerKey] = !DashboardState.mapLayerActive[layerKey];
      syncLegendToggleButtons_();
      renderMap();
    });
  });

  const batasBtn = document.getElementById('legend-toggle-batas');
  if (batasBtn) {
    batasBtn.addEventListener('click', function () {
      if (!DashboardState.batasLayer || !DashboardState.map) return;
      DashboardState.batasVisible = !DashboardState.batasVisible;
      if (DashboardState.batasVisible) {
        DashboardState.batasLayer.addTo(DashboardState.map);
      } else {
        DashboardState.map.removeLayer(DashboardState.batasLayer);
      }
      batasBtn.classList.toggle('is-off', !DashboardState.batasVisible);
      batasBtn.setAttribute('aria-pressed', DashboardState.batasVisible ? 'true' : 'false');
    });
  }

  bindExportMapModalOnce_();
}

let exportMapModalBound_ = false;
function bindExportMapModalOnce_() {
  if (exportMapModalBound_) return;
  const pngBtn = document.getElementById('btn-export-map-png');
  const csvBtn = document.getElementById('btn-export-map-csv');
  const geoBtn = document.getElementById('btn-export-map-geojson');
  if (!pngBtn || !csvBtn || !geoBtn) return;
  exportMapModalBound_ = true;

  const closeSheet = function () {
    const modalEl = document.getElementById('modal-export-map');
    if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).hide();
  };

  pngBtn.addEventListener('click', function () {
    closeSheet();
    downloadDashboardMapPng_();
  });
  csvBtn.addEventListener('click', function () {
    closeSheet();
    downloadDashboardCsv_();
  });
  geoBtn.addEventListener('click', function () {
    closeSheet();
    downloadDashboardGeoJson_();
  });
}

function openExportMapSheet_() {
  bindExportMapModalOnce_();
  const modalEl = document.getElementById('modal-export-map');
  if (!modalEl) return;
  const activeRows = getActiveMapExportRows_();
  const activeLayers = [];
  if (DashboardState.mapLayerActive.normal) activeLayers.push('Normal');
  if (DashboardState.mapLayerActive.waspada) activeLayers.push('Waspada');
  if (DashboardState.mapLayerActive.siaga) activeLayers.push('Siaga');
  const sumEl = document.getElementById('export-map-summary');
  if (sumEl) {
    sumEl.textContent = activeRows.length + ' titik aktif · Lapisan: ' + (activeLayers.length > 0 ? activeLayers.join(', ') : 'Tidak ada');
  }
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function syncLegendToggleButtons_() {
  document.querySelectorAll('.legend-toggle-btn[data-layer]').forEach(function (btn) {
    const layerKey = btn.getAttribute('data-layer');
    const isOn = Boolean(DashboardState.mapLayerActive[layerKey]);
    btn.classList.toggle('is-off', !isOn);
    btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
  });
}

function haversineKm_(lat1, lng1, lat2, lng2) {
  const toRad = function (deg) { return deg * Math.PI / 180; };
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function locateUserByGps_() {
  if (!navigator.geolocation) {
    showToast('Browser Anda tidak mendukung fitur GPS/Geolocation.', 'error');
    return;
  }
  const list = window.AppState.wilayahList || [];
  if (list.length === 0) {
    showToast('Daftar koordinat wilayah belum dimuat. Tunggu beberapa saat.', 'warning');
    return;
  }

  const btn = document.getElementById('dash-btn-gps');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Mencari GPS...';
  }

  navigator.geolocation.getCurrentPosition(
    function (pos) {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-crosshair me-1"></i>Lokasi Saya (GPS)';
      }
      const userLat = pos.coords.latitude;
      const userLng = pos.coords.longitude;
      let nearest = null;
      let minDist = Infinity;

      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (w.lat == null || w.lng == null || !isFinite(Number(w.lat)) || !isFinite(Number(w.lng))) continue;
        const d = haversineKm_(userLat, userLng, Number(w.lat), Number(w.lng));
        if (d < minDist) {
          minDist = d;
          nearest = w;
        }
      }

      if (!nearest) {
        showToast('Tidak ada data koordinat desa untuk dicocokkan.', 'warning');
        return;
      }

      DashboardState.userGps = { lat: userLat, lng: userLng };
      DashboardState.filters.kecamatan = nearest.kecamatan;
      DashboardState.filters.desa_kelurahan = nearest.desa_kelurahan;
      DashboardState.filters.kode_adm4 = nearest.kode_adm4;
      DashboardState.filters.slot_waktu = 'all';
      DashboardState.filters.status_cuaca = 'all';
      DashboardState.filters.durasi_filter = 'all';
      DashboardState.activeHourlyDesa = nearest.desa_kelurahan;

      document.getElementById('dash-filter-slot').value = 'all';
      document.getElementById('dash-filter-status').value = 'all';
      document.getElementById('dash-filter-durasi').value = 'all';

      populateDashboardKecOptions_();
      populateDashboardDesaOptions_();
      if (typeof syncAllGlassSelectTriggers === 'function') syncAllGlassSelectTriggers(document.getElementById('tab-dashboard'));
      renderDashboardFromCache();

      if (DashboardState.map) {
        DashboardState.gpsLayer.clearLayers();
        L.circleMarker([userLat, userLng], {
          radius: 8,
          color: '#ffffff',
          weight: 2.5,
          fillColor: '#2563eb',
          fillOpacity: 1
        }).bindPopup('<div class="small"><strong>Lokasi Anda (GPS)</strong><br>Terdekat: ' + escapeHtml(nearest.desa_kelurahan) + ', Kec. ' + escapeHtml(nearest.kecamatan) + '</div>').addTo(DashboardState.gpsLayer);
        DashboardState.map.setView([userLat, userLng], 13);
      }

      showToast(
        'Lokasi terdeteksi: ' + nearest.desa_kelurahan + ', Kec. ' + nearest.kecamatan + ' (' + minDist.toFixed(1) + ' km)',
        'success'
      );
    },
    function (err) {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-crosshair me-1"></i>Lokasi Saya (GPS)';
      }
      const msg = err && err.code === 1
        ? 'Izin akses lokasi ditolak. Aktifkan izin GPS pada browser.'
        : 'Gagal mendapatkan koordinat GPS. Pastikan lokasi aktif.';
      showToast(msg, 'error');
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

function populateDashboardKecOptions_() {
  const kecEl = document.getElementById('dash-filter-kec');
  if (!kecEl) return;
  const current = DashboardState.filters.kecamatan || 'all';
  const list = window.AppState.kecamatanList || [];
  let html = '<option value="all">Semua Kecamatan (' + list.length + ')</option>';
  for (let i = 0; i < list.length; i++) {
    html += '<option value="' + escapeHtml(list[i]) + '">' + escapeHtml(list[i]) + '</option>';
  }
  kecEl.innerHTML = html;
  kecEl.value = list.indexOf(current) !== -1 ? current : 'all';
  if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(kecEl);
}

function populateDashboardDesaOptions_() {
  const desaEl = document.getElementById('dash-filter-desa');
  if (!desaEl) return;
  const desaList = getDesaOptionsForKec(DashboardState.filters.kecamatan);
  let html = '<option value="all">Semua Desa/Kelurahan (' + desaList.length + ')</option>';
  for (let i = 0; i < desaList.length; i++) {
    html += '<option value="' + escapeHtml(desaList[i]) + '">' + escapeHtml(desaList[i]) + '</option>';
  }
  desaEl.innerHTML = html;
  const cur = DashboardState.filters.desa_kelurahan || 'all';
  desaEl.value = desaList.indexOf(cur) !== -1 ? cur : 'all';
  if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(desaEl);
}

function getSelectedWilayah_() {
  if (DashboardState.filters.kode_adm4) {
    const list = window.AppState.wilayahList || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].kode_adm4 === DashboardState.filters.kode_adm4) return list[i];
    }
  }
  if (DashboardState.filters.desa_kelurahan && DashboardState.filters.desa_kelurahan !== 'all') {
    return findWilayahEntry(DashboardState.filters.kecamatan, DashboardState.filters.desa_kelurahan);
  }
  return null;
}

async function fetchDesaFallback_(wilayah) {
  if (!wilayah || !wilayah.kode_adm4) return;
  const code = wilayah.kode_adm4;
  if (DashboardState.fallbackPendingCode === code) return;

  DashboardState.fallbackPendingCode = code;
  DashboardState.fallbackTriedCodes.add(code);
  delete DashboardState.fallbackErrors[code];
  renderDashboardFromCache();

  try {
    const res = await apiRequest('fetch_desa_bmkg', { kode_adm4: code });
    if (res.rows_compact && res.rows_compact.length > 0) {
      mergeCompactRowsIntoCache(code, res.rows_compact);
      showToast('Data langsung BMKG berhasil dimuat untuk ' + (wilayah.desa_kelurahan || code) + '.', 'success');
    } else {
      DashboardState.fallbackErrors[code] = 'API BMKG tidak mengembalikan baris prakiraan.';
    }
  } catch (err) {
    DashboardState.fallbackErrors[code] = err.message || 'Gagal mengambil data langsung dari API BMKG.';
  } finally {
    DashboardState.fallbackPendingCode = '';
    renderDashboardFromCache();
  }
}

function retryDesaFallback(kodeAdm4) {
  const list = window.AppState.wilayahList || [];
  let target = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i].kode_adm4 === kodeAdm4) {
      target = list[i];
      break;
    }
  }
  if (!target) {
    target = { kode_adm4: kodeAdm4, kecamatan: DashboardState.filters.kecamatan, desa_kelurahan: DashboardState.filters.desa_kelurahan };
  }
  DashboardState.fallbackTriedCodes.delete(kodeAdm4);
  fetchDesaFallback_(target);
}

function renderDashboardFromCache() {
  const tanggalList = window.AppState.tanggalList || [];
  if (!window.AppState.dataReady && window.AppState.dataLoading) {
    renderDashboardSkeleton_();
    return;
  }

  const today = getTodayIsoWib();
  if (!DashboardState.filters.tanggal || (tanggalList.length > 0 && tanggalList.indexOf(DashboardState.filters.tanggal) === -1)) {
    DashboardState.filters.tanggal = tanggalList.indexOf(today) !== -1 ? today : (tanggalList[0] || '');
  }

  populateDashboardKecOptions_();
  populateDashboardDesaOptions_();

  const selectedWilayah = getSelectedWilayah_();
  if (selectedWilayah && !DashboardState.filters.kode_adm4) {
    DashboardState.filters.kode_adm4 = selectedWilayah.kode_adm4;
  }

  let filtered = filterLocalRows(DashboardState.filters);
  let villageMissingInCache = false;

  if (filtered.length === 0 && selectedWilayah) {
    const allDatesForVillage = filterLocalRows({ kode_adm4: selectedWilayah.kode_adm4 });
    if (allDatesForVillage.length > 0) {
      const noExtraFilters =
        DashboardState.filters.slot_waktu === 'all' &&
        DashboardState.filters.status_cuaca === 'all' &&
        DashboardState.filters.durasi_filter === 'all';
      if (noExtraFilters) {
        const firstTgl = allDatesForVillage[0].tanggal;
        if (firstTgl && firstTgl !== DashboardState.filters.tanggal) {
          DashboardState.filters.tanggal = firstTgl;
          filtered = filterLocalRows(DashboardState.filters);
        }
      }
    } else {
      villageMissingInCache = true;
      if (
        window.AppState.dataReady &&
        !DashboardState.fallbackTriedCodes.has(selectedWilayah.kode_adm4) &&
        DashboardState.fallbackPendingCode !== selectedWilayah.kode_adm4
      ) {
        fetchDesaFallback_(selectedWilayah);
      }
    }
  }

  DashboardState.rows = filtered;
  DashboardState.mapSourceRows = filterLocalRows(Object.assign({}, DashboardState.filters, { status_cuaca: 'all' }));

  renderDashboardSummary_(summarizeLocalRows(filtered));
  renderDashboardDayStrip_(tanggalList, DashboardState.filters.tanggal, selectedWilayah, villageMissingInCache);
  renderDashboardHourlyStrip_(filtered, selectedWilayah, villageMissingInCache);
  renderMap();
}

function renderDashboardSkeleton_() {
  const dayStrip = document.getElementById('dash-day-strip');
  const hourStrip = document.getElementById('dash-hourly-strip');
  if (dayStrip) {
    dayStrip.innerHTML =
      '<div class="day-card"><div class="skeleton-bar mb-2" style="width:70%;"></div><div class="skeleton-bar" style="width:50%;"></div></div>' +
      '<div class="day-card"><div class="skeleton-bar mb-2" style="width:70%;"></div><div class="skeleton-bar" style="width:50%;"></div></div>' +
      '<div class="day-card"><div class="skeleton-bar mb-2" style="width:70%;"></div><div class="skeleton-bar" style="width:50%;"></div></div>';
  }
  if (hourStrip) {
    let html = '';
    for (let i = 0; i < 6; i++) {
      html += '<div class="hour-card"><div class="skeleton-bar mb-2"></div><div class="skeleton-bar mb-2" style="height:28px;"></div><div class="skeleton-bar"></div></div>';
    }
    hourStrip.innerHTML = html;
  }
}

function renderDashboardSummary_(summary) {
  const t = document.getElementById('dash-stat-total');
  if (!t) return;
  t.textContent = String(summary.total || 0);
  document.getElementById('dash-stat-normal').textContent = String(summary.normal || 0);
  document.getElementById('dash-stat-waspada').textContent = String(summary.waspada || 0);
  document.getElementById('dash-stat-siaga').textContent = String(summary.siaga || 0);
  document.getElementById('dash-stat-kec').textContent = (summary.kec_count || 0) + ' kecamatan';
}

function getActiveVillageMarkers_(rows) {
  const villageMap = {};
  const rank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.lat == null || r.lng == null) continue;
    const existing = villageMap[r.kode_adm4];
    if (!existing || (rank[r.status_cuaca] || 0) >= (rank[existing.status_cuaca] || 0)) {
      villageMap[r.kode_adm4] = r;
    }
  }
  const order = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
  return Object.keys(villageMap).map(function (k) {
    return villageMap[k];
  }).sort(function (a, b) {
    return (order[a.status_cuaca] || 0) - (order[b.status_cuaca] || 0);
  });
}

function isStatusLayerActive_(statusCuaca) {
  if (statusCuaca === 'Siaga/Ekstrem') return Boolean(DashboardState.mapLayerActive.siaga);
  if (statusCuaca === 'Waspada Hujan') return Boolean(DashboardState.mapLayerActive.waspada);
  return Boolean(DashboardState.mapLayerActive.normal);
}

function getActiveMapExportRows_() {
  return (DashboardState.mapSourceRows || []).filter(function (r) {
    return isStatusLayerActive_(r.status_cuaca);
  });
}

function renderMap() {
  if (!DashboardState.map || !DashboardState.layerNormal) return;
  DashboardState.layerNormal.clearLayers();
  DashboardState.layerWaspada.clearLayers();
  DashboardState.layerSiaga.clearLayers();

  const sourceRows = DashboardState.mapSourceRows || [];
  const allVillageMarkers = getActiveVillageMarkers_(sourceRows);
  const visibleMarkers = [];
  const bounds = [];

  for (let i = 0; i < allVillageMarkers.length; i++) {
    const r = allVillageMarkers[i];
    if (!isStatusLayerActive_(r.status_cuaca)) continue;
    visibleMarkers.push(r);

    const isSiaga = r.status_cuaca === 'Siaga/Ekstrem';
    const isWaspada = r.status_cuaca === 'Waspada Hujan';
    const color = isSiaga ? '#dc2626' : (isWaspada ? '#d97706' : '#059669');
    const radius = isSiaga ? 9 : (isWaspada ? 7.5 : 5.5);
    const pane = isSiaga ? 'paneSiaga' : (isWaspada ? 'paneWaspada' : 'paneNormal');
    const layerTarget = isSiaga
      ? DashboardState.layerSiaga
      : (isWaspada ? DashboardState.layerWaspada : DashboardState.layerNormal);

    const marker = L.circleMarker([r.lat, r.lng], {
      pane: pane,
      radius: radius,
      color: '#ffffff',
      weight: isSiaga || isWaspada ? 1.8 : 1.1,
      fillColor: color,
      fillOpacity: isSiaga || isWaspada ? 0.94 : 0.78
    });
    marker.on('click', function () {
      selectMapVillageHourly_(r);
    });
    marker.addTo(layerTarget);
    bounds.push([r.lat, r.lng]);
  }
  DashboardState.visibleVillageMarkers = visibleMarkers;

  const infoEl = document.getElementById('dash-map-info');
  const hiddenCount = allVillageMarkers.length - visibleMarkers.length;
  if (bounds.length > 0 && !DashboardState.userGps) {
    DashboardState.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    if (infoEl) {
      infoEl.textContent = 'Menampilkan ' + bounds.length + ' titik desa/kelurahan' +
        (hiddenCount > 0 ? ' (' + hiddenCount + ' titik disembunyikan oleh toggle legenda).' : '.');
    }
  } else if (bounds.length > 0 && DashboardState.userGps) {
    if (infoEl) infoEl.textContent = 'Menampilkan ' + bounds.length + ' titik desa/kelurahan di sekitar lokasi GPS Anda.';
  } else {
    const sel = getSelectedWilayah_();
    if (sel && sel.lat != null && sel.lng != null) {
      DashboardState.map.setView([sel.lat, sel.lng], 13);
    } else if (!DashboardState.userGps) {
      DashboardState.map.setView([-4.12, 104.58], 10);
    }
    if (infoEl) {
      infoEl.textContent = allVillageMarkers.length > 0
        ? 'Tidak ada titik pada lapisan legenda yang sedang aktif.'
        : (sourceRows.length === 0 ? 'Belum ada data prakiraan cuaca untuk filter ini.' : 'Data ditemukan tetapi koordinat lat/lng belum lengkap.');
    }
  }
  setTimeout(refreshDashboardMapSize, 100);
}

function renderDashboardMapMarkers_() {
  renderMap();
}

function selectMapVillageHourly_(r) {
  DashboardState.clickedHourlyVillage = {
    kecamatan: resolveKecName(r.kecamatan, r.kode_adm4),
    desa_kelurahan: r.desa_kelurahan || '',
    kode_adm4: r.kode_adm4 || ''
  };
  renderDashboardHourlyStrip_(DashboardState.mapSourceRows || DashboardState.rows, DashboardState.clickedHourlyVillage, false);
  const hourlyCard = document.getElementById('dash-hourly-card');
  if (hourlyCard) {
    hourlyCard.classList.remove('is-updated');
    void hourlyCard.offsetWidth;
    hourlyCard.classList.add('is-updated');
  }
}

function focusHourlyDesa(kec, desa, kodeAdm4) {
  DashboardState.clickedHourlyVillage = {
    kecamatan: kec || '',
    desa_kelurahan: desa || '',
    kode_adm4: kodeAdm4 || ''
  };
  renderDashboardHourlyStrip_(DashboardState.mapSourceRows || DashboardState.rows, DashboardState.clickedHourlyVillage, false);
}

function buildMissingDesaHtml_(wilayah) {
  const code = wilayah.kode_adm4;
  if (DashboardState.fallbackPendingCode === code) {
    return '<div class="alert alert-info py-2 px-3 small mb-0 d-flex align-items-center gap-2">' +
      '<span class="spinner-border spinner-border-sm"></span>' +
      '<span>Data desa <strong>' + escapeHtml(wilayah.desa_kelurahan) + '</strong> (' + escapeHtml(code) + ') belum ada di Cache_Cuaca — mengambil langsung dari API BMKG...</span>' +
    '</div>';
  }
  const errMsg = DashboardState.fallbackErrors[code] || '';
  return '<div class="alert alert-warning py-2 px-3 small mb-0 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
    '<span>Data desa <strong>' + escapeHtml(wilayah.desa_kelurahan) + '</strong> (Kec. ' + escapeHtml(wilayah.kecamatan) + ', <code>' + escapeHtml(code) + '</code>) tidak tersedia di Cache_Cuaca.' +
    (errMsg ? ' <br><span class="text-danger">Detail: ' + escapeHtml(errMsg) + '</span>' : '') +
    '</span>' +
    '<button type="button" class="btn btn-sm btn-warning rounded-pill fw-semibold" onclick="retryDesaFallback(\'' + escapeHtml(code) + '\')">Coba Tarik BMKG Lagi</button>' +
  '</div>';
}

function renderDashboardDayStrip_(tanggalList, activeTanggal, selectedWilayah, villageMissingInCache) {
  const strip = document.getElementById('dash-day-strip');
  const label = document.getElementById('dash-active-date-label');
  if (!strip) return;
  if (label) label.textContent = activeTanggal ? formatTanggalIndo(activeTanggal) : 'Tidak ada tanggal';

  if (tanggalList.length === 0 || villageMissingInCache) {
    strip.innerHTML = selectedWilayah
      ? buildMissingDesaHtml_(selectedWilayah)
      : '<div class="small text-muted py-2">Belum ada jadwal prakiraan tersimpan di Cache_Cuaca.</div>';
    return;
  }

  let html = '';
  const maxDays = Math.min(tanggalList.length, 3);
  for (let i = 0; i < maxDays; i++) {
    const tgl = tanggalList[i];
    const lbl = formatDayCardLabel(tgl);
    const activeCls = tgl === activeTanggal ? 'active' : '';
    html +=
      '<button type="button" class="day-card ' + activeCls + '" onclick="selectDashboardDate(\'' + escapeHtml(tgl) + '\')">' +
        '<span>' + escapeHtml(lbl.top) + '</span>' +
      '</button>';
  }
  strip.innerHTML = html;
}

function getBmkgHourlyCategory_(h) {
  const code = Number(h.cuaca_kode);
  const name = String(h.cuaca_nama || '').toLowerCase();
  const status = String(h.status_cuaca || '');

  if (code === 95 || code === 96 || code === 97 || name.indexOf('petir') !== -1 || name.indexOf('badai') !== -1) {
    return {
      cardCls: 'hc-hujan-petir',
      badgeCls: 'hour-cat-hujan-petir',
      badgeLabel: 'Siaga/Ekstrem',
      iconCls: 'bi-cloud-lightning-rain-fill',
      iconColor: '#dc2626'
    };
  }
  if (code === 61 || code === 62 || code === 63 || name.indexOf('hujan lebat') !== -1 || name.indexOf('hujan sedang') !== -1 || (status === 'Siaga/Ekstrem' && name.indexOf('hujan') !== -1)) {
    return {
      cardCls: 'hc-hujan-lebat',
      badgeCls: 'hour-cat-hujan-lebat',
      badgeLabel: status === 'Siaga/Ekstrem' ? 'Siaga' : 'Waspada',
      iconCls: 'bi-cloud-rain-heavy-fill',
      iconColor: '#ea580c'
    };
  }
  if (code === 60 || name.indexOf('gerimis') !== -1 || name.indexOf('hujan ringan') !== -1 || name.indexOf('hujan') !== -1 || status === 'Waspada Hujan') {
    return {
      cardCls: 'hc-hujan-ringan',
      badgeCls: 'hour-cat-hujan-ringan',
      badgeLabel: 'Waspada',
      iconCls: 'bi-cloud-drizzle-fill',
      iconColor: '#0284c7'
    };
  }
  if (code === 3 || code === 4 || name.indexOf('berawan tebal') !== -1 || name === 'berawan' || name.indexOf('kabut') !== -1 || name.indexOf('asap') !== -1) {
    return {
      cardCls: 'hc-berawan',
      badgeCls: 'hour-cat-berawan',
      badgeLabel: 'Berawan',
      iconCls: 'bi-clouds-fill',
      iconColor: '#64748b'
    };
  }
  if (code === 1 || code === 2 || name.indexOf('cerah berawan') !== -1) {
    return {
      cardCls: 'hc-cerah-berawan',
      badgeCls: 'hour-cat-cerah-berawan',
      badgeLabel: 'Cerah Berawan',
      iconCls: 'bi-cloud-sun-fill',
      iconColor: '#f59e0b'
    };
  }
  if (code === 0 || name.indexOf('cerah') !== -1) {
    return {
      cardCls: 'hc-cerah',
      badgeCls: 'hour-cat-cerah',
      badgeLabel: 'Cerah',
      iconCls: 'bi-sun-fill',
      iconColor: '#eab308'
    };
  }
  const fallback = getWeatherIcon(h.cuaca_nama, h.status_cuaca);
  return {
    cardCls: 'hc-berawan',
    badgeCls: 'hour-cat-berawan',
    badgeLabel: 'Normal',
    iconCls: fallback.cls,
    iconColor: fallback.color
  };
}

function selectDashboardDate(tgl) {
  DashboardState.filters.tanggal = tgl;
  renderDashboardFromCache();
}

function renderDashboardHourlyStrip_(rows, selectedWilayah, villageMissingInCache) {
  const strip = document.getElementById('dash-hourly-strip');
  const titleEl = document.getElementById('dash-hourly-title');
  const sub = document.getElementById('dash-hourly-subtitle');
  const badgeEl = document.getElementById('dash-hourly-badge');
  if (!strip) return;

  const activeTanggal = DashboardState.filters.tanggal;
  const clicked = DashboardState.clickedHourlyVillage;
  const poolForPick = (clicked && DashboardState.mapSourceRows && DashboardState.mapSourceRows.length > 0)
    ? DashboardState.mapSourceRows
    : (rows && rows.length > 0 ? rows : (DashboardState.mapSourceRows || []));

  if (poolForPick.length === 0) {
    if (titleEl) titleEl.innerHTML = '<i class="bi bi-clock-history text-primary me-1"></i>Prakiraan Per Jam (WIB)';
    if (badgeEl) badgeEl.textContent = 'Tidak Ada Data';
    if (selectedWilayah && villageMissingInCache) {
      strip.innerHTML = buildMissingDesaHtml_(selectedWilayah);
      if (sub) sub.textContent = selectedWilayah.desa_kelurahan + ' — Kec. ' + selectedWilayah.kecamatan + ' (' + selectedWilayah.kode_adm4 + ')';
    } else if (selectedWilayah) {
      strip.innerHTML = '<div class="small text-muted py-2">Tidak ada data per jam untuk kombinasi filter saat ini (coba set Tanggal/Slot/Status/Durasi ke Semua).</div>';
      if (sub) sub.textContent = selectedWilayah.desa_kelurahan + ' — Kec. ' + selectedWilayah.kecamatan + ' (' + selectedWilayah.kode_adm4 + ')';
    } else {
      strip.innerHTML = '<div class="small text-muted py-2">Tidak ada data per jam untuk filter saat ini.</div>';
      if (sub) sub.textContent = 'Tidak ada data';
    }
    return;
  }

  let targetKode = clicked ? clicked.kode_adm4 : DashboardState.filters.kode_adm4;
  let targetDesa = clicked ? clicked.desa_kelurahan : DashboardState.activeHourlyDesa;
  if (!targetKode && !targetDesa) {
    let pick = poolForPick[0];
    const rank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
    for (let i = 1; i < poolForPick.length; i++) {
      if ((rank[poolForPick[i].status_cuaca] || 0) > (rank[pick.status_cuaca] || 0)) {
        pick = poolForPick[i];
      }
    }
    targetKode = pick.kode_adm4;
    targetDesa = pick.desa_kelurahan;
  }

  const allSource = window.AppState.allWeatherRows || [];
  let hourly = allSource.filter(function (r) {
    if (activeTanggal && r.tanggal !== activeTanggal) return false;
    if (targetKode) return String(r.kode_adm4 || '').trim() === String(targetKode).trim();
    return normalizeNameKey(r.desa_kelurahan) === normalizeNameKey(targetDesa) || compactTextKey(r.desa_kelurahan) === compactTextKey(targetDesa);
  }).sort(function (a, b) {
    return a.jam_bmkg.localeCompare(b.jam_bmkg);
  });

  if (hourly.length === 0) {
    hourly = poolForPick.filter(function (r) {
      if (targetKode) return String(r.kode_adm4 || '').trim() === String(targetKode).trim();
      return normalizeNameKey(r.desa_kelurahan) === normalizeNameKey(targetDesa) || compactTextKey(r.desa_kelurahan) === compactTextKey(targetDesa);
    }).sort(function (a, b) {
      return a.jam_bmkg.localeCompare(b.jam_bmkg);
    });
  }

  const first = hourly[0] || poolForPick[0];
  if (titleEl) {
    const placeName = first.desa_kelurahan + (first.kecamatan ? ', Kec. ' + first.kecamatan : '');
    titleEl.innerHTML = '<i class="bi bi-clock-history text-primary me-1"></i>' + escapeHtml(placeName);
  }
  if (sub) {
    sub.textContent = 'Prakiraan Per Jam (WIB) · ' + formatTanggalIndo(activeTanggal);
  }
  if (badgeEl) {
    const hasNormal = hourly.some(function (x) { return x.status_cuaca === 'Normal'; });
    const hasAlert = hourly.some(function (x) { return x.status_cuaca !== 'Normal'; });
    if (hasNormal) {
      badgeEl.textContent = 'Semua Prakiraan';
    } else if (hasAlert) {
      badgeEl.textContent = 'Waspada & Ekstrem';
    } else {
      badgeEl.textContent = 'Semua Prakiraan';
    }
  }

  let html = '';
  for (let i = 0; i < hourly.length; i++) {
    const h = hourly[i];
    const cat = getBmkgHourlyCategory_(h);
    html +=
      '<div class="hour-card ' + cat.cardCls + '">' +
        '<div class="fw-semibold small">' + escapeHtml(h.jam_bmkg) + ' WIB</div>' +
        '<div class="my-2"><i class="bi ' + cat.iconCls + '" style="font-size:1.75rem;color:' + cat.iconColor + ';"></i></div>' +
        '<div class="fw-bold fs-5 lh-1 mb-1" style="font-variant-numeric:tabular-nums;">' + escapeHtml(h.suhu_c) + '°C</div>' +
        '<div class="small fw-semibold text-truncate mb-1" title="' + escapeHtml(h.cuaca_nama) + '">' + escapeHtml(h.cuaca_nama) + '</div>' +
        '<div class="text-muted" style="font-size:11.5px;"><i class="bi bi-droplet-fill text-info"></i> ' + escapeHtml(h.rh_persen) + '%</div>' +
        '<div class="text-muted" style="font-size:11.5px;"><i class="bi bi-wind"></i> ' + escapeHtml(h.angin_kmj) + ' km/j ' + escapeHtml(h.angin_arah || '') + '</div>' +
        '<div><span class="hour-cat-badge ' + cat.badgeCls + '">' + escapeHtml(cat.badgeLabel) + '</span></div>' +
        (Number(h.durasi_hujan_jam) > 0
          ? '<div class="mt-1 badge bg-dark-subtle text-dark" style="font-size:10.5px;">' + escapeHtml(h.durasi_hujan_jam) + ' jam</div>'
          : '') +
      '</div>';
  }
  strip.innerHTML = html;
}

function latLngToWorldPx_(lat, lng, zoom) {
  const scale = 256 * Math.pow(2, zoom);
  const sinLat = Math.sin(lat * Math.PI / 180);
  const x = ((lng + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x: x, y: y };
}

function loadCorsImage_(url) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(function () { resolve(null); }, 4500);
    img.onload = function () {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = function () {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function wrapCanvasLines_(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = current + ' ' + words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

async function captureDashboardMapDataUrl(options) {
  const opts = options || {};
  const map = DashboardState.map;
  let width = opts.width || 960;
  let height = opts.height || 520;
  let zoom = 10;
  let centerLat = -4.12;
  let centerLng = 104.58;
  let markers = Array.isArray(opts.markers) ? opts.markers : DashboardState.visibleVillageMarkers;

  if (map && !opts.overrideMarkersOnly) {
    const mapSize = map.getSize();
    if (mapSize && mapSize.x > 40 && mapSize.y > 40) {
      if (!opts.width) width = mapSize.x;
      if (!opts.height) height = mapSize.y;
    }
    zoom = map.getZoom();
    const c = map.getCenter();
    centerLat = c.lat;
    centerLng = c.lng;
  } else if (markers && markers.length > 0) {
    let minLat = markers[0].lat;
    let maxLat = markers[0].lat;
    let minLng = markers[0].lng;
    let maxLng = markers[0].lng;
    markers.forEach(function (m) {
      if (m.lat < minLat) minLat = m.lat;
      if (m.lat > maxLat) maxLat = m.lat;
      if (m.lng < minLng) minLng = m.lng;
      if (m.lng > maxLng) maxLng = m.lng;
    });
    centerLat = (minLat + maxLat) / 2;
    centerLng = (minLng + maxLng) / 2;
    for (let z = 12; z >= 8; z--) {
      const p1 = latLngToWorldPx_(maxLat, minLng, z);
      const p2 = latLngToWorldPx_(minLat, maxLng, z);
      if (Math.abs(p2.x - p1.x) < width * 0.8 && Math.abs(p2.y - p1.y) < height * 0.78) {
        zoom = z;
        break;
      }
    }
  }

  const padX = Math.max(12, Math.round(width * 0.03));
  const titleFontSize = Math.max(10, Math.min(14, Math.round(width * 0.03)));
  const subFontSize = Math.max(9, Math.min(12, Math.round(width * 0.025)));
  const titleLineH = Math.round(titleFontSize * 1.4);
  const subLineH = Math.round(subFontSize * 1.4);

  let titleLines = [];
  let subLines = [];
  let footerH = 0;

  if (opts.withFooter) {
    const measureCtx = document.createElement('canvas').getContext('2d');
    const maxTextW = Math.max(120, width - padX * 2);
    const kecTxt = DashboardState.filters.kecamatan === 'all' ? 'Semua Kecamatan' : ('Kec. ' + DashboardState.filters.kecamatan);
    const tglTxt = DashboardState.filters.tanggal ? formatTanggalIndo(DashboardState.filters.tanggal) : '-';
    measureCtx.font = 'bold ' + titleFontSize + 'px "Plus Jakarta Sans", sans-serif';
    titleLines = wrapCanvasLines_(measureCtx, 'Sistem Laporan Cuaca OKU Timur · ' + kecTxt + ' · ' + tglTxt, maxTextW);
    measureCtx.font = '500 ' + subFontSize + 'px "Plus Jakarta Sans", sans-serif';
    subLines = wrapCanvasLines_(measureCtx, 'Hijau: Normal | Kuning: Waspada Hujan | Merah: Siaga/Ekstrem | Sumber: BMKG & OSM', maxTextW);
    footerH = 12 + titleLines.length * titleLineH + 4 + subLines.length * subLineH + 10;
  }

  const dpr = opts.dpr || 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round((height + footerH) * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, width, height);

  const centerWorld = latLngToWorldPx_(centerLat, centerLng, zoom);
  const topLeftX = centerWorld.x - width / 2;
  const topLeftY = centerWorld.y - height / 2;
  const maxTileIdx = Math.pow(2, zoom) - 1;

  const minTx = Math.max(0, Math.floor(topLeftX / 256));
  const maxTx = Math.min(maxTileIdx, Math.floor((topLeftX + width) / 256));
  const minTy = Math.max(0, Math.floor(topLeftY / 256));
  const maxTy = Math.min(maxTileIdx, Math.floor((topLeftY + height) / 256));

  const basemapDef = BASEMAP_DEFS[DashboardState.activeBasemap] || BASEMAP_DEFS.osm;
  const subArr = basemapDef.subdomains ? basemapDef.subdomains.split('') : [''];
  const tilePromises = [];
  for (let tx = minTx; tx <= maxTx; tx++) {
    for (let ty = minTy; ty <= maxTy; ty++) {
      tilePromises.push((function (x, y) {
        const sub = subArr[Math.abs(x + y) % subArr.length] || '';
        const url = basemapDef.url
          .replace('{s}', sub)
          .replace('{z}', String(zoom))
          .replace('{x}', String(x))
          .replace('{y}', String(y))
          .replace('{r}', '');
        return loadCorsImage_(url).then(function (img) {
          return { x: x, y: y, img: img };
        });
      })(tx, ty));
    }
  }

  const tiles = await Promise.all(tilePromises);
  let loadedTiles = 0;
  tiles.forEach(function (t) {
    if (!t.img) return;
    loadedTiles++;
    const drawX = Math.floor(t.x * 256 - topLeftX);
    const drawY = Math.floor(t.y * 256 - topLeftY);
    ctx.drawImage(t.img, drawX, drawY, 256, 256);
  });

  if (loadedTiles === 0) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < width; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();

  if (DashboardState.batasVisible && DashboardState.batasGeoJson && Array.isArray(DashboardState.batasGeoJson.features)) {
    const isDark = DashboardState.activeBasemap === 'dark';
    const strokeCol = isDark ? '#93c5fd' : '#1e3a8a';
    const drawRing = function (ring) {
      if (!Array.isArray(ring) || ring.length < 2) return;
      ctx.beginPath();
      for (let k = 0; k < ring.length; k++) {
        const pt = latLngToWorldPx_(ring[k][1], ring[k][0], zoom);
        const rx = pt.x - topLeftX;
        const ry = pt.y - topLeftY;
        if (k === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
    };
    DashboardState.batasGeoJson.features.forEach(function (feat) {
      const g = feat.geometry;
      if (!g || !g.coordinates) return;
      const isKab = feat.properties && feat.properties.tipe === 'kabupaten';
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = isKab ? 2.2 : 1.5;
      ctx.globalAlpha = isKab ? 0.85 : 0.72;
      ctx.setLineDash(isKab ? [] : [4, 3]);
      if (g.type === 'Polygon') {
        g.coordinates.forEach(drawRing);
      } else if (g.type === 'MultiPolygon') {
        g.coordinates.forEach(function (poly) {
          poly.forEach(drawRing);
        });
      }
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  (markers || []).forEach(function (r) {
    if (r.lat == null || r.lng == null) return;
    const wp = latLngToWorldPx_(Number(r.lat), Number(r.lng), zoom);
    const px = wp.x - topLeftX;
    const py = wp.y - topLeftY;
    if (px < -20 || px > width + 20 || py < -20 || py > height + 20) return;
    const isSiaga = r.status_cuaca === 'Siaga/Ekstrem';
    const isWaspada = r.status_cuaca === 'Waspada Hujan';
    const color = isSiaga ? '#dc2626' : (isWaspada ? '#d97706' : '#059669');
    const radius = isSiaga ? 9 : (isWaspada ? 7.5 : 6);
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  });

  if (DashboardState.userGps) {
    const gwp = latLngToWorldPx_(DashboardState.userGps.lat, DashboardState.userGps.lng, zoom);
    const gx = gwp.x - topLeftX;
    const gy = gwp.y - topLeftY;
    ctx.beginPath();
    ctx.arc(gx, gy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#2563eb';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  ctx.restore();

  if (opts.withFooter) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, height, width, footerH);
    let ty = height + 10 + titleFontSize;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + titleFontSize + 'px "Plus Jakarta Sans", sans-serif';
    titleLines.forEach(function (line) {
      ctx.fillText(line, padX, ty);
      ty += titleLineH;
    });
    ty += 2;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 ' + subFontSize + 'px "Plus Jakarta Sans", sans-serif';
    subLines.forEach(function (line) {
      ctx.fillText(line, padX, ty);
      ty += subLineH;
    });
  }

  return canvas.toDataURL('image/png');
}

function escapeCsvCell_(val) {
  const s = String(val == null ? '' : val);
  if (/[;"\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function triggerBlobDownload_(content, mimeType, fileName) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function downloadDashboardCsv_() {
  const rows = getActiveMapExportRows_();
  if (rows.length === 0) {
    showToast('Tidak ada data aktif untuk diekspor ke CSV.', 'warning');
    return;
  }
  const header = ['No', 'Kecamatan', 'Desa', 'Kode_ADM4', 'Latitude', 'Longitude', 'Tanggal', 'Jam', 'Slot', 'Cuaca', 'Suhu_C', 'RH_Persen', 'Angin_kmj', 'Status'];
  const lines = [header.join(';')];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const kecName = resolveKecName(r.kecamatan, r.kode_adm4);
    lines.push([
      i + 1,
      kecName,
      r.desa_kelurahan,
      r.kode_adm4,
      r.lat != null ? r.lat : '',
      r.lng != null ? r.lng : '',
      r.tanggal,
      r.jam_bmkg,
      r.slot_waktu,
      r.cuaca_nama,
      r.suhu_c,
      r.rh_persen,
      r.angin_kmj,
      r.status_cuaca
    ].map(escapeCsvCell_).join(';'));
  }
  const tgl = DashboardState.filters.tanggal || getTodayIsoWib();
  triggerBlobDownload_('\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8;', 'Koordinat_Cuaca_OKUT_' + tgl + '.csv');
  showToast('CSV berhasil diunduh (' + rows.length + ' baris).', 'success');
}

function downloadDashboardGeoJson_() {
  const rows = getActiveMapExportRows_().filter(function (r) {
    return r.lat != null && r.lng != null && isFinite(Number(r.lat)) && isFinite(Number(r.lng));
  });
  if (rows.length === 0) {
    showToast('Tidak ada titik berkoordinat aktif untuk diekspor ke GeoJSON.', 'warning');
    return;
  }
  const features = rows.map(function (r, idx) {
    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [Number(r.lng), Number(r.lat)]
      },
      properties: {
        no: idx + 1,
        kecamatan: resolveKecName(r.kecamatan, r.kode_adm4),
        desa: r.desa_kelurahan,
        kode_adm4: r.kode_adm4,
        tanggal: r.tanggal,
        jam: r.jam_bmkg,
        slot: r.slot_waktu,
        cuaca: r.cuaca_nama,
        durasi_hujan_jam: Number(r.durasi_hujan_jam) || 0,
        rentang_hujan: r.rentang_hujan || '-',
        suhu_c: Number(r.suhu_c) || 0,
        rh_persen: Number(r.rh_persen) || 0,
        angin_kmj: Number(r.angin_kmj) || 0,
        angin_arah: r.angin_arah || '',
        status: r.status_cuaca
      }
    };
  });
  const geojson = {
    type: 'FeatureCollection',
    name: 'SI_CUACA_OKUT',
    crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } },
    features: features
  };
  const tgl = DashboardState.filters.tanggal || getTodayIsoWib();
  triggerBlobDownload_(JSON.stringify(geojson, null, 2), 'application/geo+json;charset=utf-8;', 'Spasial_Cuaca_OKUT_' + tgl + '.geojson');
  showToast('GeoJSON berhasil diunduh (' + features.length + ' titik).', 'success');
}

async function downloadDashboardMapPng_() {
  const btn = document.getElementById('dash-btn-download-map');
  if (btn) btn.disabled = true;
  try {
    setBusy(true, 'Menyiapkan tangkapan peta PNG...');
    const dataUrl = await captureDashboardMapDataUrl({ withFooter: true, dpr: 2 });
    const a = document.createElement('a');
    a.href = dataUrl;
    const tgl = DashboardState.filters.tanggal || getTodayIsoWib();
    a.download = 'Peta_Cuaca_OKUT_' + tgl + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Peta berhasil diunduh sebagai PNG.', 'success');
  } catch (err) {
    showToast('Gagal menangkap peta: ' + err.message, 'error');
  } finally {
    setBusy(false);
    if (btn) btn.disabled = false;
  }
}

window.captureDashboardMapDataUrl = captureDashboardMapDataUrl;
