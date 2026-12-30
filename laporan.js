const LaporanState = {
  bulananRows: [],
  bulananSummary: null,
  slides: [],
  activeSegment: 'harian',
  selectedDate: '',
  revealObserver: null
};

function initLaporanModule() {
  window.AppState.laporanLoaded = true;
  const container = document.getElementById('tab-laporan');
  if (!container) return;

  const now = new Date();
  const curMonth = String(now.getMonth() + 1).padStart(2, '0');
  const curYear = now.getFullYear();

  let monthOptions = '';
  for (let m = 1; m <= 12; m++) {
    const mv = String(m).padStart(2, '0');
    monthOptions += '<option value="' + mv + '" ' + (mv === curMonth ? 'selected' : '') + '>' + getNamaBulanPanjang(m) + '</option>';
  }
  let yearOptions = '';
  for (let y = curYear + 1; y >= curYear - 3; y--) {
    yearOptions += '<option value="' + y + '" ' + (y === curYear ? 'selected' : '') + '>' + y + '</option>';
  }

  container.innerHTML =
    '<div class="lap-segmented-control mb-3" role="tablist" aria-label="Jenis laporan">' +
      '<span id="lap-segment-indicator" class="segment-indicator" aria-hidden="true"></span>' +
      '<button id="seg-btn-harian" type="button" class="segment-btn active" role="tab" aria-selected="true" data-segment="harian">Harian</button>' +
      '<button id="seg-btn-bulanan" type="button" class="segment-btn" role="tab" aria-selected="false" data-segment="bulanan">Bulanan</button>' +
    '</div>' +

    '<div class="tab-content">' +
      '<div class="tab-pane fade show active" id="lap-harian" role="tabpanel">' +
        '<div id="lap-harian-empty" class="panel-card p-4 text-center d-none">' +
          '<i class="bi bi-inbox fs-1 text-muted"></i>' +
          '<h3 class="mt-2 mb-1">Belum ada data cuaca dipilih</h3>' +
          '<p class="small text-muted mb-3">Silakan pilih desa/jam terlebih dahulu dari Tab 2 (Tabel Laporan).</p>' +
          '<button type="button" class="btn btn-primary btn-sm rounded-pill px-3 magnetic-btn" onclick="switchTab(\'tabel\')"><i class="bi bi-table me-1"></i>Buka Tabel Laporan</button>' +
        '</div>' +

        '<div id="lap-harian-content">' +
          '<div class="panel-card p-3 mb-3">' +
            '<div class="row g-2 align-items-center">' +
              '<div class="col-12 col-sm-5">' +
                '<div class="fw-semibold small"><i class="bi bi-calendar-event text-primary me-1"></i>Tanggal Laporan Harian</div>' +
                '<div id="lap-h-date-hint" class="small text-muted">Menampilkan 1 tanggal spesifik agar sinkron</div>' +
              '</div>' +
              '<div class="col-12 col-sm-7">' +
                '<select id="lap-h-tanggal" data-picker="1" data-picker-title="Pilih Tanggal Laporan" class="form-select form-select-sm rounded-3"></select>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="row g-2 g-sm-3 mb-3">' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-total">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Terpilih</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-check2-square"></i></span>' +
                '</div>' +
                '<div id="lap-h-total" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Siap dilaporkan</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-normal">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Normal</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-sun-fill"></i></span>' +
                '</div>' +
                '<div id="lap-h-normal" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Cerah / Berawan</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-waspada">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Waspada Hujan</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-cloud-rain-fill"></i></span>' +
                '</div>' +
                '<div id="lap-h-waspada" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Ringan / Sedang</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-siaga">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Siaga / Ekstrem</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-cloud-lightning-rain-fill"></i></span>' +
                '</div>' +
                '<div id="lap-h-siaga" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Lebat / Petir</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="panel-card p-3 mb-3">' +
            '<div class="d-flex align-items-center justify-content-between gap-2 mb-3">' +
              '<h3 class="mb-0"><i class="bi bi-file-earmark-check text-primary me-1"></i>Aksi Laporan Harian</h3>' +
            '</div>' +

            '<button id="btn-toggle-lap-metadata" type="button" class="lap-collapse-toggle mb-2 magnetic-btn" aria-expanded="false" aria-controls="lap-metadata-collapse">' +
              '<span><i class="bi bi-sliders text-primary me-2"></i>Metadata &amp; Filter Laporan</span>' +
              '<i class="bi bi-chevron-down lap-collapse-chevron text-muted"></i>' +
            '</button>' +

            '<div id="lap-metadata-collapse" class="d-none mb-3">' +
              '<div class="p-3 rounded-3 glass-inset">' +
                '<div class="row g-2 mb-3">' +
                  '<div class="col-12">' +
                    '<label class="form-label mb-1">Perihal (opsional)</label>' +
                    '<input id="lap-h-perihal" type="text" class="form-control form-control-sm rounded-3" placeholder="Otomatis jika dikosongkan">' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label class="form-label mb-1">Narasi Ringkasan (opsional)</label>' +
                    '<textarea id="lap-h-ringkasan" rows="2" class="form-control form-control-sm rounded-3" placeholder="Narasi ringkas otomatis dibuat jika dikosongkan..."></textarea>' +
                  '</div>' +
                '</div>' +

                '<div class="lap-export-grid mb-2">' +
                  '<button id="btn-export-h-doc" type="button" class="btn btn-primary lap-export-btn magnetic-btn">' +
                    '<i class="bi bi-file-earmark-word"></i><span>Buat DOC</span>' +
                  '</button>' +
                  '<button id="btn-export-h-pdf" type="button" class="btn btn-danger lap-export-btn magnetic-btn">' +
                    '<i class="bi bi-file-earmark-pdf"></i><span>Buat PDF</span>' +
                  '</button>' +
                  '<button id="btn-export-h-xlsx" type="button" class="btn btn-success lap-export-btn magnetic-btn">' +
                    '<i class="bi bi-file-earmark-excel"></i><span>Unduh Excel</span>' +
                  '</button>' +
                '</div>' +

                '<div class="d-flex flex-wrap gap-2 pt-2 border-top">' +
                  '<button id="btn-save-rekap" type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-database-add me-1"></i>Simpan Rekap</button>' +
                  '<button id="btn-open-canva" type="button" class="btn btn-outline-info btn-sm rounded-pill fw-semibold"><i class="bi bi-palette me-1"></i>Canva</button>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<button id="btn-gen-png" type="button" class="btn btn-dark rounded-pill w-100 py-2 fw-semibold magnetic-btn">' +
              '<i class="bi bi-phone me-1"></i>Generate Story WA (PNG)' +
            '</button>' +

            '<div id="lap-h-output" class="mt-3 d-none"></div>' +
          '</div>' +

          '<div class="panel-card p-3">' +
            '<div class="mb-3">' +
              '<h3 class="mb-1"><i class="bi bi-images text-primary me-1"></i>Preview Infografis Story WA (9:16)</h3>' +
              '<div id="lap-slides-meta" class="small text-muted">Dikelompokkan per slot Pagi, Siang, Petang, dan Malam beserta Saran/Imbauan.</div>' +
            '</div>' +
            '<div id="lap-story-actions" class="story-share-actions mb-3 d-none">' +
              '<button id="btn-download-all-slides" type="button" class="btn btn-dark rounded-pill btn-story-dl-all magnetic-btn">' +
                '<i class="bi bi-download"></i><span>Unduh Semua Slide</span>' +
              '</button>' +
              '<button id="btn-share-wa" type="button" class="btn rounded-pill btn-wa-soft magnetic-btn">' +
                '<i class="bi bi-whatsapp"></i><span>Kirim ke WA</span>' +
              '</button>' +
            '</div>' +
            '<div id="lap-slides-container" class="infografis-canvas-wrap">' +
              '<div class="small text-muted text-center py-4">Tekan <strong>Generate Story WA (PNG)</strong> untuk membuat slide infografis lengkap dengan peta aktif.</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="tab-pane fade" id="lap-bulanan" role="tabpanel">' +
        '<div class="panel-card p-3 mb-3">' +
          '<button id="btn-toggle-lap-b-filter" type="button" class="lap-collapse-toggle" aria-expanded="false" aria-controls="lap-b-filter-collapse">' +
            '<span><i class="bi bi-sliders text-primary me-2"></i>Filter Arsip Rekap_Harian</span>' +
            '<i class="bi bi-chevron-down lap-collapse-chevron text-muted"></i>' +
          '</button>' +
          '<div id="lap-b-filter-collapse" class="d-none mt-3">' +
            '<div class="row g-2 align-items-end">' +
              '<div class="col-6 col-md-3">' +
                '<label class="form-label mb-1">Bulan</label>' +
                '<select id="lap-b-bulan" data-picker="1" data-picker-title="Pilih Bulan" data-picker-search="1" class="form-select form-select-sm rounded-3">' + monthOptions + '</select>' +
              '</div>' +
              '<div class="col-6 col-md-2">' +
                '<label class="form-label mb-1">Tahun</label>' +
                '<select id="lap-b-tahun" data-picker="1" data-picker-title="Pilih Tahun" class="form-select form-select-sm rounded-3">' + yearOptions + '</select>' +
              '</div>' +
              '<div class="col-6 col-md-3">' +
                '<label class="form-label mb-1">Kecamatan (opsional)</label>' +
                '<select id="lap-b-kec" data-picker="1" data-picker-title="Pilih Kecamatan" data-picker-search="1" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan</option></select>' +
              '</div>' +
              '<div class="col-6 col-md-2">' +
                '<label class="form-label mb-1">Status (opsional)</label>' +
                '<select id="lap-b-status" data-picker="1" data-picker-title="Pilih Status" class="form-select form-select-sm rounded-3">' +
                  '<option value="all">Semua</option>' +
                  '<option value="Waspada Hujan">Waspada Hujan</option>' +
                  '<option value="Siaga/Ekstrem">Siaga/Ekstrem</option>' +
                  '<option value="Normal">Normal</option>' +
                '</select>' +
              '</div>' +
              '<div class="col-12 col-md-2">' +
                '<button id="btn-load-bulanan" type="button" class="btn btn-primary btn-sm rounded-pill w-100 fw-semibold magnetic-btn">Muat Rekap</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div id="lap-b-result" class="d-none">' +
          '<div class="row g-2 g-sm-3 mb-3">' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-total">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Total Hari Lapor</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-calendar-check"></i></span>' +
                '</div>' +
                '<div id="lap-b-hari" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Arsip aktif</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-waspada">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Waspada Hujan</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-cloud-rain-fill"></i></span>' +
                '</div>' +
                '<div id="lap-b-waspada" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Ringan / Sedang</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-siaga">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Siaga / Ekstrem</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-exclamation-octagon-fill"></i></span>' +
                '</div>' +
                '<div id="lap-b-siaga" class="aw-widget-value">0</div>' +
                '<div class="aw-widget-sub">Lebat / Petir</div>' +
              '</div>' +
            '</div>' +
            '<div class="col-6 col-lg-3">' +
              '<div class="aw-widget aw-normal">' +
                '<div class="aw-widget-top">' +
                  '<span class="aw-widget-label">Tanggal Puncak</span>' +
                  '<span class="aw-widget-icon"><i class="bi bi-graph-up-arrow"></i></span>' +
                '</div>' +
                '<div id="lap-b-puncak" class="aw-widget-value aw-widget-value-text">-</div>' +
                '<div id="lap-b-puncak-n" class="aw-widget-sub">0 kejadian</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="panel-card p-3 mb-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
              '<h3 class="mb-0">Akumulasi per Kecamatan</h3>' +
              '<div class="d-flex flex-wrap gap-2">' +
                '<button id="btn-export-b-doc" type="button" class="btn btn-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-word me-1"></i>Ekspor Bulanan .docx</button>' +
                '<button id="btn-export-b-xlsx" type="button" class="btn btn-success btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-excel me-1"></i>Ekspor Bulanan .xlsx</button>' +
              '</div>' +
            '</div>' +
            '<div id="lap-b-output" class="mb-3 d-none"></div>' +
            '<div id="lap-b-table-wrap" class="table-responsive lap-reveal">' +
              '<table class="table table-sm table-hover table-ews mb-0">' +
                '<thead><tr><th>No</th><th>Kecamatan</th><th>Normal</th><th>Waspada Hujan</th><th>Siaga/Ekstrem</th><th>Total</th></tr></thead>' +
                '<tbody id="lap-b-tbody"></tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindLaporanEvents_();
  if (typeof enhanceGlassSelects === 'function') enhanceGlassSelects(container);
  refreshLaporanSelectionView();
  if (typeof initInteractiveEffects === 'function') initInteractiveEffects(container);
}

