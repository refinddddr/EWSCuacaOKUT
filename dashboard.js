const DashboardState = {
  map: null,
  markersLayer: null,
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
  rows: [],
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

    '<div class="panel-card p-3 mb-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div class="fw-bold small text-uppercase text-secondary"><i class="bi bi-funnel me-1"></i>Filter Berlapis</div>' +
        '<div class="d-flex flex-wrap gap-2">' +
          '<button id="dash-btn-gps" type="button" class="btn btn-sm btn-outline-success rounded-pill fw-semibold"><i class="bi bi-crosshair me-1"></i>Lokasi Saya (GPS)</button>' +
          '<button id="dash-btn-reset" type="button" class="btn btn-sm btn-outline-secondary rounded-pill"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset</button>' +
          '<button id="dash-btn-refresh" type="button" class="btn btn-sm btn-primary rounded-pill"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang Server</button>' +
        '</div>' +
      '</div>' +
      '<div class="row g-2">' +
        '<div class="col-12 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Kecamatan</label>' +
          '<select id="dash-filter-kec" data-picker="1" data-picker-title="Pilih Kecamatan" data-picker-search="1" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan</option></select>' +
        '</div>' +
        '<div class="col-12 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Desa / Kelurahan</label>' +
          '<select id="dash-filter-desa" data-picker="1" data-picker-title="Pilih Desa / Kelurahan" data-picker-search="1" class="form-select form-select-sm rounded-3"><option value="all">Semua Desa/Kelurahan</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-4 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Slot Waktu</label>' +
          '<select id="dash-filter-slot" data-picker="1" data-picker-title="Pilih Slot Waktu" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Slot</option>' +
            '<option value="Pagi">Pagi (06–11)</option>' +
            '<option value="Siang">Siang (12–15)</option>' +
            '<option value="Petang">Petang (16–18)</option>' +
            '<option value="Malam">Malam (19–05)</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-6 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Kategori Cuaca</label>' +
          '<select id="dash-filter-status" data-picker="1" data-picker-title="Pilih Kategori Cuaca" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Status</option>' +
            '<option value="Normal">Normal</option>' +
            '<option value="Waspada Hujan">Waspada Hujan</option>' +
            '<option value="Siaga/Ekstrem">Siaga/Ekstrem</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-12 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Durasi Hujan</label>' +
          '<select id="dash-filter-durasi" data-picker="1" data-picker-title="Pilih Durasi Hujan" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Durasi</option>' +
            '<option value="1-2">1–2 jam</option>' +
            '<option value="3-5">3–5 jam</option>' +
            '<option value="6+">≥ 6 jam</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="panel-card p-3 mb-3">' +
      '<div class="d-flex align-items-center justify-content-between mb-2">' +
        '<div class="fw-bold"><i class="bi bi-calendar3 text-primary me-1"></i>Prakiraan Harian</div>' +
        '<span id="dash-active-date-label" class="small text-muted fw-semibold"></span>' +
      '</div>' +
      '<div id="dash-day-strip" class="h-scroll"></div>' +
    '</div>' +

    '<div class="panel-card p-3 mb-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div>' +
          '<div class="fw-bold"><i class="bi bi-clock-history text-primary me-1"></i>Prakiraan Per Jam (WIB)</div>' +
          '<div id="dash-hourly-subtitle" class="small text-muted">Menampilkan data per jam BMKG</div>' +
        '</div>' +
        '<span class="badge rounded-pill bg-light text-secondary border small">Highlight otomatis Waspada &amp; Ekstrem</span>' +
      '</div>' +
      '<div id="dash-hourly-strip" class="h-scroll"></div>' +
    '</div>' +

    '<div class="panel-card p-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div class="fw-bold"><i class="bi bi-map-fill text-primary me-1"></i>Peta Sebaran Peringatan Dini Cuaca OKU Timur</div>' +
        '<div class="d-flex flex-wrap align-items-center gap-2 small">' +
          '<span class="badge-status badge-normal"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Normal</span>' +
          '<span class="badge-status badge-waspada"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Waspada Hujan</span>' +
          '<span class="badge-status badge-siaga"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Siaga/Ekstrem</span>' +
          '<button id="dash-btn-download-map" type="button" class="btn btn-sm btn-dark rounded-pill px-3 fw-semibold">' +
            '<i class="bi bi-download me-1"></i>Unduh Peta' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div id="dashboard-map"></div>' +
      '<div id="dash-map-info" class="small text-muted mt-2">Menampilkan marker sesuai filter aktif.</div>' +
    '</div>';

  initDashboardMap_();
  bindDashboardEvents_();
  if (typeof enhanceGlassSelects === 'function') enhanceGlassSelects(container);
  renderDashboardFromCache();
}

