const LaporanState = {
  bulananRows: [],
  bulananSummary: null,
  lastInfografisDataUrl: ''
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
    '<ul class="nav nav-pills gap-2 mb-3" role="tablist">' +
      '<li class="nav-item"><button class="nav-link active rounded-pill fw-bold" data-bs-toggle="pill" data-bs-target="#lap-harian" type="button"><i class="bi bi-calendar-day me-1"></i>Laporan Harian</button></li>' +
      '<li class="nav-item"><button class="nav-link rounded-pill fw-bold" data-bs-toggle="pill" data-bs-target="#lap-bulanan" type="button"><i class="bi bi-calendar-month me-1"></i>Laporan Bulanan (e-Kinerja)</button></li>' +
    '</ul>' +

    '<div class="tab-content">' +
      '<div class="tab-pane fade show active" id="lap-harian">' +
        '<div id="lap-harian-empty" class="panel-card p-4 text-center d-none">' +
          '<i class="bi bi-inbox fs-1 text-muted"></i>' +
          '<h3 class="h6 fw-bold mt-2">Belum ada data cuaca dipilih</h3>' +
          '<p class="small text-muted mb-3">Silakan pilih desa/jam terlebih dahulu dari Tab 2 (Tabel Laporan).</p>' +
          '<button type="button" class="btn btn-primary btn-sm rounded-pill px-3" onclick="switchTab(\'tabel\')"><i class="bi bi-table me-1"></i>Buka Tabel Laporan</button>' +
        '</div>' +

        '<div id="lap-harian-content">' +
          '<div class="row g-3 mb-3">' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-total"><div><div class="small text-muted fw-semibold">Terpilih</div><div id="lap-h-total" class="stat-value">0</div></div><div class="stat-icon bg-primary-subtle text-primary"><i class="bi bi-check2-square"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-normal"><div><div class="small text-muted fw-semibold">Normal</div><div id="lap-h-normal" class="stat-value text-success">0</div></div><div class="stat-icon" style="background:var(--normal-bg);color:var(--normal);"><i class="bi bi-sun-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-waspada"><div><div class="small text-muted fw-semibold">Waspada Hujan</div><div id="lap-h-waspada" class="stat-value" style="color:var(--waspada);">0</div></div><div class="stat-icon" style="background:var(--waspada-bg);color:var(--waspada);"><i class="bi bi-cloud-rain-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-siaga"><div><div class="small text-muted fw-semibold">Siaga / Ekstrem</div><div id="lap-h-siaga" class="stat-value text-danger">0</div></div><div class="stat-icon" style="background:var(--siaga-bg);color:var(--siaga);"><i class="bi bi-cloud-lightning-rain-fill"></i></div></div></div>' +
          '</div>' +

          '<div class="row g-3">' +
            '<div class="col-12 col-lg-7">' +
              '<div class="panel-card p-3 mb-3">' +
                '<h3 class="h6 fw-extrabold mb-3"><i class="bi bi-file-earmark-check text-primary me-1"></i>Metadata Laporan Harian</h3>' +
                '<div class="row g-2 mb-3">' +
                  '<div class="col-12 col-md-6">' +
                    '<label class="form-label small fw-semibold mb-1">Nomor Surat (opsional)</label>' +
                    '<input id="lap-h-nomor" type="text" class="form-control form-control-sm rounded-3" placeholder="Otomatis jika dikosongkan">' +
                  '</div>' +
                  '<div class="col-12 col-md-6">' +
                    '<label class="form-label small fw-semibold mb-1">Perihal (opsional)</label>' +
                    '<input id="lap-h-perihal" type="text" class="form-control form-control-sm rounded-3" placeholder="Otomatis jika dikosongkan">' +
                  '</div>' +
                  '<div class="col-12">' +
                    '<label class="form-label small fw-semibold mb-1">Narasi Ringkasan (opsional)</label>' +
                    '<textarea id="lap-h-ringkasan" rows="3" class="form-control form-control-sm rounded-3" placeholder="Narasi ringkas otomatis dibuat jika dikosongkan..."></textarea>' +
                  '</div>' +
                '</div>' +

                '<div class="d-flex flex-wrap gap-2">' +
                  '<button id="btn-save-rekap" type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-database-add me-1"></i>Simpan ke Rekap Harian</button>' +
                  '<button id="btn-export-h-doc" type="button" class="btn btn-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-word me-1"></i>Buat Google Docs / .docx</button>' +
                  '<button id="btn-export-h-xlsx" type="button" class="btn btn-success btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-excel me-1"></i>Buat Excel / .xlsx</button>' +
                  '<button id="btn-gen-png" type="button" class="btn btn-dark btn-sm rounded-pill fw-semibold"><i class="bi bi-image me-1"></i>Generate Infografis .png</button>' +
                  '<button id="btn-open-canva" type="button" class="btn btn-outline-info btn-sm rounded-pill fw-semibold"><i class="bi bi-palette me-1"></i>Buka Template Canva</button>' +
                '</div>' +

                '<div id="lap-h-output" class="mt-3 d-none"></div>' +
              '</div>' +
            '</div>' +

            '<div class="col-12 col-lg-5">' +
              '<div class="panel-card p-3">' +
                '<div class="d-flex align-items-center justify-content-between mb-2">' +
                  '<h3 class="h6 fw-extrabold mb-0"><i class="bi bi-card-image text-primary me-1"></i>Preview Infografis PNG</h3>' +
                  '<a id="btn-download-png" class="btn btn-sm btn-outline-dark rounded-pill d-none" download="Infografis_Cuaca_OKUT.png"><i class="bi bi-download me-1"></i>Unduh PNG</a>' +
                '</div>' +
                '<div class="infografis-canvas-wrap">' +
                  '<canvas id="infografis-canvas" width="1080" height="1350"></canvas>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="tab-pane fade" id="lap-bulanan">' +
        '<div class="panel-card p-3 mb-3">' +
          '<h3 class="h6 fw-extrabold mb-3"><i class="bi bi-sliders text-primary me-1"></i>Filter Arsip Rekap_Harian</h3>' +
          '<div class="row g-2 align-items-end">' +
            '<div class="col-6 col-md-3">' +
              '<label class="form-label small fw-semibold mb-1">Bulan</label>' +
              '<select id="lap-b-bulan" class="form-select form-select-sm rounded-3">' + monthOptions + '</select>' +
            '</div>' +
            '<div class="col-6 col-md-2">' +
              '<label class="form-label small fw-semibold mb-1">Tahun</label>' +
              '<select id="lap-b-tahun" class="form-select form-select-sm rounded-3">' + yearOptions + '</select>' +
            '</div>' +
            '<div class="col-6 col-md-3">' +
              '<label class="form-label small fw-semibold mb-1">Kecamatan (opsional)</label>' +
              '<select id="lap-b-kec" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan</option></select>' +
            '</div>' +
            '<div class="col-6 col-md-2">' +
              '<label class="form-label small fw-semibold mb-1">Status (opsional)</label>' +
              '<select id="lap-b-status" class="form-select form-select-sm rounded-3">' +
                '<option value="all">Semua</option>' +
                '<option value="Waspada Hujan">Waspada Hujan</option>' +
                '<option value="Siaga/Ekstrem">Siaga/Ekstrem</option>' +
                '<option value="Normal">Normal</option>' +
              '</select>' +
            '</div>' +
            '<div class="col-12 col-md-2">' +
              '<button id="btn-load-bulanan" type="button" class="btn btn-primary btn-sm rounded-pill w-100 fw-bold">Muat Rekap</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div id="lap-b-result" class="d-none">' +
          '<div class="row g-3 mb-3">' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-total"><div><div class="small text-muted fw-semibold">Total Hari Lapor</div><div id="lap-b-hari" class="stat-value">0</div></div><div class="stat-icon bg-primary-subtle text-primary"><i class="bi bi-calendar-check"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-waspada"><div><div class="small text-muted fw-semibold">Waspada Hujan</div><div id="lap-b-waspada" class="stat-value" style="color:var(--waspada);">0</div></div><div class="stat-icon" style="background:var(--waspada-bg);color:var(--waspada);"><i class="bi bi-cloud-rain-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-siaga"><div><div class="small text-muted fw-semibold">Siaga / Ekstrem</div><div id="lap-b-siaga" class="stat-value text-danger">0</div></div><div class="stat-icon" style="background:var(--siaga-bg);color:var(--siaga);"><i class="bi bi-exclamation-octagon-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-normal"><div><div class="small text-muted fw-semibold">Tanggal Puncak</div><div id="lap-b-puncak" class="fw-extrabold fs-6">-</div><div id="lap-b-puncak-n" class="small text-muted">0 kejadian</div></div><div class="stat-icon" style="background:var(--normal-bg);color:var(--normal);"><i class="bi bi-graph-up-arrow"></i></div></div></div>' +
          '</div>' +

          '<div class="panel-card p-3 mb-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
              '<h3 class="h6 fw-extrabold mb-0">Akumulasi per Kecamatan</h3>' +
              '<div class="d-flex flex-wrap gap-2">' +
                '<button id="btn-export-b-doc" type="button" class="btn btn-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-word me-1"></i>Ekspor Bulanan .docx</button>' +
                '<button id="btn-export-b-xlsx" type="button" class="btn btn-success btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-excel me-1"></i>Ekspor Bulanan .xlsx</button>' +
              '</div>' +
            '</div>' +
            '<div id="lap-b-output" class="mb-3 d-none"></div>' +
            '<div class="table-responsive">' +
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
  refreshLaporanSelectionView();
}