function setLaporanSegment_(segment) {
  const isBulanan = segment === 'bulanan';
  LaporanState.activeSegment = isBulanan ? 'bulanan' : 'harian';

  const indicator = document.getElementById('lap-segment-indicator');
  const btnHarian = document.getElementById('seg-btn-harian');
  const btnBulanan = document.getElementById('seg-btn-bulanan');
  const paneHarian = document.getElementById('lap-harian');
  const paneBulanan = document.getElementById('lap-bulanan');

  if (indicator) {
    indicator.style.transform = isBulanan ? 'translateX(100%)' : 'translateX(0%)';
  }
  if (btnHarian) {
    btnHarian.classList.toggle('active', !isBulanan);
    btnHarian.setAttribute('aria-selected', isBulanan ? 'false' : 'true');
  }
  if (btnBulanan) {
    btnBulanan.classList.toggle('active', isBulanan);
    btnBulanan.setAttribute('aria-selected', isBulanan ? 'true' : 'false');
  }
  if (paneHarian) {
    paneHarian.classList.toggle('show', !isBulanan);
    paneHarian.classList.toggle('active', !isBulanan);
  }
  if (paneBulanan) {
    paneBulanan.classList.toggle('show', isBulanan);
    paneBulanan.classList.toggle('active', isBulanan);
  }

  if (isBulanan) {
    observeLaporanReveal_();
  }
  if (typeof initInteractiveEffects === 'function') {
    initInteractiveEffects(document.getElementById('tab-laporan'));
  }
}

function escapeCsvLaporan_(val) {
  const s = String(val == null ? '' : val);
  if (/[;"\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function downloadLaporanHarianCsv_(rows) {
  if (!rows || rows.length === 0) {
    showToast('Belum ada data cuaca dipilih.', 'warning');
    return;
  }
  const header = ['No', 'Tanggal', 'Jam_WIB', 'Slot', 'Kecamatan', 'Desa_Kelurahan', 'Kode_ADM4', 'Cuaca', 'Status', 'Durasi_Hujan_Jam', 'Rentang_Hujan', 'Suhu_C', 'RH_Persen', 'Angin_kmj', 'Arah_Angin'];
  const lines = [header.join(';')];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    lines.push([
      i + 1,
      r.tanggal,
      r.jam_bmkg,
      r.slot_waktu,
      resolveKecName(r.kecamatan, r.kode_adm4),
      r.desa_kelurahan,
      r.kode_adm4,
      r.cuaca_nama,
      r.status_cuaca,
      Number(r.durasi_hujan_jam) || 0,
      r.rentang_hujan || '-',
      Number(r.suhu_c) || 0,
      Number(r.rh_persen) || 0,
      Number(r.angin_kmj) || 0,
      r.angin_arah || ''
    ].map(escapeCsvLaporan_).join(';'));
  }
  const tgl = rows[0] && rows[0].tanggal ? rows[0].tanggal : getTodayIsoWib();
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Laporan_Cuaca_OKUT_' + tgl + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  showToast('Excel / CSV (;) berhasil diunduh (' + rows.length + ' baris).', 'success');
}

function getUniqueSortedDates_(rows) {
  const seen = {};
  (rows || []).forEach(function (r) {
    const t = String(r.tanggal || '').trim();
    if (t) seen[t] = true;
  });
  return Object.keys(seen).sort();
}

function formatShortDateId_(isoDate) {
  const m = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(isoDate || '-');
  return Number(m[3]) + ' ' + getNamaBulan(Number(m[2]));
}

function formatDateRangeLabel_(rows) {
  const dates = getUniqueSortedDates_(rows);
  if (dates.length === 0) return formatTanggalIndo(getTodayIsoWib());
  if (dates.length === 1) return formatTanggalIndo(dates[0]);

  let isConsecutive = true;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1] + 'T00:00:00');
    const curr = new Date(dates[i] + 'T00:00:00');
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays !== 1) {
      isConsecutive = false;
      break;
    }
  }

  const firstParts = dates[0].match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const lastParts = dates[dates.length - 1].match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isConsecutive && firstParts && lastParts) {
    if (firstParts[1] === lastParts[1] && firstParts[2] === lastParts[2]) {
      return Number(firstParts[3]) + '–' + Number(lastParts[3]) + ' ' + getNamaBulanPanjang(Number(firstParts[2])) + ' ' + firstParts[1];
    }
    if (firstParts[1] === lastParts[1]) {
      return formatShortDateId_(dates[0]) + '–' + formatShortDateId_(dates[dates.length - 1]) + ' ' + firstParts[1];
    }
    return formatTanggalIndo(dates[0]) + '–' + formatTanggalIndo(dates[dates.length - 1]);
  }

  const allSameYear = firstParts && lastParts && firstParts[1] === lastParts[1];
  if (allSameYear) {
    return dates.map(formatShortDateId_).join(', ') + ' ' + firstParts[1];
  }
  return dates.map(formatShortDateId_).join(', ');
}

