const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbx4ySx1aNHhMx05lqgKksrVucBcsLxWgWwU1CsMv284wO_AZI6t27aVuuK1O49Ri1dt/exec';
const STORAGE_KEY_UID = 'sicuaca_okut_uid';
const STORAGE_KEY_DATA = 'sicuaca_okut_data_v2';
const STORAGE_KEY_USER = 'sicuaca_okut_user_v2';
const STORAGE_KEY_THEME = 'sicuaca_theme';
const LOCAL_CACHE_MAX_AGE_MS = 15 * 60 * 1000;

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (err) {
    return 'light';
  }
  return 'light';
}

function updateThemeToggleButton(theme) {
  const btn = document.getElementById('btn-theme-toggle');
  const icon = document.getElementById('theme-toggle-icon');
  const labelEl = document.getElementById('theme-toggle-label');
  const stateEl = document.getElementById('theme-toggle-state');
  const isDark = theme === 'dark';
  if (icon) {
    icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
  }
  if (labelEl) {
    labelEl.textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
  }
  if (stateEl) {
    stateEl.textContent = isDark ? 'Dark' : 'Light';
  }
  if (btn) {
    const label = isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap';
    btn.setAttribute('title', label);
    btn.setAttribute('aria-label', label);
  }
}

function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', normalized);
  try {
    localStorage.setItem(STORAGE_KEY_THEME, normalized);
  } catch (err) {}
  updateThemeToggleButton(normalized);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

let activeGlassPickerSelect_ = null;
let glassPickerBound_ = false;
let glassPickerCloseTimer_ = null;

function syncGlassSelectTrigger(selectEl) {
  if (!selectEl) return;
  const trigger = selectEl.nextElementSibling;
  if (!trigger || !trigger.classList.contains('glass-select-trigger')) return;
  const textEl = trigger.querySelector('.glass-select-trigger-text');
  if (!textEl) return;
  const selectedOption = selectEl.options && selectEl.selectedIndex >= 0
    ? selectEl.options[selectEl.selectedIndex]
    : null;
  textEl.textContent = selectedOption ? selectedOption.textContent : 'Pilih...';
}

function syncAllGlassSelectTriggers(rootEl) {
  const scope = rootEl || document;
  scope.querySelectorAll('select[data-picker="1"]').forEach(function (sel) {
    syncGlassSelectTrigger(sel);
  });
}

function renderGlassPickerOptions_(selectEl, query) {
  const listEl = document.getElementById('glass-picker-list');
  if (!listEl || !selectEl) return;
  const q = String(query || '').trim().toLowerCase();
  const currentVal = selectEl.value;
  const options = Array.prototype.slice.call(selectEl.options || []);
  const matched = q
    ? options.filter(function (opt) { return String(opt.textContent || '').toLowerCase().indexOf(q) !== -1; })
    : options;

  if (matched.length === 0) {
    listEl.innerHTML = '<div class="glass-picker-empty">Opsi tidak ditemukan.</div>';
    return;
  }

  let html = '';
  for (let i = 0; i < matched.length; i++) {
    const opt = matched[i];
    const isActive = opt.value === currentVal;
    html +=
      '<button type="button" role="option" aria-selected="' + (isActive ? 'true' : 'false') + '" class="glass-picker-option' + (isActive ? ' active' : '') + '" data-value="' + escapeHtml(opt.value) + '">' +
        '<span class="glass-picker-option-label">' + escapeHtml(opt.textContent) + '</span>' +
        '<i class="bi bi-check-lg glass-picker-check" aria-hidden="true"></i>' +
      '</button>';
  }
  listEl.innerHTML = html;

  listEl.querySelectorAll('.glass-picker-option').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const val = btn.getAttribute('data-value');
      if (activeGlassPickerSelect_) {
        const changed = activeGlassPickerSelect_.value !== val;
        activeGlassPickerSelect_.value = val;
        syncGlassSelectTrigger(activeGlassPickerSelect_);
        if (changed) {
          activeGlassPickerSelect_.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      closeGlassPicker();
    });
  });
}

function bindGlassPickerOnce_() {
  if (glassPickerBound_) return;
  const backdrop = document.getElementById('glass-picker-backdrop');
  const closeBtn = document.getElementById('btn-glass-picker-close');
  const searchInput = document.getElementById('glass-picker-search');
  if (!backdrop || !closeBtn || !searchInput) return;
  glassPickerBound_ = true;

  backdrop.addEventListener('click', closeGlassPicker);
  closeBtn.addEventListener('click', closeGlassPicker);
  searchInput.addEventListener('input', function () {
    if (activeGlassPickerSelect_) {
      renderGlassPickerOptions_(activeGlassPickerSelect_, searchInput.value);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && activeGlassPickerSelect_) {
      closeGlassPicker();
    }
  });
}

