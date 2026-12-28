const LaporanState = {
  bulananRows: [],
  bulananSummary: null,
  slides: []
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
          '<div class="row g-2 mb-3">' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-total py-2 px-3"><div><div class="small text-muted fw-semibold">Terpilih</div><div id="lap-h-total" class="fw-extrabold fs-4">0</div></div><div class="stat-icon bg-primary-subtle text-primary" style="width:36px;height:36px;font-size:1rem;"><i class="bi bi-check2-square"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-normal py-2 px-3"><div><div class="small text-muted fw-semibold">Normal</div><div id="lap-h-normal" class="fw-extrabold fs-4 text-success">0</div></div><div class="stat-icon" style="background:var(--normal-bg);color:var(--normal);width:36px;height:36px;font-size:1rem;"><i class="bi bi-sun-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-waspada py-2 px-3"><div><div class="small text-muted fw-semibold">Waspada Hujan</div><div id="lap-h-waspada" class="fw-extrabold fs-4" style="color:var(--waspada);">0</div></div><div class="stat-icon" style="background:var(--waspada-bg);color:var(--waspada);width:36px;height:36px;font-size:1rem;"><i class="bi bi-cloud-rain-fill"></i></div></div></div>' +
            '<div class="col-6 col-lg-3"><div class="stat-card stat-siaga py-2 px-3"><div><div class="small text-muted fw-semibold">Siaga / Ekstrem</div><div id="lap-h-siaga" class="fw-extrabold fs-4 text-danger">0</div></div><div class="stat-icon" style="background:var(--siaga-bg);color:var(--siaga);width:36px;height:36px;font-size:1rem;"><i class="bi bi-cloud-lightning-rain-fill"></i></div></div></div>' +
          '</div>' +

          '<div class="panel-card p-3 mb-3">' +
            '<h3 class="h6 fw-extrabold mb-3"><i class="bi bi-file-earmark-check text-primary me-1"></i>Metadata &amp; Aksi Laporan Harian</h3>' +
            '<div class="row g-2 mb-3">' +
              '<div class="col-12 col-md-4">' +
                '<label class="form-label small fw-semibold mb-1">Nomor Surat (opsional)</label>' +
                '<input id="lap-h-nomor" type="text" class="form-control form-control-sm rounded-3" placeholder="Otomatis jika dikosongkan">' +
              '</div>' +
              '<div class="col-12 col-md-8">' +
                '<label class="form-label small fw-semibold mb-1">Perihal (opsional)</label>' +
                '<input id="lap-h-perihal" type="text" class="form-control form-control-sm rounded-3" placeholder="Otomatis jika dikosongkan">' +
              '</div>' +
              '<div class="col-12">' +
                '<label class="form-label small fw-semibold mb-1">Narasi Ringkasan (opsional)</label>' +
                '<textarea id="lap-h-ringkasan" rows="2" class="form-control form-control-sm rounded-3" placeholder="Narasi ringkas otomatis dibuat jika dikosongkan..."></textarea>' +
              '</div>' +
            '</div>' +

            '<div class="d-flex flex-wrap gap-2">' +
              '<button id="btn-save-rekap" type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-database-add me-1"></i>Simpan ke Rekap Harian</button>' +
              '<button id="btn-export-h-doc" type="button" class="btn btn-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-word me-1"></i>Buat Google Docs / .docx</button>' +
              '<button id="btn-export-h-xlsx" type="button" class="btn btn-success btn-sm rounded-pill fw-semibold"><i class="bi bi-file-earmark-excel me-1"></i>Buat Excel / .xlsx</button>' +
              '<button id="btn-gen-png" type="button" class="btn btn-dark btn-sm rounded-pill fw-semibold"><i class="bi bi-phone me-1"></i>Generate Story WA (1080×1920)</button>' +
              '<button id="btn-open-canva" type="button" class="btn btn-outline-info btn-sm rounded-pill fw-semibold"><i class="bi bi-palette me-1"></i>Buka Template Canva</button>' +
            '</div>' +

            '<div id="lap-h-output" class="mt-3 d-none"></div>' +
          '</div>' +

          '<div class="panel-card p-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
              '<div>' +
                '<h3 class="h6 fw-extrabold mb-0"><i class="bi bi-images text-primary me-1"></i>Preview Infografis Story WA (9:16)</h3>' +
                '<div id="lap-slides-meta" class="small text-muted">Otomatis dibagi beberapa slide jika baris data banyak.</div>' +
              '</div>' +
              '<button id="btn-download-all-slides" type="button" class="btn btn-sm btn-dark rounded-pill px-3 fw-semibold d-none">' +
                '<i class="bi bi-download me-1"></i>Unduh Semua Slide' +
              '</button>' +
            '</div>' +
            '<div id="lap-slides-container" class="infografis-canvas-wrap">' +
              '<div class="small text-muted text-center py-4">Tekan <strong>Generate Story WA (1080×1920)</strong> untuk membuat slide infografis lengkap dengan tangkapan peta Dashboard.</div>' +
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

  document.getElementById('btn-gen-png').addEventListener('click', generateStoryWaSlides_);

  document.getElementById('btn-download-all-slides').addEventListener('click', async function () {
    const slides = LaporanState.slides || [];
    if (slides.length === 0) return;
    for (let i = 0; i < slides.length; i++) {
      triggerDownloadDataUrl_(slides[i].dataUrl, slides[i].fileName);
      await new Promise(function (resolve) { setTimeout(resolve, 260); });
    }
    showToast('Mengunduh ' + slides.length + ' slide PNG.', 'success');
  });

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

function paginateRowsForStory_(rows) {
  const firstSlideCapacity = 14;
  const nextSlideCapacity = 24;
  const chunks = [];
  if (rows.length <= firstSlideCapacity) {
    chunks.push({ rows: rows, startIdx: 0, isFirst: true });
    return chunks;
  }
  chunks.push({ rows: rows.slice(0, firstSlideCapacity), startIdx: 0, isFirst: true });
  let offset = firstSlideCapacity;
  while (offset < rows.length) {
    chunks.push({ rows: rows.slice(offset, offset + nextSlideCapacity), startIdx: offset, isFirst: false });
    offset += nextSlideCapacity;
  }
  return chunks;
}

function drawStoryHeader_(ctx, W, tanggalStr, slideIdx, totalSlides) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 126);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 122, W, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SI-CUACA OKUT', 44, 58);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BPBD Kab. OKU Timur  ·  ' + tanggalStr + '  ·  Sumber: BMKG', 44, 96);

  const badgeText = 'SLIDE ' + (slideIdx + 1) + ' / ' + totalSlides;
  drawRoundedRect_(ctx, W - 210, 36, 166, 52, 26, '#0284c7', '#38bdf8', 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, W - 127, 69);
  ctx.textAlign = 'left';
}

