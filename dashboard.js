const DashboardState = {
  map: null,
  markersLayer: null,
  filters: {
    tanggal: '',
    kecamatan: 'all',
    desa_kelurahan: 'all',
    slot_waktu: 'all',
    status_cuaca: 'all',
    durasi_filter: 'all'
  },
  activeHourlyDesa: '',
  rows: []
};

function initDashboardModule() {
  window.AppState.dashboardLoaded = true;
  const container = document.getElementById('tab-dashboard');
  if (!container) return;

  container.innerHTML =
    '<div class="row g-3 mb-3">' +
      '<div class="col-6 col-lg-3">' +
        '<div class="stat-card stat-total">' +
          '<div><div class="small text-muted fw-semibold">Total Titik Data</div><div id="dash-stat-total" class="stat-value text-dark">0</div><div id="dash-stat-kec" class="small text-muted">0 kecamatan</div></div>' +
          '<div class="stat-icon bg-primary-subtle text-primary"><i class="bi bi-geo-alt-fill"></i></div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="stat-card stat-normal">' +
          '<div><div class="small text-muted fw-semibold">Normal</div><div id="dash-stat-normal" class="stat-value text-success">0</div><div class="small text-muted">Cerah / Berawan</div></div>' +
          '<div class="stat-icon" style="background:var(--normal-bg);color:var(--normal);"><i class="bi bi-sun-fill"></i></div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="stat-card stat-waspada">' +
          '<div><div class="small text-muted fw-semibold">Waspada Hujan</div><div id="dash-stat-waspada" class="stat-value" style="color:var(--waspada);">0</div><div class="small text-muted">Ringan / Sedang</div></div>' +
          '<div class="stat-icon" style="background:var(--waspada-bg);color:var(--waspada);"><i class="bi bi-cloud-rain-fill"></i></div>' +
        '</div>' +
      '</div>' +
      '<div class="col-6 col-lg-3">' +
        '<div class="stat-card stat-siaga">' +
          '<div><div class="small text-muted fw-semibold">Siaga / Ekstrem</div><div id="dash-stat-siaga" class="stat-value text-danger">0</div><div class="small text-muted">Lebat / Petir</div></div>' +
          '<div class="stat-icon" style="background:var(--siaga-bg);color:var(--siaga);"><i class="bi bi-cloud-lightning-rain-fill"></i></div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="panel-card p-3 mb-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div class="fw-bold small text-uppercase text-secondary"><i class="bi bi-funnel me-1"></i>Filter Berlapis</div>' +
        '<div class="d-flex gap-2">' +
          '<button id="dash-btn-reset" type="button" class="btn btn-sm btn-outline-secondary rounded-pill"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset</button>' +
          '<button id="dash-btn-refresh" type="button" class="btn btn-sm btn-primary rounded-pill"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang</button>' +
        '</div>' +
      '</div>' +
      '<div class="row g-2">' +
        '<div class="col-12 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Kecamatan</label>' +
          '<select id="dash-filter-kec" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan (20)</option></select>' +
        '</div>' +
        '<div class="col-12 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Desa / Kelurahan</label>' +
          '<select id="dash-filter-desa" class="form-select form-select-sm rounded-3"><option value="all">Semua Desa/Kelurahan</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-4 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Slot Waktu</label>' +
          '<select id="dash-filter-slot" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Slot</option>' +
            '<option value="Pagi">Pagi (06–11)</option>' +
            '<option value="Siang">Siang (12–15)</option>' +
            '<option value="Petang">Petang (16–18)</option>' +
            '<option value="Malam">Malam (19–05)</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-6 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Kategori Cuaca</label>' +
          '<select id="dash-filter-status" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Status</option>' +
            '<option value="Normal">Normal</option>' +
            '<option value="Waspada Hujan">Waspada Hujan</option>' +
            '<option value="Siaga/Ekstrem">Siaga/Ekstrem</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-12 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Durasi Hujan</label>' +
          '<select id="dash-filter-durasi" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Durasi</option>' +
            '<option value="1-2">1–2 jam</option>' +
            '<option value="3-5">3–5 jam</option>' +
            '<option value="6+">≥ 6 jam</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="row g-3 mb-3">' +
      '<div class="col-12">' +
        '<div class="panel-card p-3">' +
          '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
            '<div class="fw-bold"><i class="bi bi-map-fill text-primary me-1"></i>Peta Sebaran Peringatan Dini Cuaca OKU Timur</div>' +
            '<div class="d-flex flex-wrap align-items-center gap-2 small">' +
              '<span class="badge-status badge-normal"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Normal</span>' +
              '<span class="badge-status badge-waspada"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Waspada Hujan</span>' +
              '<span class="badge-status badge-siaga"><i class="bi bi-circle-fill" style="font-size:0.55rem;"></i>Siaga/Ekstrem</span>' +
            '</div>' +
          '</div>' +
          '<div id="dashboard-map"></div>' +
          '<div id="dash-map-info" class="small text-muted mt-2">Menampilkan marker sesuai filter aktif.</div>' +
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

    '<div class="panel-card p-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
        '<div>' +
          '<div class="fw-bold"><i class="bi bi-clock-history text-primary me-1"></i>Prakiraan Per Jam (WIB)</div>' +
          '<div id="dash-hourly-subtitle" class="small text-muted">Menampilkan data per jam BMKG</div>' +
        '</div>' +
        '<span class="badge rounded-pill bg-light text-secondary border small">Highlight otomatis Waspada &amp; Ekstrem</span>' +
      '</div>' +
      '<div id="dash-hourly-strip" class="h-scroll"></div>' +
    '</div>';

  initDashboardMap_();
  bindDashboardEvents_();
  loadDashboardData();
}