function openGlassPicker(selectEl) {
  if (!selectEl) return;
  bindGlassPickerOnce_();
  const backdrop = document.getElementById('glass-picker-backdrop');
  const sheet = document.getElementById('glass-picker-sheet');
  const titleEl = document.getElementById('glass-picker-title');
  const searchWrap = document.getElementById('glass-picker-search-wrap');
  const searchInput = document.getElementById('glass-picker-search');
  if (!backdrop || !sheet || !titleEl || !searchWrap || !searchInput) return;

  if (glassPickerCloseTimer_) {
    clearTimeout(glassPickerCloseTimer_);
    glassPickerCloseTimer_ = null;
  }

  activeGlassPickerSelect_ = selectEl;
  const title = selectEl.getAttribute('data-picker-title') || 'Pilih Opsi';
  titleEl.textContent = title;

  const needsSearch = selectEl.getAttribute('data-picker-search') === '1' || (selectEl.options && selectEl.options.length > 8);
  searchWrap.classList.toggle('d-none', !needsSearch);
  searchInput.value = '';
  searchInput.placeholder = 'Cari ' + title.replace(/^Pilih\s+/i, '').toLowerCase() + '...';

  renderGlassPickerOptions_(selectEl, '');

  backdrop.classList.remove('d-none');
  sheet.classList.remove('d-none');
  document.body.classList.add('glass-picker-open');

  requestAnimationFrame(function () {
    backdrop.classList.add('show');
    sheet.classList.add('show');
    const activeItem = sheet.querySelector('.glass-picker-option.active');
    if (activeItem && typeof activeItem.scrollIntoView === 'function') {
      activeItem.scrollIntoView({ block: 'center' });
    }
  });
}

function closeGlassPicker() {
  const backdrop = document.getElementById('glass-picker-backdrop');
  const sheet = document.getElementById('glass-picker-sheet');
  if (!backdrop || !sheet) return;
  backdrop.classList.remove('show');
  sheet.classList.remove('show');
  document.body.classList.remove('glass-picker-open');
  activeGlassPickerSelect_ = null;

  if (glassPickerCloseTimer_) clearTimeout(glassPickerCloseTimer_);
  glassPickerCloseTimer_ = setTimeout(function () {
    backdrop.classList.add('d-none');
    sheet.classList.add('d-none');
    glassPickerCloseTimer_ = null;
  }, 280);
}

function enhanceGlassSelects(rootEl) {
  bindGlassPickerOnce_();
  const scope = rootEl || document;
  scope.querySelectorAll('select[data-picker="1"]').forEach(function (sel) {
    if (sel.getAttribute('data-picker-ready') === '1') {
      syncGlassSelectTrigger(sel);
      return;
    }
    sel.setAttribute('data-picker-ready', '1');
    sel.classList.add('glass-native-select');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'glass-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.innerHTML =
      '<span class="glass-select-trigger-text"></span>' +
      '<i class="bi bi-chevron-expand glass-select-trigger-icon" aria-hidden="true"></i>';

    trigger.addEventListener('click', function () {
      if (!sel.disabled) openGlassPicker(sel);
    });

    sel.parentNode.insertBefore(trigger, sel.nextSibling);
    sel.addEventListener('change', function () {
      syncGlassSelectTrigger(sel);
    });

    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(function () {
        syncGlassSelectTrigger(sel);
      });
      obs.observe(sel, { childList: true });
    }

    syncGlassSelectTrigger(sel);
  });
}

window.AppState = {
  apiUrl: API_BASE_URL,
  user: null,
  activeTab: 'dashboard',
  dashboardLoaded: false,
  tabelLoaded: false,
  laporanLoaded: false,
  akunLoaded: false,
  wilayahList: [],
  kecamatanList: [],
  kecMap: {},
  coordMap: {},
  kecDesaMap: {},
  tanggalList: [],
  allWeatherRows: [],
  cuaca: [],
  lastUpdated: '',
  dataReady: false,
  dataLoading: false,
  bootstrapPromise: null,
  selectedMap: new Map()
};

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRowKey(r) {
  return [
    String(r.tanggal || '').trim(),
    String(r.kode_adm4 || '').trim(),
    String(r.jam_bmkg || '').trim()
  ].join('|');
}

function getAdm3Code(kodeAdm4) {
  const parts = String(kodeAdm4 || '').trim().split('.');
  if (parts.length >= 3) {
    return parts[0] + '.' + parts[1] + '.' + parts[2];
  }
  return '';
}

function isNumericCode(val) {
  const s = String(val == null ? '' : val).trim();
  return s !== '' && /^\d+(\.\d+)*$/.test(s);
}

function resolveKecName(rawKec, kodeAdm4) {
  const s = String(rawKec == null ? '' : rawKec).trim();
  const map = window.AppState.kecMap || {};
  if (s && !isNumericCode(s)) return s;
  if (s && map[s]) return map[s];
  const adm3 = getAdm3Code(kodeAdm4);
  if (adm3 && map[adm3]) return map[adm3];
  return s;
}

function normalizeNameKey(val) {
  return String(val == null ? '' : val).trim().toLowerCase().replace(/\s+/g, ' ');
}