function bindLaporanEvents_() {
  document.getElementById('btn-save-rekap').addEventListener('click', async function () {
    const rows = Array.from(window.AppState.selectedMap.values());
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

  document.getElementById('btn-export-h-doc').addEventListener('click', async function () {
    const rows = Array.from(window.AppState.selectedMap.values());
    if (rows.length === 0) return;
    try {
      const res = await apiRequest('export_harian_doc', {
        rows: rows,
        tanggal: rows[0].tanggal,
        nomor_surat: document.getElementById('lap-h-nomor').value.trim(),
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

  document.getElementById('btn-export-h-xlsx').addEventListener('click', async function () {
    const rows = Array.from(window.AppState.selectedMap.values());
    if (rows.length === 0) return;
    try {
      const res = await apiRequest('export_harian_xlsx', {
        rows: rows,
        tanggal: rows[0].tanggal
      }, {
        busy: true,
        busyMessage: 'Menyusun file Excel (.xlsx)...'
      });
      renderExportResult_('lap-h-output', res, 'xlsx');
      showToast('File Excel laporan harian berhasil dibuat.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-gen-png').addEventListener('click', generateInfografisPng_);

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
  if (kecEl && kecEl.options.length <= 1 && window.AppState.kecamatanList.length > 0) {
    let html = '<option value="all">Semua Kecamatan</option>';
    window.AppState.kecamatanList.forEach(function (k) {
      html += '<option value="' + escapeHtml(k) + '">' + escapeHtml(k) + '</option>';
    });
    kecEl.innerHTML = html;
  }

  const rows = Array.from(window.AppState.selectedMap.values());
  const emptyEl = document.getElementById('lap-harian-empty');
  const contentEl = document.getElementById('lap-harian-content');
  if (!emptyEl || !contentEl) return;

  if (rows.length === 0) {
    emptyEl.classList.remove('d-none');
    contentEl.classList.add('d-none');
    return;
  }
  emptyEl.classList.add('d-none');
  contentEl.classList.remove('d-none');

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
  generateInfografisPng_();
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

    const tbody = document.getElementById('lap-b-tbody');
    const list = s.per_kecamatan || [];
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-3 text-muted">Belum ada arsip untuk periode ini.</td></tr>';
      return;
    }
    let html = '';
    for (let i = 0; i < list.length; i++) {
      const k = list[i];
      html +=
        '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td class="fw-semibold">' + escapeHtml(k.kecamatan) + '</td>' +
          '<td class="text-success fw-semibold">' + k.normal + '</td>' +
          '<td style="color:var(--waspada);" class="fw-semibold">' + k.waspada + '</td>' +
          '<td class="text-danger fw-semibold">' + k.siaga + '</td>' +
          '<td class="fw-bold">' + k.total + '</td>' +
        '</tr>';
    }
    tbody.innerHTML = html;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function generateInfografisPng_() {
  const canvas = document.getElementById('infografis-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const rows = Array.from(window.AppState.selectedMap.values());
  const user = window.AppState.user || {};

  let normal = 0;
  let waspada = 0;
  let siaga = 0;
  const alerts = [];
  rows.forEach(function (r) {
    if (r.status_cuaca === 'Siaga/Ekstrem') {
      siaga++;
      alerts.push(r);
    } else if (r.status_cuaca === 'Waspada Hujan') {
      waspada++;
      alerts.push(r);
    } else {
      normal++;
    }
  });

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.32, '#1e3a5f');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 240);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 234, W, 6);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PERINGATAN DINI CUACA · SI-CUACA OKUT', 60, 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Kabupaten OKU Timur', 60, 140);

  const tanggalStr = rows[0] ? formatTanggalIndo(rows[0].tanggal) : formatTanggalIndo(new Date().toISOString().slice(0, 10));
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Periode Pemantauan: ' + tanggalStr + '  |  Sumber: BMKG', 60, 195);

  const cardY = 278;
  const cardW = 300;
  const cardH = 148;
  const cards = [
    { label: 'NORMAL', value: normal, color: '#059669', bg: '#ecfdf5' },
    { label: 'WASPADA HUJAN', value: waspada, color: '#d97706', bg: '#fffbeb' },
    { label: 'SIAGA / EKSTREM', value: siaga, color: '#dc2626', bg: '#fef2f2' }
  ];
  cards.forEach(function (c, i) {
    const x = 60 + i * 330;
    drawRoundedRect_(ctx, x, cardY, cardW, cardH, 22, c.bg, c.color, 3);
    ctx.fillStyle = c.color;
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(c.label, x + 28, cardY + 46);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 62px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(c.value), x + 28, cardY + 114);
  });

  drawRoundedRect_(ctx, 60, 462, 960, 320, 22, '#ffffff', '#cbd5e1', 2);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Sebaran Titik Wilayah Terpilih (' + rows.length + ' data)', 92, 512);

  const coordLookup = {};
  (window.AppState.wilayahList || []).forEach(function (w) {
    coordLookup[w.kode_adm4] = { lat: w.lat, lng: w.lng };
  });
  const pts = [];
  rows.forEach(function (r) {
    const c = coordLookup[r.kode_adm4] || { lat: r.lat, lng: r.lng };
    if (c && c.lat != null && c.lng != null) {
      pts.push({ lat: Number(c.lat), lng: Number(c.lng), status: r.status_cuaca });
    }
  });
  drawMiniMapPlot_(ctx, 92, 535, 896, 218, pts);

  drawRoundedRect_(ctx, 60, 814, 960, 330, 22, '#ffffff', '#cbd5e1', 2);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Daftar Prioritas Waspada / Ekstrem', 92, 864);

  if (alerts.length === 0) {
    ctx.fillStyle = '#059669';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tidak ada wilayah berstatus Waspada atau Siaga/Ekstrem.', 92, 965);
  } else {
    alerts.sort(function (a, b) {
      const rank = { 'Siaga/Ekstrem': 2, 'Waspada Hujan': 1 };
      return (rank[b.status_cuaca] || 0) - (rank[a.status_cuaca] || 0);
    });
    const maxItems = Math.min(alerts.length, 6);
    for (let i = 0; i < maxItems; i++) {
      const a = alerts[i];
      const y = 918 + i * 38;
      ctx.fillStyle = a.status_cuaca === 'Siaga/Ekstrem' ? '#dc2626' : '#d97706';
      ctx.beginPath();
      ctx.arc(104, y - 9, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      const dur = Number(a.durasi_hujan_jam) > 0 ? (' · ' + a.durasi_hujan_jam + ' jam') : '';
      const line = a.desa_kelurahan + ' (Kec. ' + a.kecamatan + ') — ' + a.cuaca_nama + ' ' + a.jam_bmkg + ' WIB' + dur;
      ctx.fillText(line.slice(0, 68), 124, y);
    }
    if (alerts.length > maxItems) {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('... dan ' + (alerts.length - maxItems) + ' data Waspada/Ekstrem lainnya.', 124, 1128);
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 1178, W, 172);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(user.nama_lengkap || 'Pelapor SI-CUACA OKUT', 60, 1236);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((user.jabatan || '-') + '  |  NIP. ' + (user.nip || '-'), 60, 1272);
  ctx.fillText(user.unit_kerja || 'BPBD Kabupaten OKU Timur', 60, 1304);

  const finalizeDownload = function () {
    const dlBtn = document.getElementById('btn-download-png');
    try {
      const url = canvas.toDataURL('image/png');
      LaporanState.lastInfografisDataUrl = url;
      if (dlBtn) {
        dlBtn.href = url;
        dlBtn.download = 'Infografis_Cuaca_OKUT_' + (rows[0] ? rows[0].tanggal : 'harian') + '.png';
        dlBtn.classList.remove('d-none');
      }
    } catch (e) {
      return;
    }
  };

  if (user.show_ttd_png && user.ttd_base64) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      drawRoundedRect_(ctx, 790, 1200, 230, 120, 14, 'rgba(255,255,255,0.95)', '#38bdf8', 2);
      const ratio = Math.min(200 / img.width, 96 / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, 790 + (230 - dw) / 2, 1200 + (120 - dh) / 2, dw, dh);
      finalizeDownload();
    };
    img.onerror = finalizeDownload;
    img.src = user.ttd_base64;
  } else {
    finalizeDownload();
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

function drawMiniMapPlot_(ctx, x, y, w, h, pts) {
  drawRoundedRect_(ctx, x, y, w, h, 14, '#e0f2fe', '#bae6fd', 1.5);
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.14)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 6; gx++) {
    const px = x + (w / 6) * gx;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  for (let gy = 1; gy < 4; gy++) {
    const py = y + (h / 4) * gy;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
  if (pts.length === 0) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Koordinat peta belum tersedia.', x + 24, y + h / 2 + 8);
    return;
  }
  let minLat = pts[0].lat;
  let maxLat = pts[0].lat;
  let minLng = pts[0].lng;
  let maxLng = pts[0].lng;
  pts.forEach(function (p) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lng < minLng) minLng = p.lng;
    if (p.lng > maxLng) maxLng = p.lng;
  });
  const padLat = Math.max((maxLat - minLat) * 0.15, 0.04);
  const padLng = Math.max((maxLng - minLng) * 0.15, 0.04);
  minLat -= padLat;
  maxLat += padLat;
  minLng -= padLng;
  maxLng += padLng;

  pts.forEach(function (p) {
    const px = x + 20 + ((p.lng - minLng) / (maxLng - minLng)) * (w - 40);
    const py = y + h - 20 - ((p.lat - minLat) / (maxLat - minLat)) * (h - 40);
    ctx.beginPath();
    ctx.arc(px, py, p.status === 'Siaga/Ekstrem' ? 10 : (p.status === 'Waspada Hujan' ? 8 : 6.5), 0, Math.PI * 2);
    ctx.fillStyle = p.status === 'Siaga/Ekstrem' ? '#dc2626' : (p.status === 'Waspada Hujan' ? '#d97706' : '#059669');
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}