function isMultiDateMode_(rows) {
  return LaporanState.selectedDate === 'all' && getUniqueSortedDates_(rows).length > 1;
}

function getLaporanFilteredRows_() {
  const allSelected = Array.from(window.AppState.selectedMap.values());
  if (allSelected.length === 0) return [];
  const dates = getUniqueSortedDates_(allSelected);
  if (!LaporanState.selectedDate || (LaporanState.selectedDate !== 'all' && dates.indexOf(LaporanState.selectedDate) === -1)) {
    const dashDate = (typeof DashboardState !== 'undefined' && DashboardState.filters && DashboardState.filters.tanggal)
      ? DashboardState.filters.tanggal
      : '';
    const today = getTodayIsoWib();
    if (dashDate && dates.indexOf(dashDate) !== -1) {
      LaporanState.selectedDate = dashDate;
    } else if (dates.indexOf(today) !== -1) {
      LaporanState.selectedDate = today;
    } else {
      LaporanState.selectedDate = dates[0] || '';
    }
  }
  if (LaporanState.selectedDate === 'all') return allSelected;
  return allSelected.filter(function (r) {
    return String(r.tanggal || '').trim() === LaporanState.selectedDate;
  });
}

function getWaUpdateTimeWib_() {
  const ts = String(window.AppState.lastUpdated || '').trim();
  const m = ts.match(/(\d{2}:\d{2})/);
  if (m) return m[1];
  const now = new Date();
  return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
}

function getTopPriorityKecamatanList_(rows, maxItems, includeDates) {
  const map = {};
  (rows || []).forEach(function (r) {
    const k = resolveKecName(r.kecamatan, r.kode_adm4) || 'Tidak Diketahui';
    if (!map[k]) map[k] = { kecamatan: k, siaga: 0, waspada: 0, normal: 0, dates: {} };
    if (r.status_cuaca === 'Siaga/Ekstrem') {
      map[k].siaga++;
      if (r.tanggal) map[k].dates[r.tanggal] = true;
    } else if (r.status_cuaca === 'Waspada Hujan') {
      map[k].waspada++;
      if (r.tanggal) map[k].dates[r.tanggal] = true;
    } else {
      map[k].normal++;
    }
  });
  const sorted = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
    if (b.siaga !== a.siaga) return b.siaga - a.siaga;
    if (b.waspada !== a.waspada) return b.waspada - a.waspada;
    return a.kecamatan.localeCompare(b.kecamatan);
  });
  const impacted = sorted.filter(function (x) { return x.siaga > 0 || x.waspada > 0; });
  const list = (impacted.length > 0 ? impacted : sorted).slice(0, maxItems || 5);
  return list.map(function (x) {
    const dateList = Object.keys(x.dates).sort();
    const dateSuffix = (includeDates && dateList.length > 0)
      ? (' [' + dateList.map(formatShortDateId_).join(', ') + ']')
      : '';
    if (x.siaga > 0) return '• Kec. ' + x.kecamatan + ' (Siaga/Ekstrem: ' + x.siaga + (x.waspada > 0 ? ', Waspada: ' + x.waspada : '') + ')' + dateSuffix;
    if (x.waspada > 0) return '• Kec. ' + x.kecamatan + ' (Waspada: ' + x.waspada + ')' + dateSuffix;
    return '• Kec. ' + x.kecamatan + ' (Normal)';
  });
}

function buildWaSuggestionBlock_(summary) {
  if (summary.siaga > 0) {
    return '💡 *Saran / Imbauan:*\nMasyarakat di wilayah berstatus Siaga/Ekstrem diimbau meningkatkan kewaspadaan terhadap potensi genangan/banjir, angin kencang, pohon tumbang, dan petir. Hindari berteduh di bawah pohon besar atau baliho, serta pastikan saluran air di sekitar rumah tetap lancar.';
  }
  if (summary.waspada > 0) {
    return '💡 *Saran / Imbauan:*\nMasyarakat di wilayah berstatus Waspada diimbau menyiapkan perlengkapan hujan saat beraktivitas di luar ruangan, berhati-hati saat berkendara karena jalan licin, dan tetap memantau perkembangan cuaca.';
  }
  return '💡 *Saran / Imbauan:*\nKondisi cuaca diprakirakan kondusif. Masyarakat dapat beraktivitas seperti biasa dengan tetap menjaga kesehatan dan mewaspadai perubahan cuaca mendadak.';
}

function buildWaShareText_(rows) {
  const summary = summarizeLocalRows(rows);
  const multiDate = isMultiDateMode_(rows);
  const tglLabel = formatDateRangeLabel_(rows);
  const jamUpdate = getWaUpdateTimeWib_();
  const priorityLines = getTopPriorityKecamatanList_(rows, 5, multiDate);
  const userNote = document.getElementById('lap-h-ringkasan')
    ? document.getElementById('lap-h-ringkasan').value.trim()
    : '';

  const parts = [
    '*LAPORAN SISTEM PERINGATAN DINI CUACA*',
    '*BPBD Kabupaten OKU Timur*',
    '',
    'Tanggal: ' + tglLabel,
    'Sumber Data: API BMKG (Update ' + jamUpdate + ' WIB)',
    '',
    'Ringkasan Status Wilayah:',
    '• Total Titik Terpantau: ' + summary.total + ' desa/kelurahan',
    '• Normal (Cerah/Berawan): ' + summary.normal,
    '• Waspada (Hujan Ringan/Sedang): ' + summary.waspada,
    '• Siaga / Ekstrem (Lebat/Petir): ' + summary.siaga,
    '',
    'Wilayah Prioritas / Terdampak:',
    priorityLines.length > 0 ? priorityLines.join('\n') : '• Seluruh wilayah terpantau normal',
    '',
    buildWaSuggestionBlock_(summary)
  ];

  if (userNote) {
    parts.push('', userNote);
  }
  return parts.join('\n');
}

function dataUrlToFile_(dataUrl, fileName) {
  const parts = String(dataUrl || '').split(',');
  if (parts.length < 2) return null;
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const bstr = atob(parts[1]);
  const n = bstr.length;
  const u8arr = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    u8arr[i] = bstr.charCodeAt(i);
  }
  return new File([u8arr], fileName, { type: mime });
}