function compactTextKey(val) {
  return String(val == null ? '' : val).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findWilayahEntry(kecamatan, desa) {
  const list = window.AppState.wilayahList || [];
  const kKey = normalizeNameKey(kecamatan);
  const dKey = normalizeNameKey(desa);
  const dCompact = compactTextKey(desa);
  if (!dKey) return null;
  for (let i = 0; i < list.length; i++) {
    const w = list[i];
    const wk = normalizeNameKey(w.kecamatan);
    const wd = normalizeNameKey(w.desa_kelurahan);
    if ((kKey === '' || kKey === 'all' || wk === kKey) && wd === dKey) {
      return w;
    }
  }
  for (let i = 0; i < list.length; i++) {
    const w = list[i];
    const wk = normalizeNameKey(w.kecamatan);
    if ((kKey === '' || kKey === 'all' || wk === kKey) && compactTextKey(w.desa_kelurahan) === dCompact) {
      return w;
    }
  }
  return null;
}

function mergeCompactRowsIntoCache(kodeAdm4, rowsCompact) {
  if (!Array.isArray(rowsCompact) || rowsCompact.length === 0) return;
  const coord = (window.AppState.coordMap || {})[kodeAdm4] || { lat: null, lng: null };
  const tanggalSet = {};
  (window.AppState.tanggalList || []).forEach(function (t) { tanggalSet[t] = true; });
  const existingKeys = {};
  (window.AppState.allWeatherRows || []).forEach(function (r) {
    existingKeys[getRowKey(r)] = true;
  });

  rowsCompact.forEach(function (a) {
    const k = String(a[3] || '').trim();
    const rowObj = {
      tanggal: String(a[0] || '').trim(),
      jam_bmkg: String(a[1] || '').trim(),
      slot_waktu: String(a[2] || '').trim(),
      kode_adm4: k,
      kecamatan: resolveKecName(a[4], k),
      desa_kelurahan: String(a[5] || '').trim(),
      cuaca_kode: String(a[6] || '').trim(),
      cuaca_nama: String(a[7] || '').trim(),
      status_cuaca: String(a[8] || '').trim(),
      durasi_hujan_jam: Number(a[9]) || 0,
      rentang_hujan: String(a[10] || '-').trim(),
      suhu_c: Number(a[11]) || 0,
      rh_persen: Number(a[12]) || 0,
      angin_kmj: Number(a[13]) || 0,
      angin_arah: String(a[14] || '').trim(),
      updated_at: String(a[15] || '').trim(),
      lat: coord.lat,
      lng: coord.lng
    };
    const rKey = getRowKey(rowObj);
    if (!existingKeys[rKey]) {
      existingKeys[rKey] = true;
      window.AppState.allWeatherRows.push(rowObj);
      if (rowObj.tanggal) tanggalSet[rowObj.tanggal] = true;
    }
  });
  window.AppState.tanggalList = Object.keys(tanggalSet).sort();
}

function setBusy(isBusy, message) {
  const overlay = document.getElementById('loading-overlay');
  const textEl = document.getElementById('loading-text');
  if (!overlay) return;
  if (message && textEl) textEl.textContent = message;
  overlay.classList.toggle('d-none', !isBusy);
}

function setSyncPill(isVisible, text) {
  const pill = document.getElementById('topbar-sync-pill');
  if (!pill) return;
  if (!isVisible) {
    pill.classList.add('d-none');
    return;
  }
  const span = pill.querySelector('span:last-child');
  if (span && text) span.textContent = text;
  pill.classList.remove('d-none');
}

function showToast(message, type) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const variant = type === 'error' ? 'danger' : (type === 'success' ? 'success' : (type === 'warning' ? 'warning' : 'primary'));
  const textClass = variant === 'warning' ? 'text-dark' : 'text-white';
  const el = document.createElement('div');
  el.className = 'toast align-items-center border-0 bg-' + variant + ' ' + textClass;
  el.setAttribute('role', 'alert');
  el.innerHTML =
    '<div class="d-flex">' +
      '<div class="toast-body small fw-semibold">' + escapeHtml(message) + '</div>' +
      '<button type="button" class="btn-close ' + (variant === 'warning' ? '' : 'btn-close-white') + ' me-2 m-auto" data-bs-dismiss="toast"></button>' +
    '</div>';
  container.appendChild(el);
  const toast = new bootstrap.Toast(el, { delay: 3800 });
  el.addEventListener('hidden.bs.toast', function () {
    el.remove();
  });
  toast.show();
}

async function apiRequest(action, payload, options) {
  const opts = options || {};
  const bodyObj = Object.assign({ action: action }, payload || {});
  if (!opts.skipAuth && window.AppState.user && window.AppState.user.user_id_4digit) {
    bodyObj.user_id_4digit = window.AppState.user.user_id_4digit;
  }

  if (opts.busy) {
    setBusy(true, opts.busyMessage || 'Memproses...');
  }

  try {
    const res = await fetch(window.AppState.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyObj)
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (e) {
      throw new Error('Respons server bukan JSON yang valid.');
    }
    if (json && json.code === 'UNAUTHORIZED') {
      showToast(json.error || 'Sesi berakhir. Silakan masuk kembali.', 'error');
      logout();
      throw new Error(json.error || 'Akses ditolak.');
    }
    if (!json || json.ok === false) {
      throw new Error((json && json.error) ? json.error : 'Permintaan gagal diproses.');
    }
    return json;
  } finally {
    if (opts.busy) {
      setBusy(false);
    }
  }
}

