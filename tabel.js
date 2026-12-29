const TabelState = {
  filters: {
    tanggal: 'all',
    status_cuaca: 'all',
    slot_waktu: 'all',
    kecamatan: 'all',
    desa_kelurahan: 'all',
    durasi_filter: 'all',
    search: ''
  },
  page: 1,
  pageSize: 50,
  total: 0,
  totalPages: 1,
  filteredRows: [],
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
          '<div class="small text-muted">Filter instan di browser · Seleksi tersimpan lintas halaman &amp; filter.</div>' +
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
        '<div class="col-6 col-md-4 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Tanggal</label>' +
          '<select id="tbl-filter-tanggal" data-picker="1" data-picker-title="Pilih Tanggal" class="form-select form-select-sm rounded-3"><option value="all">Semua Tanggal</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Kecamatan</label>' +
          '<select id="tbl-filter-kec" data-picker="1" data-picker-title="Pilih Kecamatan" data-picker-search="1" class="form-select form-select-sm rounded-3"><option value="all">Semua Kecamatan</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-4 col-lg-3">' +
          '<label class="form-label small fw-semibold mb-1">Desa / Kelurahan</label>' +
          '<select id="tbl-filter-desa" data-picker="1" data-picker-title="Pilih Desa / Kelurahan" data-picker-search="1" class="form-select form-select-sm rounded-3"><option value="all">Semua Desa/Kelurahan</option></select>' +
        '</div>' +
        '<div class="col-6 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Durasi Hujan</label>' +
          '<select id="tbl-filter-durasi" data-picker="1" data-picker-title="Pilih Durasi Hujan" class="form-select form-select-sm rounded-3">' +
            '<option value="all">Semua Durasi</option>' +
            '<option value="1-2">1–2 jam</option>' +
            '<option value="3-5">3–5 jam</option>' +
            '<option value="6+">≥ 6 jam</option>' +
          '</select>' +
        '</div>' +
        '<div class="col-12 col-md-6 col-lg-2">' +
          '<label class="form-label small fw-semibold mb-1">Cari Desa / adm4</label>' +
          '<input id="tbl-filter-search" type="search" class="form-control form-control-sm rounded-3" placeholder="Cari...">' +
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
          '<tbody id="tbl-body"><tr><td colspan="11" class="text-center py-4 text-muted">Menunggu data cuaca...</td></tr></tbody>' +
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
  if (typeof enhanceGlassSelects === 'function') enhanceGlassSelects(container);
  updateSelectionBadges();
  renderTabelFromCache(true);
}

