const TabelState = {
  filters: {
    tanggal: 'all',
    status_cuaca: 'all',
    slot_waktu: 'all',
    kecamatan: 'all',
    durasi_filter: 'all',
    search: ''
  },
  page: 1,
  pageSize: 50,
  total: 0,
  totalPages: 1,
  currentRows: [],
  searchTimer: null
};

function initTabelModule() {
  window.AppState.tabelLoaded = true;
  const container = document.getElementById('tab-tabel');
  if (!container) return;

  container.innerHTML =
    '<div class="panel-card p-3 mb-3">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
        '<div>' +
          '<h2 class="h6 fw-extrabold mb-0"><i class="bi bi-table text-primary me-1"></i>Tabel Laporan Cuaca Harian</h2>' +
          '<div class="small text-muted">Seleksi tersimpan otomatis lintas halaman dan filter.</div>' +
        '</div>' +
        '<button id="btn-lanjut-tab3" type="button" class="btn btn-primary btn-sm rounded-pill px-3 fw-bold" onclick="switchTab(\'laporan\')" disabled>' +
          'Lanjut ke Tab 3 (0) <i class="bi bi-arrow-right"></i>' +
        '</button>' +
      '</div>' +

      '<div class="mb-2">' +
        '<div class="small fw-semibold text-secondary mb-1">Status Cuaca</div>' +
        '<div class="d-flex flex-wrap gap-1" id="tbl-status-pills">' +
          '<button type="button" class="filter-pill active" data-val="all">Semua</button>' +
          '<button type="button" class="filter-pill pill-normal" data-val="Normal">Normal</button>' +
          '<button type="button" class="filter-pill pill-waspada" data-val="Waspada Hujan">Waspada Hujan</button>' +
          '<button type="button" class="filter-pill pill-siaga" data-val="Siaga/Ekstrem">Siaga/Ekstrem</button>' +
        '</div>' +
      '</div>' +

      '<div class="mb-3">' +
        '<div class="small fw-semibold text-secondary mb-1">Slot Waktu</div>' +
        '<div class="d-flex flex-wrap gap-1" id="tbl-slot-pills">' +
          '<button type="button" class="filter-pill active" data-val="all">Semua Slot</button>' +
          '<button type="button" class="filter-pill" data-val="Pagi">Pagi</button>' +
          '<button type="button" class="filter-pill" data-val="Siang">Siang</button>' +
          '<button type="button" class="filter-pill" data-val="Petang">Petang</button>' +
          '<button type="button" class="filter-pill" data-val="Malam">Malam</button>' +
        '</div>' +
      '</div>' +

      '<div class="row g-2 mb-3">' +
        '<div class="col-6 col-md-3">' +
          '<label class="form-label small fw-semibold mb-1">Tanggal</label>' +
          '<select id="tbl-filter-tanggal" class="form-select form-select-sm rounded-3"><option value="all">Semua Tanggal</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-3">' +
          '<label class="form-label small fw-semibold mb-1">Kecamatan</label>' +
          '<select id="tbl-filter-kec" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-3">' +
          '<label class="form-label small fw-semibold mb-1">Durasi Hujan Berturut</label>' +
          '<select id="tbl-filter-durasi" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Durasi</option>' +
            '<option value="1-2">1–2 jam</option>' +
            '<option value="3-5">3–5 jam</option>' +
            '<option value="6+">≥ 6 jam</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-6 col-md-3">' +
          '<label class="form-label small fw-semibold mb-1">Cari Desa / Kode adm4</label>' +
          '<input id="tbl-filter-search" type="search" class="form-control form-control-sm rounded-3" placeholder="Nama desa atau adm4...">' +
        '</div>' +
      '</div>' +

      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top">' +
        '<div class="d-flex flex-wrap gap-1">' +
          '<button id="tbl-btn-select-filtered" type="button" class="btn btn-sm btn-outline-primary rounded-pill">Pilih Hasil Filter</button>' +
          '<button id="tbl-btn-select-page" type="button" class="btn btn-sm btn-outline-secondary rounded-pill">Pilih Semua</button>' +
          '<button id="tbl-btn-select-alert" type="button" class="btn btn-sm btn-outline-warning text-dark rounded-pill">Pilih Waspada + Ekstrem</button>' +
          '<button id="tbl-btn-clear-selection" type="button" class="btn btn-sm btn-outline-danger rounded-pill">Hapus Pilihan</button>' +
          '<button id="tbl-btn-reset-filter" type="button" class="btn btn-sm btn-light border rounded-pill">Reset Filter</button>' +
        '</div>' +
        '<div class="small text-muted fw-semibold">' +
          'Hasil: <span id="tbl-total-count" class="text-dark">0</span> · Dipilih: <span id="tabel-selected-count" class="text-primary">0</span>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="panel-card overflow-hidden">' +
      '<div class="table-responsive">' +
        '<table class="table table-hover table-ews mb-0">' +
          '<thead>' +
            '<tr>' +
              '<th class="text-center" style="width:40px;"><input id="tbl-check-all-page" type="checkbox" class="form-check-input"></th>' +
              '<th>Kecamatan</th>' +
              '<th>Desa / Kelurahan</th>' +
              '<th>Kode adm4</th>' +
              '<th>Slot</th>' +
              '<th>Cuaca</th>' +
              '<th>Hujan Berturut</th>' +
              '<th>Suhu</th>' +
              '<th>RH</th>' +
              '<th>Angin</th>' +
              '<th>Status</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tbl-body"><tr><td colspan="11" class="text-center py-4 text-muted">Memuat data tabel...</td></tr></tbody>' +
        '</table>' +
      '</div>' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 border-top bg-light">' +
        '<div id="tbl-page-info" class="small text-muted">Halaman 1 dari 1 (50 / hal)</div>' +
        '<div class="btn-group btn-group-sm">' +
          '<button id="tbl-prev" type="button" class="btn btn-outline-secondary">‹ Sebelumnya</button>' +
          '<button id="tbl-next" type="button" class="btn btn-outline-secondary">Berikutnya ›</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindTabelEvents_();
  updateSelectionBadges();
  loadTabelData(1);
}