function initDashboardMap_() {
  const mapEl = document.getElementById('dashboard-map');
  if (!mapEl || DashboardState.map) return;
  DashboardState.map = L.map('dashboard-map', {
    preferCanvas: true,
    zoomControl: true
  }).setView([-4.12, 104.58], 10);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
    crossOrigin: 'anonymous'
  }).addTo(DashboardState.map);

  DashboardState.markersLayer = L.layerGroup().addTo(DashboardState.map);
  DashboardState.gpsLayer = L.layerGroup().addTo(DashboardState.map);
}

function refreshDashboardMapSize() {
  if (DashboardState.map) {
    DashboardState.map.invalidateSize();
  }
}

function bindDashboardEvents_() {
  const kecEl = document.getElementById('dash-filter-kec');
  const desaEl = document.getElementById('dash-filter-desa');
  const slotEl = document.getElementById('dash-filter-slot');
  const statusEl = document.getElementById('dash-filter-status');
  const durasiEl = document.getElementById('dash-filter-durasi');

  kecEl.addEventListener('change', function () {
    DashboardState.filters.kecamatan = kecEl.value;
    DashboardState.filters.desa_kelurahan = 'all';
    DashboardState.filters.kode_adm4 = '';
    DashboardState.activeHourlyDesa = '';
    populateDashboardDesaOptions_();
    renderDashboardFromCache();
  });

  desaEl.addEventListener('change', function () {
    DashboardState.filters.desa_kelurahan = desaEl.value;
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
    renderDashboardFromCache();
  });

  slotEl.addEventListener('change', function () {
    DashboardState.filters.slot_waktu = slotEl.value;
    renderDashboardFromCache();
  });

  statusEl.addEventListener('change', function () {
    DashboardState.filters.status_cuaca = statusEl.value;
    renderDashboardFromCache();
  });

  durasiEl.addEventListener('change', function () {
    DashboardState.filters.durasi_filter = durasiEl.value;
    renderDashboardFromCache();
  });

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
    DashboardState.activeHourlyDesa = '';
    DashboardState.userGps = null;
    if (DashboardState.gpsLayer) DashboardState.gpsLayer.clearLayers();
    kecEl.value = 'all';
    populateDashboardDesaOptions_();
    desaEl.value = 'all';
    slotEl.value = 'all';
    statusEl.value = 'all';
    durasiEl.value = 'all';
    if (typeof syncAllGlassSelectTriggers === 'function') syncAllGlassSelectTriggers(document.getElementById('tab-dashboard'));
    renderDashboardFromCache();
  });

  document.getElementById('dash-btn-refresh').addEventListener('click', function () {
    DashboardState.fallbackTriedCodes.clear();
    DashboardState.fallbackErrors = {};
    fetchBootstrapData(true).then(function () {
      showToast('Data berhasil diperbarui dari server.', 'success');
    }).catch(function () { return; });
  });

  document.getElementById('dash-btn-download-map').addEventListener('click', downloadDashboardMapPng_);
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

  renderDashboardSummary_(summarizeLocalRows(filtered));
  renderDashboardDayStrip_(tanggalList, DashboardState.filters.tanggal, selectedWilayah, villageMissingInCache);
  renderDashboardHourlyStrip_(filtered, selectedWilayah, villageMissingInCache);
  renderDashboardMapMarkers_(filtered);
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