function initDashboardMap_() {
  const mapEl = document.getElementById('dashboard-map');
  if (!mapEl || DashboardState.map) return;
  DashboardState.map = L.map('dashboard-map', {
    preferCanvas: true,
    zoomControl: true
  }).setView([-4.12, 104.58], 10);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
    crossOrigin: true
  }).addTo(DashboardState.map);

  DashboardState.markersLayer = L.layerGroup().addTo(DashboardState.map);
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
    DashboardState.activeHourlyDesa = '';
    populateDashboardDesaOptions_();
    loadDashboardData();
  });

  desaEl.addEventListener('change', function () {
    DashboardState.filters.desa_kelurahan = desaEl.value;
    DashboardState.activeHourlyDesa = desaEl.value === 'all' ? '' : desaEl.value;
    loadDashboardData();
  });

  slotEl.addEventListener('change', function () {
    DashboardState.filters.slot_waktu = slotEl.value;
    loadDashboardData();
  });

  statusEl.addEventListener('change', function () {
    DashboardState.filters.status_cuaca = statusEl.value;
    loadDashboardData();
  });

  durasiEl.addEventListener('change', function () {
    DashboardState.filters.durasi_filter = durasiEl.value;
    loadDashboardData();
  });

  document.getElementById('dash-btn-reset').addEventListener('click', function () {
    DashboardState.filters = {
      tanggal: DashboardState.filters.tanggal,
      kecamatan: 'all',
      desa_kelurahan: 'all',
      slot_waktu: 'all',
      status_cuaca: 'all',
      durasi_filter: 'all'
    };
    DashboardState.activeHourlyDesa = '';
    kecEl.value = 'all';
    populateDashboardDesaOptions_();
    desaEl.value = 'all';
    slotEl.value = 'all';
    statusEl.value = 'all';
    durasiEl.value = 'all';
    loadDashboardData();
  });

  document.getElementById('dash-btn-refresh').addEventListener('click', loadDashboardData);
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
}

function populateDashboardDesaOptions_() {
  const desaEl = document.getElementById('dash-filter-desa');
  if (!desaEl) return;
  const kecFilter = DashboardState.filters.kecamatan;
  const allWil = window.AppState.wilayahList || [];
  const filtered = allWil.filter(function (w) {
    return kecFilter === 'all' || w.kecamatan === kecFilter;
  }).sort(function (a, b) {
    return a.desa_kelurahan.localeCompare(b.desa_kelurahan);
  });
  let html = '<option value="all">Semua Desa/Kelurahan (' + filtered.length + ')</option>';
  const seen = {};
  for (let i = 0; i < filtered.length; i++) {
    const nama = filtered[i].desa_kelurahan;
    if (!nama || seen[nama]) continue;
    seen[nama] = true;
    html += '<option value="' + escapeHtml(nama) + '">' + escapeHtml(nama) + '</option>';
  }
  desaEl.innerHTML = html;
  desaEl.value = DashboardState.filters.desa_kelurahan || 'all';
}