function hydrateBootstrapBundle(bundle) {
  const kecMap = Object.assign({}, bundle.kec_map || {});
  const wilayahListRaw = Array.isArray(bundle.wilayah_list) ? bundle.wilayah_list : [];

  wilayahListRaw.forEach(function (w) {
    const adm3 = getAdm3Code(w.kode_adm4);
    const kName = String(w.kecamatan || '').trim();
    if (kName && !isNumericCode(kName)) {
      if (w.kecamatan_code) kecMap[String(w.kecamatan_code).trim()] = kName;
      if (adm3) kecMap[adm3] = kName;
    }
  });
  window.AppState.kecMap = kecMap;

  const coordMap = {};
  const kecDesaSets = {};
  const kecNameSet = {};
  const wilayahList = wilayahListRaw.map(function (w) {
    const kName = resolveKecName(w.kecamatan || w.kecamatan_code, w.kode_adm4);
    const desaName = String(w.desa_kelurahan || '').trim();
    coordMap[w.kode_adm4] = { lat: w.lat, lng: w.lng };
    if (kName) {
      kecNameSet[kName] = true;
      if (!kecDesaSets[kName]) kecDesaSets[kName] = {};
      if (desaName) kecDesaSets[kName][desaName] = true;
    }
    return {
      kode_adm4: String(w.kode_adm4 || '').trim(),
      kecamatan_code: String(w.kecamatan_code || getAdm3Code(w.kode_adm4)).trim(),
      kecamatan: kName,
      desa_kelurahan: desaName,
      lat: w.lat,
      lng: w.lng
    };
  });

  const compact = Array.isArray(bundle.rows_compact) ? bundle.rows_compact : [];
  const tanggalSet = {};
  const rows = new Array(compact.length);
  for (let i = 0; i < compact.length; i++) {
    const a = compact[i];
    const kodeAdm4 = String(a[3] || '').trim();
    const kName = resolveKecName(a[4], kodeAdm4);
    const desaName = String(a[5] || '').trim();
    const tgl = String(a[0] || '').trim();
    const coord = coordMap[kodeAdm4] || { lat: null, lng: null };
    if (tgl) tanggalSet[tgl] = true;
    if (kName) {
      kecNameSet[kName] = true;
      if (!kecDesaSets[kName]) kecDesaSets[kName] = {};
      if (desaName) kecDesaSets[kName][desaName] = true;
    }
    rows[i] = {
      tanggal: tgl,
      jam_bmkg: String(a[1] || '').trim(),
      slot_waktu: String(a[2] || '').trim(),
      kode_adm4: kodeAdm4,
      kecamatan: kName,
      desa_kelurahan: desaName,
      cuaca_kode: String(a[6] || '').trim(),
      cuaca_nama: String(a[7] || '').trim(),
      status_cuaca: String(a[8] || '').trim(),
      durasi_hujan_jam: Number(a[9]) || 0,
      rentang_hujan: String(a[10] || '-').trim(),
      suhu_c: Number(a[11]) || 0,
      rh_persen: Number(a[12]) || 0,
      angin_kmj: Number(a[13]) || 0,
      angin_arah: String(a[14] || '').trim(),
      updated_at: String(a[15] || '').trim(),
      lat: coord.lat,
      lng: coord.lng
    };
  }

  const kecDesaMap = {};
  Object.keys(kecDesaSets).forEach(function (k) {
    kecDesaMap[k] = Object.keys(kecDesaSets[k]).sort();
  });

  window.AppState.wilayahList = wilayahList;
  window.AppState.coordMap = coordMap;
  window.AppState.kecDesaMap = kecDesaMap;
  window.AppState.kecamatanList = Object.keys(kecNameSet).sort();
  window.AppState.tanggalList = (Array.isArray(bundle.tanggal_list) && bundle.tanggal_list.length > 0)
    ? bundle.tanggal_list.slice().sort()
    : Object.keys(tanggalSet).sort();
  window.AppState.allWeatherRows = rows;
  window.AppState.cuaca = rows;
  window.AppState.lastUpdated = bundle.last_updated || '';
  window.AppState.dataReady = true;

  if (window.AppState.selectedMap && window.AppState.selectedMap.size > 0) {
    const freshByKey = {};
    for (let i = 0; i < rows.length; i++) {
      freshByKey[getRowKey(rows[i])] = rows[i];
    }
    window.AppState.selectedMap.forEach(function (val, key) {
      if (freshByKey[key]) {
        window.AppState.selectedMap.set(key, freshByKey[key]);
      }
    });
  }

  updateTopbarTimestamp(window.AppState.lastUpdated);
}

function saveBootstrapToLocal(bundle) {
  try {
    const payload = {
      cached_at: Date.now(),
      wilayah_list: bundle.wilayah_list || [],
      kecamatan_list: bundle.kecamatan_list || [],
      kec_map: bundle.kec_map || {},
      tanggal_list: bundle.tanggal_list || [],
      rows_compact: bundle.rows_compact || [],
      last_updated: bundle.last_updated || ''
    };
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(payload));
  } catch (err) {
    return;
  }
}

function loadBootstrapFromLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DATA);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rows_compact)) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

function saveUserToLocal(user) {
  try {
    const copy = Object.assign({}, user);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(copy));
  } catch (err) {
    return;
  }
}

function loadUserFromLocal(expectedUid) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    const u = JSON.parse(raw);
    if (!u || u.user_id_4digit !== expectedUid) return null;
    return u;
  } catch (err) {
    return null;
  }
}

function notifyDataUpdated() {
  if (window.AppState.dashboardLoaded && typeof renderDashboardFromCache === 'function') {
    renderDashboardFromCache();
  }
  if (window.AppState.tabelLoaded && typeof renderTabelFromCache === 'function') {
    renderTabelFromCache(true);
  }
  if (window.AppState.laporanLoaded && typeof refreshLaporanSelectionView === 'function') {
    refreshLaporanSelectionView();
  }
}