function bindTabelEvents_() {
  document.querySelectorAll('#tbl-status-pills .filter-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#tbl-status-pills .filter-pill').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      TabelState.filters.status_cuaca = btn.getAttribute('data-val');
      loadTabelData(1);
    });
  });

  document.querySelectorAll('#tbl-slot-pills .filter-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#tbl-slot-pills .filter-pill').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      TabelState.filters.slot_waktu = btn.getAttribute('data-val');
      loadTabelData(1);
    });
  });

  document.getElementById('tbl-filter-tanggal').addEventListener('change', function (e) {
    TabelState.filters.tanggal = e.target.value;
    loadTabelData(1);
  });

  document.getElementById('tbl-filter-kec').addEventListener('change', function (e) {
    TabelState.filters.kecamatan = e.target.value;
    loadTabelData(1);
  });

  document.getElementById('tbl-filter-durasi').addEventListener('change', function (e) {
    TabelState.filters.durasi_filter = e.target.value;
    loadTabelData(1);
  });

  document.getElementById('tbl-filter-search').addEventListener('input', function (e) {
    clearTimeout(TabelState.searchTimer);
    TabelState.searchTimer = setTimeout(function () {
      TabelState.filters.search = e.target.value.trim();
      loadTabelData(1);
    }, 300);
  });

  document.getElementById('tbl-check-all-page').addEventListener('change', function (e) {
    const checked = e.target.checked;
    TabelState.currentRows.forEach(function (r) {
      const key = getRowKey(r);
      if (checked) window.AppState.selectedMap.set(key, r);
      else window.AppState.selectedMap.delete(key);
    });
    renderTabelRows_();
    updateSelectionBadges();
  });

  document.getElementById('tbl-btn-select-page').addEventListener('click', function () {
    TabelState.currentRows.forEach(function (r) {
      window.AppState.selectedMap.set(getRowKey(r), r);
    });
    renderTabelRows_();
    updateSelectionBadges();
    showToast(TabelState.currentRows.length + ' baris halaman ini ditambahkan ke pilihan.', 'success');
  });

  document.getElementById('tbl-btn-select-filtered').addEventListener('click', async function () {
    try {
      const res = await apiRequest('get_tabel', Object.assign({}, TabelState.filters, { export_all: true }), {
        busy: true,
        busyMessage: 'Memilih seluruh hasil filter...'
      });
      const rows = res.rows || [];
      rows.forEach(function (r) {
        window.AppState.selectedMap.set(getRowKey(r), r);
      });
      renderTabelRows_();
      updateSelectionBadges();
      showToast(rows.length + ' baris hasil filter berhasil dipilih.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tbl-btn-select-alert').addEventListener('click', async function () {
    try {
      const res = await apiRequest('get_tabel', Object.assign({}, TabelState.filters, {
        status_cuaca: 'waspada_siaga',
        export_all: true
      }), {
        busy: true,
        busyMessage: 'Memilih data Waspada + Ekstrem...'
      });
      const rows = res.rows || [];
      rows.forEach(function (r) {
        window.AppState.selectedMap.set(getRowKey(r), r);
      });
      renderTabelRows_();
      updateSelectionBadges();
      showToast(rows.length + ' baris Waspada/Ekstrem dipilih.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('tbl-btn-clear-selection').addEventListener('click', function () {
    window.AppState.selectedMap.clear();
    renderTabelRows_();
    updateSelectionBadges();
    showToast('Semua pilihan dibersihkan.', 'info');
  });

  document.getElementById('tbl-btn-reset-filter').addEventListener('click', function () {
    TabelState.filters = {
      tanggal: 'all',
      status_cuaca: 'all',
      slot_waktu: 'all',
      kecamatan: 'all',
      durasi_filter: 'all',
      search: ''
    };
    document.querySelectorAll('#tbl-status-pills .filter-pill').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === 'all');
    });
    document.querySelectorAll('#tbl-slot-pills .filter-pill').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === 'all');
    });
    document.getElementById('tbl-filter-tanggal').value = 'all';
    document.getElementById('tbl-filter-kec').value = 'all';
    document.getElementById('tbl-filter-durasi').value = 'all';
    document.getElementById('tbl-filter-search').value = '';
    loadTabelData(1);
  });

  document.getElementById('tbl-prev').addEventListener('click', function () {
    if (TabelState.page > 1) loadTabelData(TabelState.page - 1);
  });
  document.getElementById('tbl-next').addEventListener('click', function () {
    if (TabelState.page < TabelState.totalPages) loadTabelData(TabelState.page + 1);
  });
}