async function loadDashboardData() {
  try {
    const res = await apiRequest('get_dashboard', DashboardState.filters, {
      busy: true,
      busyMessage: 'Memuat data dashboard cuaca...'
    });
    window.AppState.dashboardData = res;
    window.AppState.wilayahList = res.wilayah_list || [];
    window.AppState.kecamatanList = res.kecamatan_list || [];
    window.AppState.tanggalList = res.tanggal_list || [];
    DashboardState.filters.tanggal = res.active_tanggal || '';
    DashboardState.rows = res.rows || [];

    updateTopbarTimestamp(res.last_updated || '');
    populateDashboardKecOptions_();
    populateDashboardDesaOptions_();
    renderDashboardSummary_(res.summary || {});
    renderDashboardMapMarkers_(DashboardState.rows);
    renderDashboardDayStrip_(res.tanggal_list || [], res.active_tanggal || '');
    renderDashboardHourlyStrip_(DashboardState.rows);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderDashboardSummary_(summary) {
  document.getElementById('dash-stat-total').textContent = String(summary.total || 0);
  document.getElementById('dash-stat-normal').textContent = String(summary.normal || 0);
  document.getElementById('dash-stat-waspada').textContent = String(summary.waspada || 0);
  document.getElementById('dash-stat-siaga').textContent = String(summary.siaga || 0);
  const kecCount = Array.isArray(summary.per_kecamatan) ? summary.per_kecamatan.length : 0;
  document.getElementById('dash-stat-kec').textContent = kecCount + ' kecamatan';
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
  for (let i = 0; i < keys.length; i++) {
    const r = villageMap[keys[i]];
    const color = r.status_cuaca === 'Siaga/Ekstrem'
      ? '#dc2626'
      : (r.status_cuaca === 'Waspada Hujan' ? '#d97706' : '#059669');
    const radius = r.status_cuaca === 'Siaga/Ekstrem' ? 9 : (r.status_cuaca === 'Waspada Hujan' ? 7 : 6);
    const marker = L.circleMarker([r.lat, r.lng], {
      radius: radius,
      color: '#ffffff',
      weight: 1.5,
      fillColor: color,
      fillOpacity: 0.9
    });
    const popupHtml =
      '<div style="min-width:200px;font-size:0.82rem;">' +
        '<div class="fw-bold">' + escapeHtml(r.desa_kelurahan) + '</div>' +
        '<div class="text-muted mb-1">Kec. ' + escapeHtml(r.kecamatan) + ' · ' + escapeHtml(r.kode_adm4) + '</div>' +
        '<div class="mb-1">' + statusBadgeHtml(r.status_cuaca) + '</div>' +
        '<div><strong>Cuaca:</strong> ' + escapeHtml(r.cuaca_nama) + ' (' + escapeHtml(r.jam_bmkg) + ' WIB)</div>' +
        '<div><strong>Hujan Berturut:</strong> ' + durasiText(r) + '</div>' +
        '<div><strong>Suhu/RH/Angin:</strong> ' + escapeHtml(r.suhu_c) + '°C · ' + escapeHtml(r.rh_persen) + '% · ' + escapeHtml(r.angin_kmj) + ' km/j</div>' +
        '<button type="button" class="btn btn-sm btn-primary rounded-pill w-100 mt-2" onclick="focusHourlyDesa(decodeURIComponent(\'' + encodeURIComponent(r.kecamatan || '') + '\'),decodeURIComponent(\'' + encodeURIComponent(r.desa_kelurahan || '') + '\'))">Lihat Per Jam Desa Ini</button>' +
      '</div>';
    marker.bindPopup(popupHtml);
    marker.addTo(DashboardState.markersLayer);
    bounds.push([r.lat, r.lng]);
  }

  const infoEl = document.getElementById('dash-map-info');
  if (bounds.length > 0) {
    DashboardState.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    if (infoEl) infoEl.textContent = 'Menampilkan ' + bounds.length + ' titik desa/kelurahan sesuai filter aktif.';
  } else {
    DashboardState.map.setView([-4.12, 104.58], 10);
    if (infoEl) infoEl.textContent = rows.length === 0
      ? 'Belum ada data prakiraan cuaca untuk filter ini. Tekan "Sinkron BMKG" jika Cache_Cuaca masih kosong.'
      : 'Data ditemukan tetapi koordinat lat/lng belum lengkap.';
  }
  setTimeout(refreshDashboardMapSize, 100);
}

function focusHourlyDesa(kec, desa) {
  DashboardState.activeHourlyDesa = desa;
  DashboardState.filters.kecamatan = kec;
  DashboardState.filters.desa_kelurahan = desa;
  populateDashboardKecOptions_();
  populateDashboardDesaOptions_();
  loadDashboardData();
}

function renderDashboardDayStrip_(tanggalList, activeTanggal) {
  const strip = document.getElementById('dash-day-strip');
  const label = document.getElementById('dash-active-date-label');
  if (!strip) return;
  if (label) label.textContent = activeTanggal ? formatTanggalIndo(activeTanggal) : 'Tidak ada tanggal';

  if (tanggalList.length === 0) {
    strip.innerHTML = '<div class="small text-muted py-2">Belum ada jadwal prakiraan tersimpan di Cache_Cuaca.</div>';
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
  loadDashboardData();
}

function renderDashboardHourlyStrip_(rows) {
  const strip = document.getElementById('dash-hourly-strip');
  const sub = document.getElementById('dash-hourly-subtitle');
  if (!strip) return;

  if (rows.length === 0) {
    strip.innerHTML = '<div class="small text-muted py-2">Tidak ada data per jam untuk filter saat ini.</div>';
    if (sub) sub.textContent = 'Tidak ada data';
    return;
  }

  let targetDesa = DashboardState.activeHourlyDesa;
  if (!targetDesa) {
    let pick = rows[0];
    const rank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
    for (let i = 1; i < rows.length; i++) {
      if ((rank[rows[i].status_cuaca] || 0) > (rank[pick.status_cuaca] || 0)) {
        pick = rows[i];
      }
    }
    targetDesa = pick.desa_kelurahan;
  }

  const hourly = rows.filter(function (r) {
    return r.desa_kelurahan === targetDesa;
  }).sort(function (a, b) {
    return a.jam_bmkg.localeCompare(b.jam_bmkg);
  });

  if (sub) {
    const kecName = hourly[0] ? hourly[0].kecamatan : '';
    sub.textContent = targetDesa + (kecName ? ' — Kec. ' + kecName : '') + ' (' + formatTanggalIndo(DashboardState.filters.tanggal) + ')';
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