async function shareToWhatsApp_() {
  const rows = getLaporanFilteredRows_();
  if (rows.length === 0) {
    showToast('Belum ada data cuaca dipilih.', 'warning');
    return;
  }
  const text = buildWaShareText_(rows);
  const slides = LaporanState.slides || [];

  if (navigator.share) {
    try {
      if (slides.length > 0 && typeof File !== 'undefined') {
        const files = slides.map(function (sl) {
          return dataUrlToFile_(sl.dataUrl, sl.fileName);
        }).filter(Boolean);
        if (files.length > 0 && (!navigator.canShare || navigator.canShare({ files: files }))) {
          await navigator.share({
            text: text,
            files: files
          });
          return;
        }
      }
      await navigator.share({ text: text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
}

async function exportLaporanHarianPdf_(rows) {
  if (!rows || rows.length === 0) {
    showToast('Belum ada data cuaca dipilih.', 'warning');
    return;
  }
  const win = window.open('', '_blank', 'width=920,height=720');
  if (!win) {
    showToast('Popup diblokir browser. Izinkan popup untuk mencetak PDF.', 'warning');
    return;
  }

  setBusy(true, 'Menyiapkan pratinjau PDF A4...');
  try {
    const u = window.AppState.user || {};
    const multiDate = isMultiDateMode_(rows);
    const tglLabel = formatDateRangeLabel_(rows);
    const tglIso = rows[0] && rows[0].tanggal ? rows[0].tanggal : getTodayIsoWib();
    const tglIndo = formatTanggalIndo(tglIso);
    const perihal = (document.getElementById('lap-h-perihal') && document.getElementById('lap-h-perihal').value.trim()) || ('Laporan Prakiraan & Peringatan Dini Cuaca Harian Tanggal ' + tglLabel);
    const summary = summarizeLocalRows(rows);
    const ringkasan = (document.getElementById('lap-h-ringkasan') && document.getElementById('lap-h-ringkasan').value.trim()) || ('Berdasarkan data prakiraan cuaca BMKG tanggal ' + tglLabel + ', terdapat ' + summary.total + ' data terpilih di ' + summary.kec_count + ' kecamatan dengan rincian Normal: ' + summary.normal + ', Waspada Hujan: ' + summary.waspada + ', dan Siaga/Ekstrem: ' + summary.siaga + '.');

    const coordMap = window.AppState.coordMap || {};
    const markerByAdm4 = {};
    const sevRank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
    rows.forEach(function (r) {
      const c = coordMap[r.kode_adm4] || { lat: r.lat, lng: r.lng };
      if (c.lat == null || c.lng == null) return;
      const existing = markerByAdm4[r.kode_adm4];
      if (!existing || (sevRank[r.status_cuaca] || 0) >= (sevRank[existing.status_cuaca] || 0)) {
        markerByAdm4[r.kode_adm4] = Object.assign({}, r, { lat: c.lat, lng: c.lng });
      }
    });
    const selectedMarkers = Object.keys(markerByAdm4).map(function (k) { return markerByAdm4[k]; });

    let mapDataUrl = '';
    if (typeof window.captureDashboardMapDataUrl === 'function') {
      try {
        mapDataUrl = await window.captureDashboardMapDataUrl({
          width: 760,
          height: 260,
          dpr: 1,
          withFooter: false,
          overrideMarkersOnly: selectedMarkers.length > 0,
          markers: selectedMarkers
        });
      } catch (err) {
        mapDataUrl = '';
      }
    }

    const slotDefs = [
      { key: 'Pagi', label: 'PAGI (06:00–11:59 WIB)' },
      { key: 'Siang', label: 'SIANG (12:00–15:59 WIB)' },
      { key: 'Petang', label: 'PETANG (16:00–18:59 WIB)' },
      { key: 'Malam', label: 'MALAM (19:00–23:59 WIB)' }
    ];
    const orderRank = { 'Siaga/Ekstrem': 0, 'Waspada Hujan': 1, 'Normal': 2 };

    let blocksHtml = '';
    slotDefs.forEach(function (slotInfo) {
      const alertRows = rows.filter(function (r) {
        return normalizeNameKey(r.slot_waktu) === normalizeNameKey(slotInfo.key) && r.status_cuaca !== 'Normal';
      }).sort(function (a, b) {
        const ra = orderRank[a.status_cuaca] != null ? orderRank[a.status_cuaca] : 3;
        const rb = orderRank[b.status_cuaca] != null ? orderRank[b.status_cuaca] : 3;
        if (ra !== rb) return ra - rb;
        const ka = resolveKecName(a.kecamatan, a.kode_adm4);
        const kb = resolveKecName(b.kecamatan, b.kode_adm4);
        if (ka !== kb) return ka.localeCompare(kb);
        return (a.desa_kelurahan || '').localeCompare(b.desa_kelurahan || '');
      });

      const isAman = alertRows.length === 0;
      blocksHtml += '<div class="slot-block">';
      blocksHtml += '<div class="slot-head' + (isAman ? ' slot-head-aman' : '') + '"><span>' + escapeHtml(slotInfo.label) + '</span><span>' + (isAman ? 'AMAN' : (alertRows.length + ' Peringatan')) + '</span></div>';

      if (isAman) {
        blocksHtml += '<div class="slot-aman-box">AMAN</div>';
      } else {
        blocksHtml += '<table class="data"><thead><tr><th>No</th><th>Kecamatan</th><th>Desa / Kelurahan</th>' + (multiDate ? '<th>Tgl</th>' : '') + '<th>Jam</th><th>Cuaca &amp; Hujan</th><th>T/RH/Angin</th><th>Status</th></tr></thead><tbody>';
        alertRows.forEach(function (r, idx) {
          const kec = resolveKecName(r.kecamatan, r.kode_adm4);
          const durStr = Number(r.durasi_hujan_jam) > 0 ? (' · ' + r.durasi_hujan_jam + 'j (' + (r.rentang_hujan || '-') + ')') : '';
          const isSiaga = r.status_cuaca === 'Siaga/Ekstrem';
          const statusCls = isSiaga ? 'st-siaga' : 'st-waspada';
          const statusTxt = isSiaga ? 'SIAGA' : 'WASPADA';
          blocksHtml +=
            '<tr>' +
              '<td>' + (idx + 1) + '</td>' +
              '<td>' + escapeHtml(kec) + '</td>' +
              '<td>' + escapeHtml(r.desa_kelurahan) + '</td>' +
              (multiDate ? '<td style="white-space:nowrap;">' + escapeHtml(formatShortDateId_(r.tanggal)) + '</td>' : '') +
              '<td>' + escapeHtml(r.jam_bmkg) + '</td>' +
              '<td>' + escapeHtml((r.cuaca_nama || '-') + durStr) + '</td>' +
              '<td>' + escapeHtml(r.suhu_c) + '°/' + escapeHtml(r.rh_persen) + '%/' + escapeHtml(r.angin_kmj) + '</td>' +
              '<td><span class="st-pill ' + statusCls + '">' + statusTxt + '</span></td>' +
            '</tr>';
        });
        blocksHtml += '</tbody></table>';
      }
      blocksHtml += '</div>';
    });

    const saran = getSaranBySummary_(summary);
    const mapHtml = mapDataUrl
      ? '<div class="map-box"><div class="map-title">Peta Sebaran Aktif Dashboard</div><img src="' + mapDataUrl + '" alt="Peta Sebaran Cuaca"><div class="map-legend">Hijau: Normal &nbsp;|&nbsp; Kuning: Waspada Hujan &nbsp;|&nbsp; Merah: Siaga/Ekstrem</div></div>'
      : '';
    const ttdHtml = u.ttd_base64
      ? '<img src="' + escapeHtml(u.ttd_base64) + '" alt="TTD" style="max-height:60px;display:block;margin:6px auto;">'
      : '<div style="height:52px;"></div>';

    const html =
      '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Laporan Cuaca OKU Timur ' + escapeHtml(tglIndo) + '</title>' +
      '<style>' +
        'body{font-family:Inter,Arial,sans-serif;color:#0f172a;margin:18px;font-size:11.5px;line-height:1.4;}' +
        '.kop{border-bottom:3px solid #0f172a;padding-bottom:8px;margin-bottom:12px;text-align:center;}' +
        '.kop h1{margin:0;font-size:15px;letter-spacing:0.3px;}' +
        '.kop p{margin:3px 0 0;font-size:10.5px;color:#334155;}' +
        '.meta td{padding:2px 8px 2px 0;vertical-align:top;font-size:11px;}' +
        '.kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0 12px;}' +
        '.kpi div{border:1px solid #cbd5e1;border-radius:8px;padding:7px;text-align:center;}' +
        '.kpi span{font-size:9.5px;font-weight:700;text-transform:uppercase;color:#475569;}' +
        '.kpi b{display:block;font-size:18px;margin-top:2px;}' +
        '.map-box{border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin-bottom:12px;break-inside:avoid;}' +
        '.map-title{font-size:10.5px;font-weight:700;margin-bottom:6px;}' +
        '.map-box img{width:100%;height:auto;border-radius:6px;display:block;}' +
        '.map-legend{font-size:9.5px;color:#475569;margin-top:5px;}' +
        '.slot-block{margin-bottom:10px;break-inside:avoid;}' +
        '.slot-head{display:flex;justify-content:space-between;align-items:center;background:#0f172a;color:#fff;padding:5px 10px;border-radius:6px 6px 0 0;font-weight:700;font-size:10.5px;}' +
        '.slot-head-aman{background:#ecfdf5;color:#065f46;border:1px solid #6ee7b7;}' +
        '.slot-aman-box{border:1px solid #bbf7d0;border-top:0;background:#f0fdf4;color:#15803d;font-weight:700;text-align:center;padding:8px;border-radius:0 0 6px 6px;font-size:11px;}' +
        'table.data{width:100%;border-collapse:collapse;font-size:10px;}' +
        'table.data th,table.data td{border:1px solid #cbd5e1;padding:4px 5px;text-align:left;}' +
        'table.data th{background:#1e293b;color:#f8fafc;}' +
        '.st-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-weight:700;font-size:9px;}' +
        '.st-siaga{background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;}' +
        '.st-waspada{background:#fef3c7;color:#b45309;border:1px solid #fcd34d;}' +
        '.saran{border:1.5px solid ' + saran.border + ';background:' + saran.bg + ';border-radius:8px;padding:9px 12px;margin-top:12px;break-inside:avoid;}' +
        '.saran-t{font-weight:700;color:' + saran.titleColor + ';font-size:10.5px;margin-bottom:3px;}' +
        '.saran-b{color:' + saran.textColor + ';font-size:10.5px;}' +
        '.sign{width:230px;margin:20px 0 0 auto;text-align:center;break-inside:avoid;font-size:11px;}' +
        '@media print{body{margin:10px;} @page{size:A4 portrait;margin:10mm;}}' +
      '</style></head><body>' +
        '<div class="kop">' +
          '<h1>BADAN PENANGGULANGAN BENCANA DAERAH KABUPATEN OKU TIMUR</h1>' +
          '<p>Laporan Peringatan Dini Cuaca (EWS OKU Timur) · Sumber Data: API BMKG</p>' +
        '</div>' +
        '<table class="meta">' +
          '<tr><td><strong>Perihal</strong></td><td>: ' + escapeHtml(perihal) + '</td></tr>' +
          '<tr><td><strong>Tanggal</strong></td><td>: ' + escapeHtml(tglLabel) + '</td></tr>' +
        '</table>' +
        '<p style="margin:6px 0 8px;">' + escapeHtml(ringkasan) + '</p>' +
        '<div class="kpi">' +
          '<div><span>Total</span><b>' + summary.total + '</b></div>' +
          '<div><span>Normal</span><b style="color:#047857;">' + summary.normal + '</b></div>' +
          '<div><span>Waspada</span><b style="color:#b45309;">' + summary.waspada + '</b></div>' +
          '<div><span>Siaga</span><b style="color:#b91c1c;">' + summary.siaga + '</b></div>' +
        '</div>' +
        mapHtml +
        blocksHtml +
        '<div class="saran"><div class="saran-t">' + escapeHtml(saran.title) + '</div><div class="saran-b">' + escapeHtml(saran.text) + '</div></div>' +
        '<div class="sign">' +
          '<div>OKU Timur, ' + escapeHtml(tglIndo) + '</div>' +
          '<div>' + escapeHtml(u.jabatan || 'Pelapor') + '</div>' +
          ttdHtml +
          '<div style="font-weight:700;text-decoration:underline;">' + escapeHtml(u.nama_lengkap || '-') + '</div>' +
          '<div>NIP. ' + escapeHtml(u.nip || '-') + '</div>' +
        '</div>' +
        '<script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script>' +
      '</body></html>';

    win.document.open();
    win.document.write(html);
    win.document.close();
    showToast('Pratinjau PDF A4 siap dicetak / disimpan.', 'success');
  } finally {
    setBusy(false);
  }
}

function bindLaporanEvents_() {
  const segHarian = document.getElementById('seg-btn-harian');
  const segBulanan = document.getElementById('seg-btn-bulanan');
  if (segHarian) {
    segHarian.addEventListener('click', function () { setLaporanSegment_('harian'); });
  }
  if (segBulanan) {
    segBulanan.addEventListener('click', function () { setLaporanSegment_('bulanan'); });
  }

  const toggleMetaBtn = document.getElementById('btn-toggle-lap-metadata');
  const metaBody = document.getElementById('lap-metadata-collapse');
  if (toggleMetaBtn && metaBody) {
    toggleMetaBtn.addEventListener('click', function () {
      const opening = metaBody.classList.contains('d-none');
      metaBody.classList.toggle('d-none', !opening);
      toggleMetaBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
  }

  const toggleBulananFilterBtn = document.getElementById('btn-toggle-lap-b-filter');
  const bulananFilterBody = document.getElementById('lap-b-filter-collapse');
  if (toggleBulananFilterBtn && bulananFilterBody) {
    toggleBulananFilterBtn.addEventListener('click', function () {
      const opening = bulananFilterBody.classList.contains('d-none');
      bulananFilterBody.classList.toggle('d-none', !opening);
      toggleBulananFilterBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
  }

  const dateSelect = document.getElementById('lap-h-tanggal');
  if (dateSelect) {
    dateSelect.addEventListener('change', function () {
      LaporanState.selectedDate = dateSelect.value;
      LaporanState.slides = [];
      const actionsWrap = document.getElementById('lap-story-actions');
      if (actionsWrap) actionsWrap.classList.add('d-none');
      const slidesWrap = document.getElementById('lap-slides-container');
      if (slidesWrap) {
        slidesWrap.innerHTML = '<div class="small text-muted text-center py-4">Tekan <strong>Generate Story WA (PNG)</strong> untuk membuat slide infografis sesuai tanggal terpilih.</div>';
      }
      refreshLaporanSelectionView();
    });
  }

  document.getElementById('btn-export-h-doc').addEventListener('click', async function () {
    const rows = getLaporanFilteredRows_();
    if (rows.length === 0) return;
    try {
      const res = await apiRequest('export_harian_doc', {
        rows: rows,
        tanggal: rows[0].tanggal,
        perihal: document.getElementById('lap-h-perihal').value.trim(),
        ringkasan: document.getElementById('lap-h-ringkasan').value.trim()
      }, {
        busy: true,
        busyMessage: 'Menyusun dokumen kop surat (.docx)...'
      });
      renderExportResult_('lap-h-output', res, 'doc');
      showToast('Dokumen laporan harian berhasil dibuat.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-export-h-pdf').addEventListener('click', function () {
    const rows = getLaporanFilteredRows_();
    exportLaporanHarianPdf_(rows);
  });

  document.getElementById('btn-export-h-xlsx').addEventListener('click', function () {
    const rows = getLaporanFilteredRows_();
    downloadLaporanHarianCsv_(rows);
  });

  document.getElementById('btn-save-rekap').addEventListener('click', async function () {
    const rows = getLaporanFilteredRows_();
    if (rows.length === 0) return;
    try {
      const res = await apiRequest('save_rekap', { rows: rows }, {
        busy: true,
        busyMessage: 'Menyimpan ke Rekap_Harian...'
      });
      showToast('Tersimpan ' + res.saved_count + ' baris baru (dilewati duplikat: ' + res.skipped_count + ').', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-gen-png').addEventListener('click', generateStoryWaSlides_);

  document.getElementById('btn-open-canva').addEventListener('click', function () {
    const url = window.AppState.user && window.AppState.user.canva_template_url
      ? window.AppState.user.canva_template_url.trim()
      : '';
    if (!url) {
      showToast('URL Template Canva belum diisi. Silakan atur di Tab Akun & Identitas.', 'warning');
      switchTab('akun');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  const shareWaBtn = document.getElementById('btn-share-wa');
  if (shareWaBtn) {
    shareWaBtn.addEventListener('click', shareToWhatsApp_);
  }

  document.getElementById('btn-download-all-slides').addEventListener('click', async function () {
    const slides = LaporanState.slides || [];
    if (slides.length === 0) return;
    for (let i = 0; i < slides.length; i++) {
      triggerDownloadDataUrl_(slides[i].dataUrl, slides[i].fileName);
      await new Promise(function (resolve) { setTimeout(resolve, 260); });
    }
    showToast('Mengunduh ' + slides.length + ' slide PNG.', 'success');
  });

  document.getElementById('btn-load-bulanan').addEventListener('click', loadBulananRekap_);

  document.getElementById('btn-export-b-doc').addEventListener('click', async function () {
    try {
      const res = await apiRequest('export_bulanan_doc', {
        bulan: document.getElementById('lap-b-bulan').value,
        tahun: document.getElementById('lap-b-tahun').value,
        kecamatan: document.getElementById('lap-b-kec').value,
        status_cuaca: document.getElementById('lap-b-status').value
      }, {
        busy: true,
        busyMessage: 'Menyusun laporan bulanan (.docx)...'
      });
      renderExportResult_('lap-b-output', res, 'doc');
      showToast('Dokumen laporan bulanan berhasil dibuat.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-export-b-xlsx').addEventListener('click', async function () {
    try {
      const res = await apiRequest('export_bulanan_xlsx', {
        bulan: document.getElementById('lap-b-bulan').value,
        tahun: document.getElementById('lap-b-tahun').value,
        kecamatan: document.getElementById('lap-b-kec').value,
        status_cuaca: document.getElementById('lap-b-status').value
      }, {
        busy: true,
        busyMessage: 'Menyusun file Excel bulanan (.xlsx)...'
      });
      renderExportResult_('lap-b-output', res, 'xlsx');
      showToast('File Excel laporan bulanan berhasil dibuat.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function triggerDownloadDataUrl_(dataUrl, fileName) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function renderExportResult_(containerId, res, kind) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const openUrl = kind === 'doc' ? res.doc_url : res.sheet_url;
  const openLabel = kind === 'doc' ? 'Buka Google Docs' : 'Buka Google Sheets';
  const dlUrl = kind === 'doc' ? res.docx_download_url : res.xlsx_download_url;
  const dlLabel = kind === 'doc' ? 'Unduh .docx' : 'Unduh .xlsx';
  el.innerHTML =
    '<div class="alert alert-success border-0 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0">' +
      '<div class="small"><strong><i class="bi bi-check-circle-fill me-1"></i>' + escapeHtml(res.file_name || 'File berhasil dibuat') + '</strong></div>' +
      '<div class="d-flex gap-2">' +
        '<a href="' + escapeHtml(openUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-light rounded-pill fw-semibold">' + openLabel + '</a>' +
        '<a href="' + escapeHtml(dlUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-success rounded-pill fw-semibold"><i class="bi bi-download me-1"></i>' + dlLabel + '</a>' +
      '</div>' +
    '</div>';
  el.classList.remove('d-none');
}

function refreshLaporanSelectionView() {
  const kecEl = document.getElementById('lap-b-kec');
  if (kecEl && window.AppState.kecamatanList.length > 0) {
    const prev = kecEl.value || 'all';
    let html = '<option value="all">Semua Kecamatan</option>';
    window.AppState.kecamatanList.forEach(function (k) {
      html += '<option value="' + escapeHtml(k) + '">' + escapeHtml(k) + '</option>';
    });
    kecEl.innerHTML = html;
    kecEl.value = window.AppState.kecamatanList.indexOf(prev) !== -1 ? prev : 'all';
    if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(kecEl);
  }
  if (typeof syncAllGlassSelectTriggers === 'function') {
    syncAllGlassSelectTriggers(document.getElementById('tab-laporan'));
  }

  const allSelected = Array.from(window.AppState.selectedMap.values());
  const emptyEl = document.getElementById('lap-harian-empty');
  const contentEl = document.getElementById('lap-harian-content');
  if (!emptyEl || !contentEl) return;

  if (allSelected.length === 0) {
    emptyEl.classList.remove('d-none');
    contentEl.classList.add('d-none');
    return;
  }
  emptyEl.classList.add('d-none');
  contentEl.classList.remove('d-none');

  const dates = getUniqueSortedDates_(allSelected);
  const dateEl = document.getElementById('lap-h-tanggal');
  const rows = getLaporanFilteredRows_();
  if (dateEl) {
    let optsHtml = '';
    dates.forEach(function (d) {
      optsHtml += '<option value="' + escapeHtml(d) + '">' + escapeHtml(formatTanggalIndo(d)) + '</option>';
    });
    if (dates.length > 1) {
      optsHtml += '<option value="all">Semua Tanggal (' + dates.length + ' hari)</option>';
    }
    dateEl.innerHTML = optsHtml;
    dateEl.value = LaporanState.selectedDate;
    if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(dateEl);
  }
  const hintEl = document.getElementById('lap-h-date-hint');
  if (hintEl) {
    hintEl.textContent = isMultiDateMode_(rows)
      ? ('Mode multi-tanggal: ' + formatDateRangeLabel_(rows))
      : ('Data sinkron untuk ' + formatTanggalIndo(LaporanState.selectedDate));
  }

  let normal = 0;
  let waspada = 0;
  let siaga = 0;
  rows.forEach(function (r) {
    if (r.status_cuaca === 'Siaga/Ekstrem') siaga++;
    else if (r.status_cuaca === 'Waspada Hujan') waspada++;
    else normal++;
  });
  document.getElementById('lap-h-total').textContent = String(rows.length);
  document.getElementById('lap-h-normal').textContent = String(normal);
  document.getElementById('lap-h-waspada').textContent = String(waspada);
  document.getElementById('lap-h-siaga').textContent = String(siaga);
  if (typeof initInteractiveEffects === 'function') {
    initInteractiveEffects(document.getElementById('tab-laporan'));
  }
}

function observeLaporanReveal_() {
  const scope = document.getElementById('lap-b-result');
  if (!scope) return;
  const targets = scope.querySelectorAll('.lap-reveal');
  if (targets.length === 0) return;

  if (typeof IntersectionObserver === 'undefined') {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  if (LaporanState.revealObserver) {
    LaporanState.revealObserver.disconnect();
  }

  const observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  LaporanState.revealObserver = observer;
  targets.forEach(function (el) {
    if (!el.classList.contains('is-visible')) {
      observer.observe(el);
    }
  });
}

async function loadBulananRekap_() {
  const bulan = document.getElementById('lap-b-bulan').value;
  const tahun = document.getElementById('lap-b-tahun').value;
  const kecamatan = document.getElementById('lap-b-kec').value;
  const status_cuaca = document.getElementById('lap-b-status').value;

  try {
    const res = await apiRequest('get_rekap_bulanan', {
      bulan: bulan,
      tahun: tahun,
      kecamatan: kecamatan,
      status_cuaca: status_cuaca
    }, {
      busy: true,
      busyMessage: 'Mengambil arsip Rekap_Harian...'
    });
    LaporanState.bulananRows = res.rows || [];
    LaporanState.bulananSummary = res.summary || {};
    const s = LaporanState.bulananSummary;
    document.getElementById('lap-b-result').classList.remove('d-none');
    document.getElementById('lap-b-hari').textContent = String(s.total_hari_lapor || 0);
    document.getElementById('lap-b-waspada').textContent = String(s.waspada || 0);
    document.getElementById('lap-b-siaga').textContent = String(s.siaga || 0);
    document.getElementById('lap-b-puncak').textContent = s.tanggal_puncak && s.tanggal_puncak !== '-' ? formatTanggalIndo(s.tanggal_puncak) : '-';
    document.getElementById('lap-b-puncak-n').textContent = (s.jumlah_puncak || 0) + ' kejadian Waspada/Ekstrem';

    const tableWrap = document.getElementById('lap-b-table-wrap');
    if (tableWrap) {
      tableWrap.classList.remove('is-visible');
    }

    const tbody = document.getElementById('lap-b-tbody');
    const list = s.per_kecamatan || [];
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-3 text-muted">Belum ada arsip untuk periode ini.</td></tr>';
      observeLaporanReveal_();
      return;
    }
    let html = '';
    for (let i = 0; i < list.length; i++) {
      const k = list[i];
      const delayStyle = i < 8 ? ' style="transition-delay:' + (i * 30) + 'ms;"' : '';
      html +=
        '<tr class="lap-reveal"' + delayStyle + '>' +
          '<td>' + (i + 1) + '</td>' +
          '<td class="fw-semibold">' + escapeHtml(k.kecamatan) + '</td>' +
          '<td class="text-success fw-semibold">' + k.normal + '</td>' +
          '<td style="color:var(--waspada);" class="fw-semibold">' + k.waspada + '</td>' +
          '<td class="text-danger fw-semibold">' + k.siaga + '</td>' +
          '<td class="fw-bold">' + k.total + '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;
    observeLaporanReveal_();
    if (typeof initInteractiveEffects === 'function') {
      initInteractiveEffects(document.getElementById('lap-b-result'));
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function loadImageEl_(src) {
  return new Promise(function (resolve) {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () { resolve(img); };
    img.onerror = function () { resolve(null); };
    img.src = src;
  });
}

function wrapTextLines_(ctx, text, maxWidth) {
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

function getSaranBySummary_(summary) {
  if (summary.siaga > 0) {
    return {
      title: 'SARAN / IMBAUAN (SIAGA / EKSTREM)',
      text: 'Waspada potensi banjir/genangan, pohon tumbang, dan sambaran petir. Hindari berteduh di bawah pohon atau papan reklame, serta tunda perjalanan jika tidak mendesak.',
      bg: '#fef2f2',
      border: '#ef4444',
      titleColor: '#b91c1c',
      textColor: '#7f1d1d'
    };
  }
  if (summary.waspada > 0) {
    return {
      title: 'SARAN / IMBAUAN (WASPADA HUJAN)',
      text: 'Berhati-hati saat berkendara karena jalan licin dan jarak pandang berkurang. Siapkan payung atau jas hujan sebelum beraktivitas di luar ruangan.',
      bg: '#fffbeb',
      border: '#f59e0b',
      titleColor: '#b45309',
      textColor: '#78350f'
    };
  }
  return {
    title: 'SARAN / IMBAUAN (KONDISI AMAN)',
    text: 'Kondisi cuaca relatif kondusif untuk beraktivitas. Tetap pantau pembaruan informasi prakiraan cuaca secara berkala.',
    bg: '#ecfdf5',
    border: '#10b981',
    titleColor: '#047857',
    textColor: '#064e3b'
  };
}

function drawStoryHeader_(ctx, W, tanggalStr, slideIdx, totalSlides) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 106);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 103, W, 3);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 33px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Sistem Laporan Cuaca OKU Timur', 44, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BPBD Kab. OKU Timur  ·  ' + tanggalStr + '  ·  Sumber: API BMKG', 44, 83);

  const badgeText = 'Slide ' + (slideIdx + 1) + '/' + totalSlides;
  drawRoundedRect_(ctx, W - 142, 37, 98, 30, 15, 'rgba(56, 189, 248, 0.16)', 'rgba(56, 189, 248, 0.55)', 1.2);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, W - 93, 57);
  ctx.textAlign = 'left';
}

function drawStoryFooter_(ctx, W, H) {
  const footerH = 48;
  const footerY = H - footerH;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, footerY, W, footerH);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, footerY, W, 2);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BPBD Kabupaten OKU Timur · Sumber Data: API BMKG', W / 2, footerY + 30);
  ctx.textAlign = 'left';
}

function drawCompactKpiRow_(ctx, y, summary) {
  const items = [
    { label: 'Total', value: summary.total, color: '#0284c7', bg: '#e0f2fe', border: '#7dd3fc' },
    { label: 'Normal', value: summary.normal, color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
    { label: 'Waspada', value: summary.waspada, color: '#b45309', bg: '#fffbeb', border: '#fcd34d' },
    { label: 'Siaga/Ekstrem', value: summary.siaga, color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' }
  ];
  const gap = 14;
  const cardW = (992 - gap * 3) / 4;
  const cardH = 68;
  items.forEach(function (it, i) {
    const x = 44 + i * (cardW + gap);
    drawRoundedRect_(ctx, x, y, cardW, cardH, 12, it.bg, it.border, 1.5);
    ctx.fillStyle = it.color;
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(it.label.toUpperCase(), x + 16, y + 24);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(it.value), x + 16, y + 55);
  });
}

function truncateText_(ctx, text, maxWidth) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  let out = s;
  while (out.length > 3 && ctx.measureText(out + '…').width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function getSlotTableCols_(hasDateCol) {
  if (hasDateCol) {
    return [
      { label: 'No', width: 38 },
      { label: 'Kecamatan', width: 176 },
      { label: 'Desa / Kelurahan', width: 192 },
      { label: 'Tgl', width: 64 },
      { label: 'Jam', width: 64 },
      { label: 'Cuaca & Hujan', width: 248 },
      { label: 'T/RH/Angin', width: 108 },
      { label: 'Status', width: 102 }
    ];
  }
  return [
    { label: 'No', width: 44 },
    { label: 'Kecamatan', width: 196 },
    { label: 'Desa / Kelurahan', width: 214 },
    { label: 'Jam', width: 72 },
    { label: 'Cuaca & Hujan', width: 254 },
    { label: 'T/RH/Angin', width: 110 },
    { label: 'Status', width: 102 }
  ];
}

function buildStoryBlocks_(sortedRows, summary, hasDateCol) {
  const slotOrder = [
    { key: 'Pagi', label: 'PAGI (06:00–11:59 WIB)' },
    { key: 'Siang', label: 'SIANG (12:00–15:59 WIB)' },
    { key: 'Petang', label: 'PETANG (16:00–18:59 WIB)' },
    { key: 'Malam', label: 'MALAM (19:00–05:59 WIB)' }
  ];
  const rank = { 'Siaga/Ekstrem': 0, 'Waspada Hujan': 1, 'Normal': 2 };

  const blocks = [];
  slotOrder.forEach(function (slotInfo) {
    const alertRows = sortedRows.filter(function (r) {
      return normalizeNameKey(r.slot_waktu) === normalizeNameKey(slotInfo.key) && r.status_cuaca !== 'Normal';
    }).sort(function (a, b) {
      const ra = rank[a.status_cuaca] != null ? rank[a.status_cuaca] : 3;
      const rb = rank[b.status_cuaca] != null ? rank[b.status_cuaca] : 3;
      if (ra !== rb) return ra - rb;
      if (hasDateCol && a.tanggal !== b.tanggal) return String(a.tanggal || '').localeCompare(String(b.tanggal || ''));
      const ka = resolveKecName(a.kecamatan, a.kode_adm4);
      const kb = resolveKecName(b.kecamatan, b.kode_adm4);
      if (ka !== kb) return ka.localeCompare(kb);
      const da = a.desa_kelurahan || '';
      const db = b.desa_kelurahan || '';
      if (da !== db) return da.localeCompare(db);
      return (a.jam_bmkg || '').localeCompare(b.jam_bmkg || '');
    });

    blocks.push({
      type: 'slot_header',
      slotKey: slotInfo.key,
      label: slotInfo.label,
      count: alertRows.length,
      h: 40
    });

    if (alertRows.length === 0) {
      blocks.push({
        type: 'slot_aman',
        slotKey: slotInfo.key,
        h: 52
      });
    } else {
      blocks.push({
        type: 'table_header',
        slotKey: slotInfo.key,
        slotLabel: slotInfo.label,
        hasDateCol: hasDateCol,
        h: 36
      });
      alertRows.forEach(function (r, idx) {
        blocks.push({
          type: 'table_row',
          slotKey: slotInfo.key,
          slotLabel: slotInfo.label,
          hasDateCol: hasDateCol,
          row: r,
          rowNo: idx + 1,
          isAlt: idx % 2 === 1,
          h: 46
        });
      });
    }
    blocks.push({ type: 'spacer', h: 16 });
  });

  const saran = getSaranBySummary_(summary);
  const measureCtx = document.createElement('canvas').getContext('2d');
  measureCtx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  const saranLines = wrapTextLines_(measureCtx, saran.text, 928);
  blocks.push({
    type: 'saran_box',
    saran: saran,
    lines: saranLines,
    h: 56 + saranLines.length * 26 + 18
  });

  return blocks;
}

function packBlocksIntoSlides_(blocks, firstStartY, nextStartY, maxBottomY) {
  const slides = [];
  let current = { isFirst: true, items: [], y: firstStartY };

  const pushNewSlide = function () {
    slides.push(current);
    current = { isFirst: false, items: [], y: nextStartY };
  };

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'spacer') {
      if (current.y + b.h <= maxBottomY) {
        current.y += b.h;
      }
      continue;
    }

    let neededH = b.h;
    if (b.type === 'slot_header' && i + 1 < blocks.length) {
      neededH += blocks[i + 1].h;
      if (blocks[i + 1].type === 'table_header' && i + 2 < blocks.length) {
        neededH += blocks[i + 2].h;
      }
    }

    if (current.y + neededH > maxBottomY && current.items.length > 0) {
      pushNewSlide();
      if (b.type === 'table_row') {
        const contHeader = { type: 'slot_header', slotKey: b.slotKey, label: b.slotLabel + ' (Lanjutan)', count: -1, h: 40 };
        const tHeader = { type: 'table_header', slotKey: b.slotKey, slotLabel: b.slotLabel, hasDateCol: b.hasDateCol, h: 36 };
        current.items.push({ block: contHeader, y: current.y });
        current.y += contHeader.h;
        current.items.push({ block: tHeader, y: current.y });
        current.y += tHeader.h;
      }
    }

    current.items.push({ block: b, y: current.y });
    current.y += b.h;
  }

  if (current.items.length > 0) {
    slides.push(current);
  }
  return slides;
}

function renderBlockOnCanvas_(ctx, block, y, W) {
  const x = 44;
  const w = W - 88;
  const cols = getSlotTableCols_(Boolean(block.hasDateCol));

  if (block.type === 'slot_header') {
    const isAman = block.count === 0;
    const bg = isAman ? '#ecfdf5' : '#0f172a';
    const textCol = isAman ? '#065f46' : '#ffffff';
    drawRoundedRect_(ctx, x, y, w, block.h - 4, 8, bg, isAman ? '#6ee7b7' : '#0f172a', 1);
    ctx.fillStyle = textCol;
    ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(block.label, x + 16, y + 24);
    if (block.count >= 0) {
      const rightTxt = block.count === 0 ? 'AMAN' : (block.count + ' Peringatan');
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(rightTxt, x + w - 16, y + 23);
      ctx.textAlign = 'left';
    }
    return;
  }

  if (block.type === 'slot_aman') {
    drawRoundedRect_(ctx, x, y, w, block.h - 4, 8, '#f0fdf4', '#bbf7d0', 1.2);
    ctx.fillStyle = '#15803d';
    ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Aman', x + w / 2, y + 31);
    ctx.textAlign = 'left';
    return;
  }

  if (block.type === 'table_header') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, y, w, block.h);
    let cx = x + 10;
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    cols.forEach(function (c) {
      ctx.fillText(c.label, cx, y + 23);
      cx += c.width;
    });
    return;
  }

  if (block.type === 'table_row') {
    const r = block.row;
    ctx.fillStyle = block.isAlt ? '#f8fafc' : '#ffffff';
    ctx.fillRect(x, y, w, block.h);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, block.h);

    const kecName = resolveKecName(r.kecamatan, r.kode_adm4);
    const durStr = Number(r.durasi_hujan_jam) > 0 ? (' · ' + r.durasi_hujan_jam + 'j (' + (r.rentang_hujan || '-') + ')') : '';
    const midY = y + block.h / 2 + 5;
    let cx = x + 10;

    let colIdx = 0;
    ctx.fillStyle = '#475569';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(block.rowNo), cx, midY);
    cx += cols[colIdx++].width;

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, kecName, cols[colIdx].width - 10), cx, midY);
    cx += cols[colIdx++].width;

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, r.desa_kelurahan, cols[colIdx].width - 10), cx, midY);
    cx += cols[colIdx++].width;

    if (block.hasDateCol) {
      ctx.fillStyle = '#0284c7';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(formatShortDateId_(r.tanggal), cx, midY);
      cx += cols[colIdx++].width;
    }

    ctx.fillStyle = '#334155';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(r.jam_bmkg || '-'), cx, midY);
    cx += cols[colIdx++].width;

    ctx.fillStyle = '#0f172a';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, (r.cuaca_nama || '-') + durStr, cols[colIdx].width - 10), cx, midY);
    cx += cols[colIdx++].width;

    ctx.fillStyle = '#475569';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.suhu_c + '°/' + r.rh_persen + '%/' + r.angin_kmj, cx, midY);
    cx += cols[colIdx++].width;

    const isSiaga = r.status_cuaca === 'Siaga/Ekstrem';
    const pillBg = isSiaga ? '#fee2e2' : '#fef3c7';
    const pillColor = isSiaga ? '#b91c1c' : '#b45309';
    const shortStatus = isSiaga ? 'SIAGA' : 'WASPADA';
    drawRoundedRect_(ctx, cx, y + (block.h - 24) / 2, 86, 24, 12, pillBg, pillColor, 1);
    ctx.fillStyle = pillColor;
    ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(shortStatus, cx + 43, y + block.h / 2 + 4);
    ctx.textAlign = 'left';
    return;
  }

  if (block.type === 'saran_box') {
    const s = block.saran;
    drawRoundedRect_(ctx, x, y, w, block.h, 14, s.bg, s.border, 2);
    ctx.fillStyle = s.titleColor;
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(s.title, x + 24, y + 32);
    ctx.fillStyle = s.textColor;
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    let ly = y + 60;
    block.lines.forEach(function (line) {
      ctx.fillText(line, x + 24, ly);
      ly += 26;
    });
  }
}

async function generateStoryWaSlides_() {
  const rows = getLaporanFilteredRows_();
  if (rows.length === 0) {
    showToast('Pilih minimal satu baris data dari Tab Tabel Laporan.', 'warning');
    return;
  }

  const btn = document.getElementById('btn-gen-png');
  if (btn) btn.disabled = true;
  setBusy(true, 'Membuat Infografis Story WA (1080×1920)...');

  try {
    const summary = summarizeLocalRows(rows);
    const multiDate = isMultiDateMode_(rows);
    const tanggalStr = formatDateRangeLabel_(rows);

    const coordMap = window.AppState.coordMap || {};
    const markerByAdm4 = {};
    const sevRank = { 'Normal': 1, 'Waspada Hujan': 2, 'Siaga/Ekstrem': 3 };
    rows.forEach(function (r) {
      const c = coordMap[r.kode_adm4] || { lat: r.lat, lng: r.lng };
      if (c.lat == null || c.lng == null) return;
      const existing = markerByAdm4[r.kode_adm4];
      if (!existing || (sevRank[r.status_cuaca] || 0) >= (sevRank[existing.status_cuaca] || 0)) {
        markerByAdm4[r.kode_adm4] = Object.assign({}, r, { lat: c.lat, lng: c.lng });
      }
    });
    const selectedMarkers = Object.keys(markerByAdm4).map(function (k) {
      return markerByAdm4[k];
    });

    let mapDataUrl = '';
    if (typeof window.captureDashboardMapDataUrl === 'function') {
      mapDataUrl = await window.captureDashboardMapDataUrl({
        width: 992,
        height: 360,
        dpr: 1,
        withFooter: false,
        overrideMarkersOnly: selectedMarkers.length > 0,
        markers: selectedMarkers
      });
    }
    const mapImg = await loadImageEl_(mapDataUrl);

    const W = 1080;
    const H = 1920;
    const firstStartY = 124 + 80 + 394 + 14;
    const nextStartY = 128;
    const maxBottomY = H - 64;

    const blocks = buildStoryBlocks_(rows, summary, multiDate);
    const packedSlides = packBlocksIntoSlides_(blocks, firstStartY, nextStartY, maxBottomY);
    const totalSlides = packedSlides.length;
    const slides = [];

    for (let s = 0; s < totalSlides; s++) {
      const slideData = packedSlides[s];
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);

      drawStoryHeader_(ctx, W, tanggalStr, s, totalSlides);

      if (slideData.isFirst) {
        drawCompactKpiRow_(ctx, 124, summary);

        const mapBoxY = 206;
        drawRoundedRect_(ctx, 44, mapBoxY, 992, 382, 14, '#ffffff', '#cbd5e1', 1.5);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Peta Sebaran Aktif Dashboard', 60, mapBoxY + 26);
        if (mapImg) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(56, mapBoxY + 36, 968, 318);
          ctx.clip();
          const scale = Math.max(968 / mapImg.width, 318 / mapImg.height);
          const dw = mapImg.width * scale;
          const dh = mapImg.height * scale;
          ctx.drawImage(mapImg, 56 + (968 - dw) / 2, mapBoxY + 36 + (318 - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('Peta belum tersedia.', 60, mapBoxY + 198);
        }
        ctx.fillStyle = '#475569';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Hijau: Normal   |   Kuning: Waspada Hujan   |   Merah: Siaga/Ekstrem', 60, mapBoxY + 371);
      }

      slideData.items.forEach(function (item) {
        renderBlockOnCanvas_(ctx, item.block, item.y, W);
      });

      drawStoryFooter_(ctx, W, H);

      const fileName = 'StoryWA_Laporan_Cuaca_OKUT_' + (rows[0] ? rows[0].tanggal : getTodayIsoWib()) + '_Slide_' + (s + 1) + '_dari_' + totalSlides + '.png';
      slides.push({
        index: s + 1,
        total: totalSlides,
        fileName: fileName,
        dataUrl: canvas.toDataURL('image/png')
      });
    }

    LaporanState.slides = slides;
    renderStorySlidesPreview_(slides);
    showToast('Berhasil membuat ' + totalSlides + ' slide Story WA (1080×1920).', 'success');
  } catch (err) {
    showToast('Gagal membuat infografis: ' + err.message, 'error');
  } finally {
    setBusy(false);
    if (btn) btn.disabled = false;
  }
}

function renderStorySlidesPreview_(slides) {
  const wrap = document.getElementById('lap-slides-container');
  const meta = document.getElementById('lap-slides-meta');
  const actionsWrap = document.getElementById('lap-story-actions');
  const dlAllBtn = document.getElementById('btn-download-all-slides');
  if (!wrap) return;

  if (meta) {
    meta.textContent = slides.length + ' slide PNG (1080×1920 px, 9:16 Story WA) siap diunduh dan dibagikan.';
  }
  if (actionsWrap) {
    actionsWrap.classList.toggle('d-none', slides.length === 0);
  }
  if (dlAllBtn) {
    dlAllBtn.innerHTML = '<i class="bi bi-download"></i><span>Unduh Semua Slide (' + slides.length + ')</span>';
  }

  let html = '<div id="lap-slides-carousel" class="story-slides-carousel">';
  slides.forEach(function (sl, idx) {
    html +=
      '<div class="story-slide-card" data-slide-index="' + idx + '">' +
        '<img src="' + sl.dataUrl + '" alt="Slide ' + sl.index + ' dari ' + sl.total + '">' +
        '<div class="story-slide-footer">' +
          '<span class="small fw-semibold text-secondary">Slide ' + sl.index + '/' + sl.total + '</span>' +
          '<a class="btn btn-sm btn-dark rounded-pill px-2 py-1" style="font-size:12px;" href="' + sl.dataUrl + '" download="' + escapeHtml(sl.fileName) + '">' +
            '&#8595; Unduh' +
          '</a>' +
        '</div>' +
      '</div>';
  });
  html += '</div>';

  if (slides.length > 1) {
    html += '<div id="lap-slide-dots" class="slide-dots" role="tablist" aria-label="Navigasi slide infografis">';
    slides.forEach(function (sl, idx) {
      html += '<button type="button" class="slide-dot' + (idx === 0 ? ' active' : '') + '" data-dot-index="' + idx + '" aria-label="Slide ' + sl.index + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '"></button>';
    });
    html += '</div>';
  }

  wrap.innerHTML = html;

  const carousel = document.getElementById('lap-slides-carousel');
  const dotsWrap = document.getElementById('lap-slide-dots');
  if (carousel && dotsWrap) {
    const cards = Array.prototype.slice.call(carousel.querySelectorAll('.story-slide-card'));
    const dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.slide-dot'));

    const setActiveDot = function (activeIdx) {
      dots.forEach(function (d, i) {
        const isActive = i === activeIdx;
        d.classList.toggle('active', isActive);
        d.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    };

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        const idx = Number(dot.getAttribute('data-dot-index')) || 0;
        const target = cards[idx];
        if (!target) return;
        const targetLeft = target.offsetLeft - (carousel.clientWidth - target.offsetWidth) / 2;
        carousel.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        setActiveDot(idx);
      });
    });

    let scrollTicking = false;
    const syncDotsOnScroll = function () {
      const center = carousel.scrollLeft + carousel.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      cards.forEach(function (card, i) {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - cardCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      setActiveDot(bestIdx);
      scrollTicking = false;
    };

    carousel.addEventListener('scroll', function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(syncDotsOnScroll);
      }
    }, { passive: true });
  }

  if (typeof initInteractiveEffects === 'function') {
    initInteractiveEffects(wrap);
  }
}

function drawRoundedRect_(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth || 1;
    ctx.stroke();
  }
}