async function fetchBootstrapData(forceRefresh) {
  if (window.AppState.bootstrapPromise && !forceRefresh) {
    return window.AppState.bootstrapPromise;
  }

  window.AppState.dataLoading = true;
  setSyncPill(true, 'Memuat data...');
  if (forceRefresh) {
    localStorage.removeItem(STORAGE_KEY_DATA);
  }

  const promise = apiRequest('get_bootstrap', {}, { skipAuth: false })
    .then(function (res) {
      saveBootstrapToLocal(res);
      hydrateBootstrapBundle(res);
      notifyDataUpdated();
      return res;
    })
    .catch(function (err) {
      showToast(err.message, 'error');
      throw err;
    })
    .finally(function () {
      window.AppState.dataLoading = false;
      window.AppState.bootstrapPromise = null;
      setSyncPill(false);
      updateFreshnessModalTimestamp();
    });

  window.AppState.bootstrapPromise = promise;
  return promise;
}

function filterLocalRows(filters) {
  const f = filters || {};
  const tanggal = String(f.tanggal || '').trim();
  const kodeAdm4 = String(f.kode_adm4 || '').trim();
  const kecamatan = normalizeNameKey(f.kecamatan);
  const desa = normalizeNameKey(f.desa_kelurahan);
  const desaCompact = compactTextKey(f.desa_kelurahan);
  const slot = normalizeNameKey(f.slot_waktu);
  const status = normalizeNameKey(f.status_cuaca);
  const durasiFilter = normalizeNameKey(f.durasi_filter || 'all');
  const search = normalizeNameKey(f.search);

  const src = window.AppState.allWeatherRows || [];
  const out = [];
  for (let i = 0; i < src.length; i++) {
    const r = src[i];
    if (tanggal && tanggal !== 'all' && r.tanggal !== tanggal) continue;
    if (kodeAdm4 && kodeAdm4 !== 'all') {
      if (String(r.kode_adm4 || '').trim() !== kodeAdm4) continue;
    } else {
      if (kecamatan && kecamatan !== 'all' && normalizeNameKey(r.kecamatan) !== kecamatan) continue;
      if (desa && desa !== 'all') {
        const rd = normalizeNameKey(r.desa_kelurahan);
        if (rd !== desa && compactTextKey(r.desa_kelurahan) !== desaCompact) continue;
      }
    }
    if (slot && slot !== 'all' && normalizeNameKey(r.slot_waktu) !== slot) continue;
    if (status && status !== 'all') {
      if (status === 'waspada_siaga') {
        if (r.status_cuaca === 'Normal') continue;
      } else if (normalizeNameKey(r.status_cuaca) !== status) {
        continue;
      }
    }
    if (durasiFilter && durasiFilter !== 'all') {
      const d = r.durasi_hujan_jam;
      if (durasiFilter === '1-2' && !(d >= 1 && d <= 2)) continue;
      if (durasiFilter === '3-5' && !(d >= 3 && d <= 5)) continue;
      if (durasiFilter === '6+' && !(d >= 6)) continue;
    }
    if (search) {
      const hay = (r.desa_kelurahan + ' ' + r.kecamatan + ' ' + r.kode_adm4).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }
    out.push(r);
  }
  return out;
}

function summarizeLocalRows(rows) {
  let normal = 0;
  let waspada = 0;
  let siaga = 0;
  const kecSet = {};
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.status_cuaca === 'Siaga/Ekstrem') siaga++;
    else if (r.status_cuaca === 'Waspada Hujan') waspada++;
    else normal++;
    if (r.kecamatan) kecSet[r.kecamatan] = true;
  }
  return {
    total: rows.length,
    normal: normal,
    waspada: waspada,
    siaga: siaga,
    kec_count: Object.keys(kecSet).length
  };
}

function getDesaOptionsForKec(kecamatan) {
  const map = window.AppState.kecDesaMap || {};
  if (kecamatan && kecamatan !== 'all') {
    return map[kecamatan] ? map[kecamatan].slice() : [];
  }
  const seen = {};
  Object.keys(map).forEach(function (k) {
    map[k].forEach(function (d) { seen[d] = true; });
  });
  return Object.keys(seen).sort();
}

function getTodayIsoWib() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function getNamaHari(dateObj) {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[dateObj.getDay()] || '';
}

function getNamaBulan(monthNum) {
  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return months[monthNum] || '';
}

function getNamaBulanPanjang(monthNum) {
  const months = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return months[monthNum] || '';
}

function formatTanggalIndo(isoDate) {
  const m = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(isoDate || '-');
  return Number(m[3]) + ' ' + getNamaBulanPanjang(Number(m[2])) + ' ' + m[1];
}

function formatDayCardLabel(isoDate) {
  const m = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return { top: isoDate || '-', sub: '' };
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  const shortDate = Number(m[3]) + ' ' + getNamaBulan(Number(m[2]));
  if (diffDays === 0) return { top: 'Hari Ini', sub: shortDate };
  if (diffDays === 1) return { top: 'Besok', sub: shortDate };
  if (diffDays === 2) return { top: 'Lusa', sub: shortDate };
  return { top: getNamaHari(target), sub: shortDate };
}

