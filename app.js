const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbx4ySx1aNHhMx05lqgKksrVucBcsLxWgWwU1CsMv284wO_AZI6t27aVuuK1O49Ri1dt/exec';
const STORAGE_KEY_UID = 'sicuaca_okut_uid';

window.AppState = {
  apiUrl: API_BASE_URL,
  user: null,
  activeTab: 'dashboard',
  dashboardLoaded: false,
  tabelLoaded: false,
  laporanLoaded: false,
  akunLoaded: false,
  dashboardData: null,
  wilayahList: [],
  kecamatanList: [],
  tanggalList: [],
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

function setBusy(isBusy, message) {
  const overlay = document.getElementById('loading-overlay');
  const textEl = document.getElementById('loading-text');
  if (!overlay) return;
  if (message && textEl) textEl.textContent = message;
  overlay.classList.toggle('d-none', !isBusy);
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

function updateTopbarUser() {
  const u = window.AppState.user;
  if (!u) return;
  const nameEl = document.getElementById('topbar-user-name');
  const codeEl = document.getElementById('topbar-user-code');
  if (nameEl) nameEl.textContent = u.nama_lengkap || 'Pelapor';
  if (codeEl) codeEl.textContent = u.user_id_4digit || '----';
}

function updateTopbarTimestamp(ts) {
  const el = document.getElementById('topbar-updated');
  if (!el) return;
  const label = ts ? ('Update: ' + ts + ' WIB') : 'Belum ada cache BMKG';
  el.innerHTML = '<i class="bi bi-clock"></i><span>' + escapeHtml(label) + '</span>';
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

function switchTab(tabName) {
  window.AppState.activeTab = tabName;
  const panes = document.querySelectorAll('.app-tab-pane');
  panes.forEach(function (p) {
    p.classList.toggle('d-none', p.id !== 'tab-' + tabName);
  });
  document.querySelectorAll('.nav-pill-btn, .mobile-nav-item').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });

  if (tabName === 'dashboard') {
    if (!window.AppState.dashboardLoaded && typeof initDashboardModule === 'function') {
      initDashboardModule();
    } else if (typeof refreshDashboardMapSize === 'function') {
      setTimeout(refreshDashboardMapSize, 120);
    }
  } else if (tabName === 'tabel') {
    if (!window.AppState.tabelLoaded && typeof initTabelModule === 'function') {
      initTabelModule();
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
}

function enterApp(user) {
  window.AppState.user = user;
  localStorage.setItem(STORAGE_KEY_UID, user.user_id_4digit);
  updateTopbarUser();
  document.getElementById('view-login').classList.add('d-none');
  document.getElementById('view-app').classList.remove('d-none');
  window.AppState.dashboardLoaded = false;
  window.AppState.tabelLoaded = false;
  window.AppState.laporanLoaded = false;
  window.AppState.akunLoaded = false;
  updateSelectionBadges();
  switchTab('dashboard');
}

function logout() {
  localStorage.removeItem(STORAGE_KEY_UID);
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
  try {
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
    if (typeof loadDashboardData === 'function' && window.AppState.dashboardLoaded) {
      await loadDashboardData();
    }
    if (typeof loadTabelData === 'function' && window.AppState.tabelLoaded) {
      await loadTabelData(1);
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', async function () {
  const syncBtn = document.getElementById('btn-sync-bmkg');
  if (syncBtn) syncBtn.addEventListener('click', syncBmkgNow);

  if (typeof renderLoginView === 'function') {
    renderLoginView();
  }

  const savedUid = localStorage.getItem(STORAGE_KEY_UID);
  if (savedUid && /^\d{4}$/.test(savedUid)) {
    try {
      const res = await apiRequest('login', { user_id_4digit: savedUid }, {
        skipAuth: true,
        busy: true,
        busyMessage: 'Memulihkan sesi...'
      });
      if (res.user) {
        enterApp(res.user);
        return;
      }
    } catch (err) {
      localStorage.removeItem(STORAGE_KEY_UID);
    }
  }
  document.getElementById('view-login').classList.remove('d-none');
});