function drawStoryFooter_(ctx, W, H, user, ttdImg) {
  const footerY = H - 118;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, footerY, W, 118);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, footerY, W, 3);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(user.nama_lengkap || 'Pelapor SI-CUACA OKUT', 44, footerY + 42);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((user.jabatan || '-') + '  |  NIP. ' + (user.nip || '-'), 44, footerY + 72);
  ctx.fillText(user.unit_kerja || 'BPBD Kabupaten OKU Timur', 44, footerY + 98);

  if (user.show_ttd_png && ttdImg) {
    drawRoundedRect_(ctx, W - 230, footerY + 14, 186, 90, 12, 'rgba(255,255,255,0.95)', '#38bdf8', 2);
    const ratio = Math.min(164 / ttdImg.width, 72 / ttdImg.height);
    const dw = ttdImg.width * ratio;
    const dh = ttdImg.height * ratio;
    ctx.drawImage(ttdImg, W - 230 + (186 - dw) / 2, footerY + 14 + (90 - dh) / 2, dw, dh);
  }
}

function drawCompactKpiRow_(ctx, y, summary) {
  const items = [
    { label: 'Total Data', value: summary.total, color: '#0284c7', bg: '#e0f2fe', border: '#7dd3fc' },
    { label: 'Normal', value: summary.normal, color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
    { label: 'Waspada', value: summary.waspada, color: '#b45309', bg: '#fffbeb', border: '#fcd34d' },
    { label: 'Siaga/Ekstrem', value: summary.siaga, color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' }
  ];
  const gap = 16;
  const cardW = (992 - gap * 3) / 4;
  const cardH = 74;
  items.forEach(function (it, i) {
    const x = 44 + i * (cardW + gap);
    drawRoundedRect_(ctx, x, y, cardW, cardH, 14, it.bg, it.border, 2);
    ctx.fillStyle = it.color;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(it.label.toUpperCase(), x + 16, y + 26);
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(it.value), x + 16, y + 60);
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

function drawDetailTable_(ctx, x, y, w, chunkRows, startIdx, rowH) {
  const headerH = 44;
  const cols = [
    { label: 'No', width: 48 },
    { label: 'Kecamatan', width: 174 },
    { label: 'Desa / Kelurahan', width: 184 },
    { label: 'Jam / Slot', width: 112 },
    { label: 'Cuaca & Hujan', width: 222 },
    { label: 'Suhu/RH/Angin', width: 128 },
    { label: 'Status', width: 124 }
  ];

  drawRoundedRect_(ctx, x, y, w, headerH + chunkRows.length * rowH + 6, 14, '#ffffff', '#cbd5e1', 1.5);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + w - 14, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 14);
  ctx.lineTo(x + w, y + headerH);
  ctx.lineTo(x, y + headerH);
  ctx.lineTo(x, y + 14);
  ctx.quadraticCurveTo(x, y, x + 14, y);
  ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.restore();

  let cx = x + 10;
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  cols.forEach(function (c) {
    ctx.fillText(c.label, cx, y + 27);
    cx += c.width;
  });

  chunkRows.forEach(function (r, idx) {
    const ry = y + headerH + idx * rowH;
    if (idx % 2 === 1) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + 2, ry, w - 4, rowH);
    }
    if (idx > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 2, ry);
      ctx.lineTo(x + w - 2, ry);
      ctx.stroke();
    }

    const kecName = resolveKecName(r.kecamatan, r.kode_adm4);
    const durStr = Number(r.durasi_hujan_jam) > 0 ? (' · ' + r.durasi_hujan_jam + 'j (' + (r.rentang_hujan || '-') + ')') : '';
    const midY = ry + rowH / 2 + 5;
    cx = x + 10;

    ctx.fillStyle = '#475569';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(startIdx + idx + 1), cx, midY);
    cx += cols[0].width;

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, kecName, cols[1].width - 10), cx, midY);
    cx += cols[1].width;

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, r.desa_kelurahan, cols[2].width - 10), cx, midY);
    cx += cols[2].width;

    ctx.fillStyle = '#334155';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.jam_bmkg + ' · ' + r.slot_waktu, cx, midY);
    cx += cols[3].width;

    ctx.fillStyle = '#0f172a';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText_(ctx, (r.cuaca_nama || '-') + durStr, cols[4].width - 10), cx, midY);
    cx += cols[4].width;

    ctx.fillStyle = '#475569';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.suhu_c + '°/' + r.rh_persen + '%/' + r.angin_kmj, cx, midY);
    cx += cols[5].width;

    const isSiaga = r.status_cuaca === 'Siaga/Ekstrem';
    const isWaspada = r.status_cuaca === 'Waspada Hujan';
    const pillBg = isSiaga ? '#fee2e2' : (isWaspada ? '#fef3c7' : '#d1fae5');
    const pillColor = isSiaga ? '#b91c1c' : (isWaspada ? '#b45309' : '#047857');
    const shortStatus = isSiaga ? 'SIAGA' : (isWaspada ? 'WASPADA' : 'NORMAL');
    drawRoundedRect_(ctx, cx, ry + (rowH - 28) / 2, 108, 28, 14, pillBg, pillColor, 1);
    ctx.fillStyle = pillColor;
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(shortStatus, cx + 54, ry + rowH / 2 + 4.5);
    ctx.textAlign = 'left';
  });
}