function getWeatherIcon(cuacaNama, statusCuaca) {
  const desc = String(cuacaNama || '').toLowerCase();
  if (desc.indexOf('petir') !== -1 || desc.indexOf('badai') !== -1) {
    return { cls: 'bi-cloud-lightning-rain-fill', color: '#dc2626' };
  }
  if (desc.indexOf('lebat') !== -1 || desc.indexOf('ekstrem') !== -1) {
    return { cls: 'bi-cloud-rain-heavy-fill', color: '#dc2626' };
  }
  if (desc.indexOf('angin kencang') !== -1) {
    return { cls: 'bi-wind', color: '#dc2626' };
  }
  if (desc.indexOf('hujan') !== -1 || desc.indexOf('gerimis') !== -1 || statusCuaca === 'Waspada Hujan') {
    return { cls: 'bi-cloud-rain-fill', color: '#d97706' };
  }
  if (desc.indexOf('kabut') !== -1 || desc.indexOf('kabur') !== -1 || desc.indexOf('asap') !== -1) {
    return { cls: 'bi-cloud-fog2-fill', color: '#64748b' };
  }
  if (desc.indexOf('cerah berawan') !== -1) {
    return { cls: 'bi-cloud-sun-fill', color: '#0284c7' };
  }
  if (desc.indexOf('cerah') !== -1) {
    return { cls: 'bi-sun-fill', color: '#f59e0b' };
  }
  return { cls: 'bi-clouds-fill', color: '#475569' };
}

function statusBadgeHtml(status) {
  if (status === 'Siaga/Ekstrem') {
    return '<span class="badge-status badge-siaga"><i class="bi bi-exclamation-octagon-fill"></i>Siaga/Ekstrem</span>';
  }
  if (status === 'Waspada Hujan') {
    return '<span class="badge-status badge-waspada"><i class="bi bi-exclamation-triangle-fill"></i>Waspada Hujan</span>';
  }
  return '<span class="badge-status badge-normal"><i class="bi bi-check-circle-fill"></i>Normal</span>';
}

function durasiText(r) {
  const dur = Number(r.durasi_hujan_jam) || 0;
  if (dur <= 0) return '-';
  return dur + ' jam (' + escapeHtml(r.rentang_hujan || '-') + ')';
}

function getSavedNickname(uid) {
  if (!uid) return '';
  try {
    return String(localStorage.getItem('sicuaca_nickname_' + uid) || '').trim();
  } catch (err) {
    return '';
  }
}

function saveNickname(uid, nickname) {
  if (!uid) return;
  try {
    const val = String(nickname || '').trim();
    if (val) {
      localStorage.setItem('sicuaca_nickname_' + uid, val);
    } else {
      localStorage.removeItem('sicuaca_nickname_' + uid);
    }
  } catch (err) {}
}

function getUserNickname(user) {
  if (!user) return 'Pengguna';
  const uid = String(user.user_id_4digit || '').trim();
  const savedLocal = getSavedNickname(uid);
  if (savedLocal) return savedLocal;
  const fromObj = String(user.nama_panggilan || '').trim();
  if (fromObj) return fromObj;
  const full = String(user.nama_lengkap || '').trim();
  if (!full) return 'Pengguna';
  return full.split(/\s+/)[0];
}

function updateTopbarUser() {
  const u = window.AppState.user;
  if (!u) return;
  const nameEl = document.getElementById('topbar-user-name');
  if (nameEl) nameEl.textContent = getUserNickname(u);
}

function formatLastUpdatedWib(ts) {
  const s = String(ts || '').trim();
  if (!s) return 'Belum ada data';
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
  if (m) {
    return Number(m[3]) + ' ' + getNamaBulan(Number(m[2])) + ' ' + m[1] + ', ' + m[4] + ':' + m[5] + ' WIB';
  }
  return s + ' WIB';
}

function updateFreshnessModalTimestamp() {
  const tsEl = document.getElementById('freshness-last-updated');
  if (!tsEl) return;
  if (window.AppState.lastUpdated) {
    tsEl.textContent = formatLastUpdatedWib(window.AppState.lastUpdated);
  } else if (window.AppState.dataLoading) {
    tsEl.textContent = 'Memeriksa waktu pembaruan...';
  } else {
    tsEl.textContent = 'Belum ada data di Cache_Cuaca';
  }
}

let freshnessModalBound_ = false;
function showDataFreshnessModal() {
  const modalEl = document.getElementById('modal-data-freshness');
  if (!modalEl) return;
  if (!freshnessModalBound_) {
    freshnessModalBound_ = true;
    const syncBtn = document.getElementById('btn-freshness-sync');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.hide();
        syncBmkgNow();
      });
    }
  }
  updateFreshnessModalTimestamp();
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function updateTopbarTimestamp(ts) {
  const el = document.getElementById('topbar-updated');
  if (el) {
    const label = ts ? ('Update: ' + formatLastUpdatedWib(ts)) : 'Belum ada cache BMKG';
    el.innerHTML = '<i class="bi bi-clock"></i><span>' + escapeHtml(label) + '</span>';
  }
  updateFreshnessModalTimestamp();
}

function updateSelectionBadges() {
  const count = window.AppState.selectedMap.size;
  const navBadge = document.getElementById('nav-selected-badge');
  const mobileBadge = document.getElementById('mobile-selected-badge');
  const goTab3Btn = document.getElementById('btn-lanjut-tab3');
  const selCountLabel = document.getElementById('tabel-selected-count');

  if (navBadge) {
    navBadge.textContent = String(count);
    navBadge.classList.toggle('d-none', count === 0);
  }
  if (mobileBadge) {
    mobileBadge.textContent = String(count);
    mobileBadge.classList.toggle('d-none', count === 0);
  }
  if (goTab3Btn) {
    goTab3Btn.innerHTML = 'Lanjut ke Tab 3 (' + count + ') <i class="bi bi-arrow-right"></i>';
    goTab3Btn.disabled = count === 0;
  }
  if (selCountLabel) {
    selCountLabel.textContent = String(count);
  }
}

function isDesktopFinePointer_() {
  return Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
}