function populateTabelDropdowns_(tanggalList, kecamatanList) {
  const tglEl = document.getElementById('tbl-filter-tanggal');
  const kecEl = document.getElementById('tbl-filter-kec');
  if (tglEl && tglEl.options.length <= 1 && tanggalList.length > 0) {
    let html = '<option value="all">Semua Tanggal</option>';
    tanggalList.forEach(function (t) {
      html += '<option value="' + escapeHtml(t) + '">' + escapeHtml(formatTanggalIndo(t)) + '</option>';
    });
    tglEl.innerHTML = html;
    tglEl.value = TabelState.filters.tanggal || 'all';
  }
  if (kecEl && kecEl.options.length <= 1 && kecamatanList.length > 0) {
    let html = '<option value="all">Semua Kecamatan</option>';
    kecamatanList.forEach(function (k) {
      html += '<option value="' + escapeHtml(k) + '">' + escapeHtml(k) + '</option>';
    });
    kecEl.innerHTML = html;
    kecEl.value = TabelState.filters.kecamatan || 'all';
  }
}

async function loadTabelData(page) {
  TabelState.page = page || 1;
  try {
    const res = await apiRequest('get_tabel', Object.assign({}, TabelState.filters, {
      page: TabelState.page,
      page_size: TabelState.pageSize
    }), {
      busy: true,
      busyMessage: 'Memuat tabel laporan...'
    });
    TabelState.currentRows = res.rows || [];
    TabelState.total = res.total || 0;
    TabelState.totalPages = res.total_pages || 1;
    updateTopbarTimestamp(res.last_updated || '');
    populateTabelDropdowns_(res.tanggal_list || [], res.kecamatan_list || []);
    renderTabelRows_();
    document.getElementById('tbl-total-count').textContent = String(TabelState.total);
    document.getElementById('tbl-page-info').textContent =
      'Halaman ' + TabelState.page + ' dari ' + TabelState.totalPages + ' (' + TabelState.pageSize + ' / hal)';
    document.getElementById('tbl-prev').disabled = TabelState.page <= 1;
    document.getElementById('tbl-next').disabled = TabelState.page >= TabelState.totalPages;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderTabelRows_() {
  const tbody = document.getElementById('tbl-body');
  if (!tbody) return;
  const rows = TabelState.currentRows;
  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" class="text-center py-4 text-muted">Tidak ada data cuaca yang cocok dengan filter.</td></tr>';
    document.getElementById('tbl-check-all-page').checked = false;
    return;
  }

  let allPageSelected = true;
  let html = '';
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const key = getRowKey(r);
    const isSel = window.AppState.selectedMap.has(key);
    if (!isSel) allPageSelected = false;
    const icon = getWeatherIcon(r.cuaca_nama, r.status_cuaca);
    html +=
      '<tr class="' + (isSel ? 'row-selected' : '') + '">' +
        '<td class="text-center"><input type="checkbox" class="form-check-input tbl-row-check" data-idx="' + i + '" ' + (isSel ? 'checked' : '') + '></td>' +
        '<td class="fw-semibold">' + escapeHtml(r.kecamatan) + '</td>' +
        '<td>' + escapeHtml(r.desa_kelurahan) + '</td>' +
        '<td class="text-muted small font-monospace">' + escapeHtml(r.kode_adm4) + '</td>' +
        '<td><div class="fw-semibold">' + escapeHtml(r.slot_waktu) + '</div><div class="text-muted" style="font-size:0.72rem;">' + escapeHtml(r.tanggal) + ' ' + escapeHtml(r.jam_bmkg) + '</div></td>' +
        '<td class="text-nowrap"><i class="bi ' + icon.cls + ' me-1" style="color:' + icon.color + ';"></i>' + escapeHtml(r.cuaca_nama) + '</td>' +
        '<td class="text-nowrap">' + durasiText(r) + '</td>' +
        '<td class="text-nowrap">' + escapeHtml(r.suhu_c) + '°C</td>' +
        '<td class="text-nowrap">' + escapeHtml(r.rh_persen) + '%</td>' +
        '<td class="text-nowrap">' + escapeHtml(r.angin_kmj) + ' km/j</td>' +
        '<td>' + statusBadgeHtml(r.status_cuaca) + '</td>' +
      '</tr>';
  }
  tbody.innerHTML = html;
  document.getElementById('tbl-check-all-page').checked = allPageSelected;

  tbody.querySelectorAll('.tbl-row-check').forEach(function (chk) {
    chk.addEventListener('change', function () {
      const row = TabelState.currentRows[Number(chk.getAttribute('data-idx'))];
      if (!row) return;
      const key = getRowKey(row);
      if (chk.checked) window.AppState.selectedMap.set(key, row);
      else window.AppState.selectedMap.delete(key);
      chk.closest('tr').classList.toggle('row-selected', chk.checked);
      updateSelectionBadges();
    });
  });
}