function renderDashboardMapMarkers_(rows) {
  if (!DashboardState.map || !DashboardState.markersLayer) return;
  DashboardState.markersLayer.clearLayers();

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

  const keys = Object.keys(villageMap);
  const bounds = [];
  const markersArr = [];
  for (let i = 0; i < keys.length; i++) {
    const r = villageMap[keys[i]];
    markersArr.push(r);
    const color = r.status_cuaca === 'Siaga/Ekstrem'
      ? '#dc2626'
      : (r.status_cuaca === 'Waspada Hujan' ? '#d97706' : '#059669');
    const radius = r.status_cuaca === 'Siaga/Ekstrem' ? 9 : (r.status_cuaca === 'Waspada Hujan' ? 7 : 6);
    const marker = L.circleMarker([r.lat, r.lng], {
      radius: radius,
      color: '#ffffff',
      weight: 1.5,
      fillColor: color,
      fillOpacity: 0.92
    });
    const popupHtml =
      '<div style="min-width:200px;font-size:0.82rem;">' +
        '<div class="fw-bold">' + escapeHtml(r.desa_kelurahan) + '</div>' +
        '<div class="text-muted mb-1">Kec. ' + escapeHtml(r.kecamatan) + ' · ' + escapeHtml(r.kode_adm4) + '</div>' +
        '<div class="mb-1">' + statusBadgeHtml(r.status_cuaca) + '</div>' +
        '<div><strong>Cuaca:</strong> ' + escapeHtml(r.cuaca_nama) + ' (' + escapeHtml(r.jam_bmkg) + ' WIB)</div>' +
        '<div><strong>Hujan Berturut:</strong> ' + durasiText(r) + '</div>' +
        '<div><strong>Suhu/RH/Angin:</strong> ' + escapeHtml(r.suhu_c) + '°C · ' + escapeHtml(r.rh_persen) + '% · ' + escapeHtml(r.angin_kmj) + ' km/j</div>' +
        '<button type="button" class="btn btn-sm btn-primary rounded-pill w-100 mt-2" onclick="focusHourlyDesa(decodeURIComponent(\'' + encodeURIComponent(r.kecamatan || '') + '\'),decodeURIComponent(\'' + encodeURIComponent(r.desa_kelurahan || '') + '\'),decodeURIComponent(\'' + encodeURIComponent(r.kode_adm4 || '') + '\'))">Lihat Per Jam Desa Ini</button>' +
      '</div>';
    marker.bindPopup(popupHtml);
    marker.addTo(DashboardState.markersLayer);
    bounds.push([r.lat, r.lng]);
  }
  DashboardState.visibleVillageMarkers = markersArr;

  const infoEl = document.getElementById('dash-map-info');
  if (bounds.length > 0 && !DashboardState.userGps) {
    DashboardState.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    if (infoEl) infoEl.textContent = 'Menampilkan ' + bounds.length + ' titik desa/kelurahan sesuai filter aktif.';
  } else if (bounds.length > 0 && DashboardState.userGps) {
    if (infoEl) infoEl.textContent = 'Menampilkan ' + bounds.length + ' titik desa/kelurahan di sekitar lokasi GPS Anda.';
  } else {
    const sel = getSelectedWilayah_();
    if (sel && sel.lat != null && sel.lng != null) {
      DashboardState.map.setView([sel.lat, sel.lng], 13);
    } else if (!DashboardState.userGps) {
      DashboardState.map.setView([-4.12, 104.58], 10);
    }
    if (infoEl) infoEl.textContent = rows.length === 0
      ? 'Belum ada data prakiraan cuaca untuk filter ini.'
      : 'Data ditemukan tetapi koordinat lat/lng belum lengkap.';
  }
  setTimeout(refreshDashboardMapSize, 100);
}

function focusHourlyDesa(kec, desa, kodeAdm4) {
  DashboardState.activeHourlyDesa = desa;
  DashboardState.filters.kecamatan = kec;
  DashboardState.filters.desa_kelurahan = desa;
  DashboardState.filters.kode_adm4 = kodeAdm4 || '';
  renderDashboardFromCache();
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
  for (let i = 0; i < tanggalList.length; i++) {
    const tgl = tanggalList[i];
    const lbl = formatDayCardLabel(tgl);
    const activeCls = tgl === activeTanggal ? 'active' : '';
    html +=
      '<button type="button" class="day-card ' + activeCls + '" onclick="selectDashboardDate(\'' + escapeHtml(tgl) + '\')">' +
        '<div class="fw-bold small">' + escapeHtml(lbl.top) + '</div>' +
        '<div class="text-muted" style="font-size:0.75rem;">' + escapeHtml(lbl.sub) + '</div>' +
        '<div class="mt-2 small fw-semibold text-primary"><i class="bi bi-cloud-sun me-1"></i>Lihat</div>' +
      '</button>';
  }
  strip.innerHTML = html;
}