function bindMagneticButton(el, maxOffset) {
  if (!el || el.dataset.magneticBound === '1') return;
  el.classList.add('magnetic-btn');
  if (!isDesktopFinePointer_()) return;
  el.dataset.magneticBound = '1';
  const offset = typeof maxOffset === 'number' ? maxOffset : 5;

  el.addEventListener('mousemove', function (e) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    const tx = Math.max(-offset, Math.min(offset, rx * offset * 2));
    const ty = Math.max(-offset, Math.min(offset, ry * offset * 2));
    el.style.transition = 'transform 80ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px, 0)';
  });

  el.addEventListener('mouseleave', function () {
    el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = '';
  });
}

function applyTiltCard(el, maxAngle) {
  if (!el || el.dataset.tiltBound === '1') return;
  el.classList.add('tilt-card');
  if (!isDesktopFinePointer_()) return;
  el.dataset.tiltBound = '1';
  const angle = typeof maxAngle === 'number' ? maxAngle : 4;

  el.addEventListener('mousemove', function (e) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * angle * 2;
    const rotX = (0.5 - py) * angle * 2;
    el.style.transition = 'transform 90ms ease-out';
    el.style.transform = 'perspective(800px) rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg)';
  });

  el.addEventListener('mouseleave', function () {
    el.style.transition = 'transform 250ms ease-out';
    el.style.transform = '';
  });
}

function initInteractiveEffects(rootEl) {
  const scope = rootEl || document;
  scope.querySelectorAll('.magnetic-btn, #dash-btn-open-filter, #dash-btn-download-map, #btn-load-bulanan, #btn-gen-png, #btn-share-wa, #btn-download-all-slides, #btn-export-h-doc, #btn-export-h-pdf, #btn-export-h-xlsx, #btn-toggle-lap-metadata, #btn-tabel-filter, #btn-filter-tabel, [data-magnetic="1"]').forEach(function (btn) {
    bindMagneticButton(btn, 5);
  });
  scope.querySelectorAll('#tab-dashboard .aw-widget, #tab-laporan .aw-widget').forEach(function (card) {
    applyTiltCard(card, 4);
  });
  scope.querySelectorAll('#tab-laporan .story-slide-card').forEach(function (card) {
    applyTiltCard(card, 5);
  });
}

window.bindMagneticButton = bindMagneticButton;
window.applyTiltCard = applyTiltCard;
window.initInteractiveEffects = initInteractiveEffects;
window.getSavedNickname = getSavedNickname;
window.saveNickname = saveNickname;
window.getUserNickname = getUserNickname;

function switchTab(tabName) {
  window.AppState.activeTab = tabName;
  document.querySelectorAll('.app-tab-pane').forEach(function (p) {
    p.classList.toggle('d-none', p.id !== 'tab-' + tabName);
  });
  document.querySelectorAll('.nav-pill-btn, .mobile-nav-item').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });

  if (tabName === 'dashboard') {
    if (!window.AppState.dashboardLoaded && typeof initDashboardModule === 'function') {
      initDashboardModule();
    } else if (typeof refreshDashboardMapSize === 'function') {
      setTimeout(refreshDashboardMapSize, 100);
    }
  } else if (tabName === 'tabel') {
    if (!window.AppState.tabelLoaded && typeof initTabelModule === 'function') {
      initTabelModule();
    } else if (typeof renderTabelFromCache === 'function') {
      renderTabelFromCache(false);
    }
  } else if (tabName === 'laporan') {
    if (!window.AppState.laporanLoaded && typeof initLaporanModule === 'function') {
      initLaporanModule();
    } else if (typeof refreshLaporanSelectionView === 'function') {
      refreshLaporanSelectionView();
    }
  } else if (tabName === 'akun') {
    if (!window.AppState.akunLoaded && typeof initAkunModule === 'function') {
      initAkunModule();
    } else if (typeof renderAkunFormValues === 'function') {
      renderAkunFormValues();
    }
  }

  initInteractiveEffects(document.getElementById('tab-' + tabName));
  syncHeaderOffset();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let headerResizeObserver_ = null;
function syncHeaderOffset() {
  const header = document.querySelector('.app-topbar');
  if (!header) return;
  const h = header.getBoundingClientRect().height;
  if (h > 0) {
    document.documentElement.style.setProperty('--header-height', Math.ceil(h) + 'px');
  }
  if (!headerResizeObserver_ && typeof ResizeObserver !== 'undefined') {
    headerResizeObserver_ = new ResizeObserver(function () {
      const nextH = header.getBoundingClientRect().height;
      if (nextH > 0) {
        document.documentElement.style.setProperty('--header-height', Math.ceil(nextH) + 'px');
      }
    });
    headerResizeObserver_.observe(header);
  }
}

window.syncHeaderOffset = syncHeaderOffset;

function enterApp(user, options) {
  const opts = options || {};
  window.AppState.user = user;
  localStorage.setItem(STORAGE_KEY_UID, user.user_id_4digit);
  saveUserToLocal(user);
  updateTopbarUser();
  document.getElementById('view-login').classList.add('d-none');
  document.getElementById('view-app').classList.remove('d-none');
  syncHeaderOffset();
  requestAnimationFrame(syncHeaderOffset);
  setTimeout(syncHeaderOffset, 120);
  window.AppState.dashboardLoaded = false;
  window.AppState.tabelLoaded = false;
  window.AppState.laporanLoaded = false;
  window.AppState.akunLoaded = false;
  updateSelectionBadges();

  const cached = loadBootstrapFromLocal();
  if (cached && cached.rows_compact && cached.rows_compact.length > 0) {
    hydrateBootstrapBundle(cached);
  }

  switchTab('dashboard');

  const cacheStale = !cached || (Date.now() - (cached.cached_at || 0) > LOCAL_CACHE_MAX_AGE_MS);
  if (!opts.skipBootstrap && (opts.forceBootstrap || cacheStale || !window.AppState.dataReady)) {
    fetchBootstrapData(true).catch(function () { return; });
  }

  setTimeout(showDataFreshnessModal, 180);
}