async function generateStoryWaSlides_() {
  const rows = Array.from(window.AppState.selectedMap.values());
  if (rows.length === 0) {
    showToast('Pilih minimal satu baris data dari Tab Tabel Laporan.', 'warning');
    return;
  }

  const btn = document.getElementById('btn-gen-png');
  if (btn) btn.disabled = true;
  setBusy(true, 'Membuat Infografis Story WA (1080×1920)...');

  try {
    const sortedRows = rows.slice().sort(function (a, b) {
      const rank = { 'Siaga/Ekstrem': 0, 'Waspada Hujan': 1, 'Normal': 2 };
      const ra = rank[a.status_cuaca] != null ? rank[a.status_cuaca] : 3;
      const rb = rank[b.status_cuaca] != null ? rank[b.status_cuaca] : 3;
      if (ra !== rb) return ra - rb;
      const ka = resolveKecName(a.kecamatan, a.kode_adm4);
      const kb = resolveKecName(b.kecamatan, b.kode_adm4);
      if (ka !== kb) return ka.localeCompare(kb);
      return (a.desa_kelurahan || '').localeCompare(b.desa_kelurahan || '');
    });

    const summary = summarizeLocalRows(sortedRows);
    const tanggalStr = sortedRows[0] ? formatTanggalIndo(sortedRows[0].tanggal) : formatTanggalIndo(getTodayIsoWib());
    const user = window.AppState.user || {};

    let mapDataUrl = '';
    if (typeof window.captureDashboardMapDataUrl === 'function') {
      mapDataUrl = await window.captureDashboardMapDataUrl({
        width: 992,
        height: 410,
        dpr: 1,
        withFooter: false,
        markers: DashboardState && DashboardState.visibleVillageMarkers && DashboardState.visibleVillageMarkers.length > 0
          ? DashboardState.visibleVillageMarkers
          : sortedRows
      });
    }
    const [mapImg, ttdImg] = await Promise.all([
      loadImageEl_(mapDataUrl),
      user.show_ttd_png && user.ttd_base64 ? loadImageEl_(user.ttd_base64) : Promise.resolve(null)
    ]);

    const chunks = paginateRowsForStory_(sortedRows);
    const totalSlides = chunks.length;
    const W = 1080;
    const H = 1920;
    const slides = [];

    for (let s = 0; s < totalSlides; s++) {
      const chunk = chunks[s];
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);

      drawStoryHeader_(ctx, W, tanggalStr, s, totalSlides);

      let cursorY = 148;
      if (chunk.isFirst) {
        drawCompactKpiRow_(ctx, cursorY, summary);
        cursorY += 94;

        drawRoundedRect_(ctx, 44, cursorY, 992, 434, 16, '#ffffff', '#cbd5e1', 1.5);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Tangkapan Peta Sebaran Aktif Dashboard', 62, cursorY + 30);
        if (mapImg) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(58, cursorY + 42, 964, 376);
          ctx.clip();
          const scale = Math.max(964 / mapImg.width, 376 / mapImg.height);
          const dw = mapImg.width * scale;
          const dh = mapImg.height * scale;
          ctx.drawImage(mapImg, 58 + (964 - dw) / 2, cursorY + 42 + (376 - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('Peta belum tersedia.', 62, cursorY + 230);
        }
        ctx.fillStyle = '#475569';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Hijau: Normal   |   Kuning: Waspada Hujan   |   Merah: Siaga/Ekstrem', 62, cursorY + 426);
        cursorY += 454;

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Detail Data Laporan Terpilih (' + sortedRows.length + ' baris)', 44, cursorY + 20);
        cursorY += 34;

        const availH = (H - 134) - cursorY;
        const rowH = Math.min(68, Math.max(52, Math.floor((availH - 50) / Math.max(chunk.rows.length, 1))));
        drawDetailTable_(ctx, 44, cursorY, 992, chunk.rows, chunk.startIdx, rowH);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          'Lanjutan Detail Data (' + (chunk.startIdx + 1) + '–' + (chunk.startIdx + chunk.rows.length) + ' dari ' + sortedRows.length + ' baris)',
          44,
          cursorY + 22
        );
        cursorY += 38;
        const rowH = 62;
        drawDetailTable_(ctx, 44, cursorY, 992, chunk.rows, chunk.startIdx, rowH);
      }

      drawStoryFooter_(ctx, W, H, user, ttdImg);

      const fileName = 'StoryWA_SI-CUACA_OKUT_' + (sortedRows[0] ? sortedRows[0].tanggal : getTodayIsoWib()) + '_Slide_' + (s + 1) + '_dari_' + totalSlides + '.png';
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
  const dlAllBtn = document.getElementById('btn-download-all-slides');
  if (!wrap) return;

  if (meta) {
    meta.textContent = slides.length + ' slide PNG (1080×1920 px, rasio 9:16 Story WA) siap diunduh.';
  }
  if (dlAllBtn) {
    dlAllBtn.classList.toggle('d-none', slides.length <= 1);
    dlAllBtn.innerHTML = '<i class="bi bi-download me-1"></i>Unduh Semua Slide (' + slides.length + ')';
  }

  let html = '<div class="story-slides-grid">';
  slides.forEach(function (sl) {
    html +=
      '<div class="story-slide-card">' +
        '<img src="' + sl.dataUrl + '" alt="Slide ' + sl.index + ' dari ' + sl.total + '">' +
        '<div class="d-flex align-items-center justify-content-between gap-1">' +
          '<span class="small fw-bold text-secondary">Slide ' + sl.index + '/' + sl.total + '</span>' +
          '<a class="btn btn-sm btn-dark rounded-pill px-2 py-1" style="font-size:0.75rem;" href="' + sl.dataUrl + '" download="' + escapeHtml(sl.fileName) + '">' +
            '<i class="bi bi-download me-1"></i>Unduh' +
          '</a>' +
        '</div>' +
      '</div>';
  });
  html += '</div>';
  wrap.innerHTML = html;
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