function selectDashboardDate(tgl) {
  DashboardState.filters.tanggal = tgl;
  renderDashboardFromCache();
}

function renderDashboardHourlyStrip_(rows, selectedWilayah, villageMissingInCache) {
  const strip = document.getElementById('dash-hourly-strip');
  const sub = document.getElementById('dash-hourly-subtitle');
  if (!strip) return;

  if (rows.length === 0) {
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

  let targetKode = DashboardState.filters.kode_adm4;
  let targetDesa = DashboardState.activeHourlyDesa;
  if (!targetKode && !targetDesa) {
    let pick = rows[0];
    const rank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
    for (let i = 1; i < rows.length; i++) {
      if ((rank[rows[i].status_cuaca] || 0) > (rank[pick.status_cuaca] || 0)) {
        pick = rows[i];
      }
    }
    targetKode = pick.kode_adm4;
    targetDesa = pick.desa_kelurahan;
  }

  const hourly = rows.filter(function (r) {
    if (targetKode) return r.kode_adm4 === targetKode;
    return normalizeNameKey(r.desa_kelurahan) === normalizeNameKey(targetDesa) || compactTextKey(r.desa_kelurahan) === compactTextKey(targetDesa);
  }).sort(function (a, b) {
    return a.jam_bmkg.localeCompare(b.jam_bmkg);
  });

  if (sub) {
    const first = hourly[0] || rows[0];
    sub.textContent = first.desa_kelurahan + (first.kecamatan ? ' — Kec. ' + first.kecamatan : '') + ' (' + formatTanggalIndo(DashboardState.filters.tanggal) + ')';
  }

  let html = '';
  for (let i = 0; i < hourly.length; i++) {
    const h = hourly[i];
    const icon = getWeatherIcon(h.cuaca_nama, h.status_cuaca);
    const alertCls = h.status_cuaca === 'Siaga/Ekstrem'
      ? 'is-siaga'
      : (h.status_cuaca === 'Waspada Hujan' ? 'is-waspada' : '');
    html +=
      '<div class="hour-card ' + alertCls + '">' +
        '<div class="fw-bold small">' + escapeHtml(h.jam_bmkg) + ' WIB</div>' +
        '<div class="my-2"><i class="bi ' + icon.cls + '" style="font-size:1.7rem;color:' + icon.color + ';"></i></div>' +
        '<div class="fw-extrabold fs-5 lh-1 mb-1">' + escapeHtml(h.suhu_c) + '°C</div>' +
        '<div class="small fw-semibold text-truncate mb-1" title="' + escapeHtml(h.cuaca_nama) + '">' + escapeHtml(h.cuaca_nama) + '</div>' +
        '<div class="text-muted" style="font-size:0.72rem;"><i class="bi bi-droplet-fill text-info"></i> ' + escapeHtml(h.rh_persen) + '%</div>' +
        '<div class="text-muted" style="font-size:0.72rem;"><i class="bi bi-wind"></i> ' + escapeHtml(h.angin_kmj) + ' km/j ' + escapeHtml(h.angin_arah || '') + '</div>' +
        (Number(h.durasi_hujan_jam) > 0
          ? '<div class="mt-1 badge bg-dark-subtle text-dark" style="font-size:0.65rem;">' + escapeHtml(h.durasi_hujan_jam) + ' jam</div>'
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

  const tilePromises = [];
  for (let tx = minTx; tx <= maxTx; tx++) {
    for (let ty = minTy; ty <= maxTy; ty++) {
      tilePromises.push((function (x, y) {
        const url = 'https://tile.openstreetmap.org/' + zoom + '/' + x + '/' + y + '.png';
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