function logout() {
  localStorage.removeItem(STORAGE_KEY_UID);
  localStorage.removeItem(STORAGE_KEY_USER);
  window.AppState.user = null;
  window.AppState.selectedMap.clear();
  window.AppState.dashboardLoaded = false;
  window.AppState.tabelLoaded = false;
  window.AppState.laporanLoaded = false;
  window.AppState.akunLoaded = false;
  document.getElementById('view-app').classList.add('d-none');
  document.getElementById('view-login').classList.remove('d-none');
  if (typeof renderLoginView === 'function') {
    renderLoginView();
  }
}

async function syncBmkgNow() {
  const btn = document.getElementById('btn-sync-bmkg');
  if (btn) btn.disabled = true;
  setSyncPill(true, 'Sinkron BMKG...');
  try {
    localStorage.removeItem(STORAGE_KEY_DATA);
    const res = await apiRequest('sync_cache', {}, {
      busy: true,
      busyMessage: 'Menarik prakiraan cuaca BMKG untuk 312 desa...'
    });
    const st = res.sync_status || {};
    if (res.result && res.result.status === 'partial') {
      showToast('Sinkronisasi sebagian selesai (' + st.cursor + '/' + st.total + '). Lanjutan berjalan otomatis.', 'warning');
    } else if (st.in_progress) {
      showToast(res.message || 'Sinkronisasi sedang berjalan di latar belakang.', 'info');
    } else {
      showToast('Sinkronisasi BMKG selesai (' + (st.last_row_count || 0) + ' baris data).', 'success');
    }
    localStorage.removeItem(STORAGE_KEY_DATA);
    window.AppState.allWeatherRows = [];
    window.AppState.cuaca = [];
    await fetchBootstrapData(true);
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    setSyncPill(false);
    if (btn) btn.disabled = false;
  }
}

let deferredInstallPrompt_ = null;

function isEditableTarget_(el) {
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
}

function initCopyProtection_() {
  document.addEventListener('contextmenu', function (e) {
    if (!isEditableTarget_(e.target)) {
      e.preventDefault();
    }
  });
  ['copy', 'cut'].forEach(function (evtName) {
    document.addEventListener(evtName, function (e) {
      if (!isEditableTarget_(e.target)) {
        e.preventDefault();
      }
    });
  });
}

function initPwaSupport_() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { return; });
    });
  }

  const installItem = document.getElementById('nav-install-app-item');
  const installBtn = document.getElementById('btn-install-app');

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt_ = e;
    if (installItem) installItem.classList.remove('d-none');
  });

  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt_ = null;
    if (installItem) installItem.classList.add('d-none');
    showToast('Aplikasi EWS OKU Timur berhasil dipasang.', 'success');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async function () {
      if (!deferredInstallPrompt_) return;
      deferredInstallPrompt_.prompt();
      try {
        await deferredInstallPrompt_.userChoice;
      } catch (err) {}
      deferredInstallPrompt_ = null;
      if (installItem) installItem.classList.add('d-none');
    });
  }
}

document.addEventListener('DOMContentLoaded', async function () {
  applyTheme(getSavedTheme());
  initCopyProtection_();
  initPwaSupport_();
  initInteractiveEffects(document);
  syncHeaderOffset();
  window.addEventListener('load', syncHeaderOffset, { passive: true });
  window.addEventListener('resize', syncHeaderOffset, { passive: true });
  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  const syncBtn = document.getElementById('btn-sync-bmkg');
  if (syncBtn) syncBtn.addEventListener('click', syncBmkgNow);

  if (typeof renderLoginView === 'function') {
    renderLoginView();
  }

  const savedUid = localStorage.getItem(STORAGE_KEY_UID);
  if (savedUid && /^\d{4}$/.test(savedUid)) {
    const localUser = loadUserFromLocal(savedUid);
    if (localUser) {
      enterApp(localUser, { forceBootstrap: false });
      apiRequest('login', { user_id_4digit: savedUid }, { skipAuth: true })
        .then(function (res) {
          if (res.user) {
            const savedNick = getSavedNickname(res.user.user_id_4digit);
            if (savedNick) res.user.nama_panggilan = savedNick;
            window.AppState.user = res.user;
            saveUserToLocal(res.user);
            updateTopbarUser();
            if (window.AppState.akunLoaded && typeof renderAkunFormValues === 'function') {
              renderAkunFormValues();
            }
          }
        })
        .catch(function () { return; });
      return;
    }

    setSyncPill(true, 'Memulihkan sesi...');
    try {
      const res = await apiRequest('login', { user_id_4digit: savedUid }, { skipAuth: true });
      if (res.user) {
        enterApp(res.user, { forceBootstrap: true });
        return;
      }
    } catch (err) {
      localStorage.removeItem(STORAGE_KEY_UID);
    } finally {
      setSyncPill(false);
    }
  }
  document.getElementById('view-login').classList.remove('d-none');
});