function bindTabelEvents_() {
  document.querySelectorAll('#tbl-status-pills .filter-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#tbl-status-pills .filter-pill').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      TabelState.filters.status_cuaca = btn.getAttribute('data-val');
      renderTabelFromCache(true);
    });
  });

  document.querySelectorAll('#tbl-slot-pills .filter-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#tbl-slot-pills .filter-pill').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      TabelState.filters.slot_waktu = btn.getAttribute('data-val');
      renderTabelFromCache(true);
    });
  });

  document.getElementById('tbl-filter-tanggal').addEventListener('change', function (e) {
    TabelState.filters.tanggal = e.target.value;
    renderTabelFromCache(true);
  });

  document.getElementById('tbl-filter-kec').addEventListener('change', function (e) {
    TabelState.filters.kecamatan = e.target.value;
    TabelState.filters.desa_kelurahan = 'all';
    populateTabelDesaOptions_();
    renderTabelFromCache(true);
  });

  document.getElementById('tbl-filter-desa').addEventListener('change', function (e) {
    TabelState.filters.desa_kelurahan = e.target.value;
    renderTabelFromCache(true);
  });

  document.getElementById('tbl-filter-durasi').addEventListener('change', function (e) {
    TabelState.filters.durasi_filter = e.target.value;
    renderTabelFromCache(true);
  });

  document.getElementById('tbl-filter-search').addEventListener('input', function (e) {
    clearTimeout(TabelState.searchTimer);
    TabelState.searchTimer = setTimeout(function () {
      TabelState.filters.search = e.target.value.trim();
      renderTabelFromCache(true);
    }, 120);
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

  document.getElementById('tbl-btn-select-filtered').addEventListener('click', function () {
    const rows = TabelState.filteredRows;
    rows.forEach(function (r) {
      window.AppState.selectedMap.set(getRowKey(r), r);
    });
    renderTabelRows_();
    updateSelectionBadges();
    showToast(rows.length + ' baris hasil filter berhasil dipilih.', 'success');
  });

  document.getElementById('tbl-btn-select-alert').addEventListener('click', function () {
    const rows = TabelState.filteredRows.filter(function (r) {
      return r.status_cuaca !== 'Normal';
    });
    rows.forEach(function (r) {
      window.AppState.selectedMap.set(getRowKey(r), r);
    });
    renderTabelRows_();
    updateSelectionBadges();
    showToast(rows.length + ' baris Waspada/Ekstrem dipilih.', 'success');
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
      desa_kelurahan: 'all',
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
    populateTabelDesaOptions_();
    document.getElementById('tbl-filter-desa').value = 'all';
    document.getElementById('tbl-filter-durasi').value = 'all';
    document.getElementById('tbl-filter-search').value = '';
    if (typeof syncAllGlassSelectTriggers === 'function') syncAllGlassSelectTriggers(document.getElementById('tab-tabel'));
    renderTabelFromCache(true);
  });

  document.getElementById('tbl-prev').addEventListener('click', function () {
    if (TabelState.page > 1) {
      TabelState.page--;
      renderTabelFromCache(false);
    }
  });
  document.getElementById('tbl-next').addEventListener('click', function () {
    if (TabelState.page < TabelState.totalPages) {
      TabelState.page++;
      renderTabelFromCache(false);
    }
  });
}

function populateTabelDropdowns_() {
  const tglEl = document.getElementById('tbl-filter-tanggal');
  const kecEl = document.getElementById('tbl-filter-kec');
  const tanggalList = window.AppState.tanggalList || [];
  const kecamatanList = window.AppState.kecamatanList || [];

  if (tglEl) {
    let html = '<option value="all">Semua Tanggal</option>';
    tanggalList.forEach(function (t) {
      html += '<option value="' + escapeHtml(t) + '">' + escapeHtml(formatTanggalIndo(t)) + '</option>';
    });
    tglEl.innerHTML = html;
    tglEl.value = tanggalList.indexOf(TabelState.filters.tanggal) !== -1 ? TabelState.filters.tanggal : 'all';
    if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(tglEl);
  }
  if (kecEl) {
    let html = '<option value="all">Semua Kecamatan (' + kecamatanList.length + ')</option>';
    kecamatanList.forEach(function (k) {
      html += '<option value="' + escapeHtml(k) + '">' + escapeHtml(k) + '</option>';
    });
    kecEl.innerHTML = html;
    kecEl.value = kecamatanList.indexOf(TabelState.filters.kecamatan) !== -1 ? TabelState.filters.kecamatan : 'all';
    if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(kecEl);
  }
  populateTabelDesaOptions_();
}

function populateTabelDesaOptions_() {
  const desaEl = document.getElementById('tbl-filter-desa');
  if (!desaEl) return;
  const desaList = getDesaOptionsForKec(TabelState.filters.kecamatan);
  let html = '<option value="all">Semua Desa/Kelurahan (' + desaList.length + ')</option>';
  desaList.forEach(function (d) {
    html += '<option value="' + escapeHtml(d) + '">' + escapeHtml(d) + '</option>';
  });
  desaEl.innerHTML = html;
  const cur = TabelState.filters.desa_kelurahan || 'all';
  desaEl.value = desaList.indexOf(cur) !== -1 ? cur : 'all';
  if (typeof syncGlassSelectTrigger === 'function') syncGlassSelectTrigger(desaEl);
}

function renderTabelFromCache(resetPage) {
  populateTabelDropdowns_();
  if (!window.AppState.dataReady && window.AppState.dataLoading) {
    const tbody = document.getElementById('tbl-body');
    if (tbody) tbody.innerHTML = '<tr><td colspan="11" class="text-center py-4 text-muted">Menarik data cuaca awal dari server...</td></tr>';
    return;
  }

  if (resetPage) TabelState.page = 1;
  TabelState.filteredRows = filterLocalRows(TabelState.filters);
  TabelState.total = TabelState.filteredRows.length;
  TabelState.totalPages = Math.max(1, Math.ceil(TabelState.total / TabelState.pageSize));
  if (TabelState.page > TabelState.totalPages) TabelState.page = TabelState.totalPages;

  const start = (TabelState.page - 1) * TabelState.pageSize;
  TabelState.currentRows = TabelState.filteredRows.slice(start, start + TabelState.pageSize);

  renderTabelRows_();
  document.getElementById('tbl-total-count').textContent = String(TabelState.total);
  document.getElementById('tbl-page-info').textContent =
    'Halaman ' + TabelState.page + ' dari ' + TabelState.totalPages + ' (' + TabelState.pageSize + ' / hal)';
  document.getElementById('tbl-prev').disabled = TabelState.page <= 1;
  document.getElementById('tbl-next').disabled = TabelState.page >= TabelState.totalPages;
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
    const kecLabel = resolveKecName(r.kecamatan, r.kode_adm4);
    const key = getRowKey(r);
    const isSel = window.AppState.selectedMap.has(key);
    if (!isSel) allPageSelected = false;
    const icon = getWeatherIcon(r.cuaca_nama, r.status_cuaca);
    html +=
      '<tr class="' + (isSel ? 'row-selected' : '') + '">' +
        '<td class="text-center"><input type="checkbox" class="form-check-input tbl-row-check" data-idx="' + i + '" ' + (isSel ? 'checked' : '') + '></td>' +
        '<td class="fw-semibold">' + escapeHtml(kecLabel) + '</td>' +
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
