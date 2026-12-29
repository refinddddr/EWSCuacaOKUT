let adminUsersCache_ = [];
let adminModalBound_ = false;

function isCurrentUserAdmin_() {
  return Boolean(window.AppState.user && String(window.AppState.user.user_id_4digit) === '2121');
}

function initAkunModule() {
  window.AppState.akunLoaded = true;
  const container = document.getElementById('tab-akun');
  if (!container) return;

  container.innerHTML =
    '<div class="row g-3">' +
      '<div class="col-12 col-lg-7">' +
        '<div class="panel-card p-3 p-sm-4">' +
          '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
            '<div class="min-w-0">' +
              '<h2 class="h6 fw-extrabold mb-0"><i class="bi bi-person-badge text-primary me-1"></i>Identitas Pelapor &amp; Profil</h2>' +
              '<div class="small text-muted">Digunakan otomatis pada blok TTD laporan .docx dan footer infografis PNG.</div>' +
            '</div>' +
            '<div class="text-start text-sm-end">' +
              '<div class="small text-muted mb-1">Kode Akses 4 Digit</div>' +
              '<div class="code-readonly-pill">' +
                '<span id="akun-code-display">----</span>' +
                '<button id="btn-copy-akun-code" type="button" class="btn btn-sm btn-link p-0 text-primary" title="Salin kode"><i class="bi bi-clipboard"></i></button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<form id="form-akun-profil">' +
            '<div class="row g-3 mb-3">' +
              '<div class="col-12 col-md-7">' +
                '<label for="akun-nama" class="form-label small fw-semibold">Nama Lengkap &amp; Gelar</label>' +
                '<input id="akun-nama" type="text" class="form-control rounded-3" required>' +
              '</div>' +
              '<div class="col-12 col-md-5">' +
                '<label for="akun-panggilan" class="form-label small fw-semibold">Nama Panggilan</label>' +
                '<input id="akun-panggilan" type="text" maxlength="24" class="form-control rounded-3" placeholder="Otomatis dari kata pertama">' +
              '</div>' +
            '</div>' +
            '<div class="row g-3 mb-3">' +
              '<div class="col-12 col-md-6">' +
                '<label for="akun-nip" class="form-label small fw-semibold">NIP (18 Digit)</label>' +
                '<input id="akun-nip" type="text" inputmode="numeric" maxlength="18" class="form-control rounded-3" required>' +
              '</div>' +
              '<div class="col-12 col-md-6">' +
                '<label for="akun-jabatan" class="form-label small fw-semibold">Jabatan</label>' +
                '<input id="akun-jabatan" type="text" class="form-control rounded-3" placeholder="Contoh: Analis Kebencanaan Ahli Pertama">' +
              '</div>' +
            '</div>' +
            '<div class="mb-3">' +
              '<label for="akun-unit" class="form-label small fw-semibold">Unit Kerja / Instansi</label>' +
              '<input id="akun-unit" type="text" class="form-control rounded-3" placeholder="Contoh: BPBD Kabupaten OKU Timur">' +
            '</div>' +
            '<div class="mb-3">' +
              '<label for="akun-canva" class="form-label small fw-semibold">URL Template Canva</label>' +
              '<input id="akun-canva" type="url" class="form-control rounded-3" placeholder="https://www.canva.com/design/...">' +
            '</div>' +
            '<div class="form-check form-switch mb-4">' +
              '<input id="akun-show-ttd" class="form-check-input" type="checkbox" checked>' +
              '<label class="form-check-label small fw-semibold" for="akun-show-ttd">Tampilkan tanda tangan mini pada footer Infografis PNG</label>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold"><i class="bi bi-save me-1"></i>Simpan Profil</button>' +
          '</form>' +
        '</div>' +
      '</div>' +

      '<div class="col-12 col-lg-5">' +
        '<div class="panel-card p-3 p-sm-4">' +
          '<h2 class="h6 fw-extrabold mb-1"><i class="bi bi-pen text-primary me-1"></i>Tanda Tangan Digital (PNG)</h2>' +
          '<div class="small text-muted mb-3">Disimpan privat di Google Drive &amp; dikirim via Base64. Format PNG transparan, maks. 2 MB.</div>' +
          '<div id="akun-ttd-preview" class="ttd-preview-box mb-3">' +
            '<div class="small text-muted text-center">Belum ada file TTD diunggah.</div>' +
          '</div>' +
          '<input id="akun-ttd-input" type="file" accept="image/png" class="d-none">' +
          '<div class="d-flex flex-wrap gap-2 mb-3">' +
            '<button id="btn-upload-ttd" type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-semibold"><i class="bi bi-upload me-1"></i>Upload File PNG TTD</button>' +
            '<button id="btn-delete-ttd" type="button" class="btn btn-outline-danger btn-sm rounded-pill fw-semibold d-none"><i class="bi bi-trash me-1"></i>Hapus TTD</button>' +
          '</div>' +
          '<div class="small text-muted border-top pt-2"><i class="bi bi-clock-history me-1"></i>Terakhir diperbarui: <span id="akun-updated-at">-</span></div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div id="admin-users-panel" class="panel-card p-3 p-sm-4 mt-3 d-none">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
        '<div class="min-w-0">' +
          '<h2 class="h6 fw-extrabold mb-0"><i class="bi bi-shield-lock-fill text-danger me-1"></i>Kelola Semua Akun (Admin)</h2>' +
          '<div class="small text-muted">Panel khusus Admin 2121 untuk melihat, menambah, mengubah, dan menghapus akun terdaftar.</div>' +
        '</div>' +
        '<div class="d-flex flex-wrap gap-2">' +
          '<button id="btn-admin-refresh-users" type="button" class="btn btn-outline-secondary btn-sm rounded-pill fw-semibold"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang</button>' +
          '<button id="btn-admin-add-user" type="button" class="btn btn-primary btn-sm rounded-pill fw-bold px-3"><i class="bi bi-person-plus-fill me-1"></i>Tambah Akun</button>' +
        '</div>' +
      '</div>' +
      '<div class="table-responsive admin-table-scroll">' +
        '<table class="table table-sm table-hover table-ews mb-0">' +
          '<thead>' +
            '<tr>' +
              '<th>PIN</th>' +
              '<th>Nama Lengkap</th>' +
              '<th>NIP</th>' +
              '<th>Jabatan / Unit Kerja</th>' +
              '<th>Role</th>' +
              '<th>Password Pemulihan</th>' +
              '<th class="text-end">Aksi</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="admin-users-tbody"><tr><td colspan="7" class="text-center py-3 text-muted">Memuat daftar akun...</td></tr></tbody>' +
        '</table>' +
      '</div>' +
    '</div>';

  bindAkunEvents_();
  renderAkunFormValues();
}

function bindAkunEvents_() {
  const nipEl = document.getElementById('akun-nip');
  nipEl.addEventListener('input', function () {
    nipEl.value = nipEl.value.replace(/\D/g, '').slice(0, 18);
  });

  document.getElementById('btn-copy-akun-code').addEventListener('click', function () {
    const code = window.AppState.user ? window.AppState.user.user_id_4digit : '';
    if (code && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      showToast('Kode akses ' + code + ' disalin.', 'success');
    }
  });

  document.getElementById('form-akun-profil').addEventListener('submit', async function (e) {
    e.preventDefault();
    const nicknameInput = document.getElementById('akun-panggilan').value.trim();
    const payload = {
      nama_lengkap: document.getElementById('akun-nama').value.trim(),
      nama_panggilan: nicknameInput,
      nip: document.getElementById('akun-nip').value.trim(),
      jabatan: document.getElementById('akun-jabatan').value.trim(),
      unit_kerja: document.getElementById('akun-unit').value.trim(),
      canva_template_url: document.getElementById('akun-canva').value.trim(),
      show_ttd_png: document.getElementById('akun-show-ttd').checked
    };
    const uid = window.AppState.user ? String(window.AppState.user.user_id_4digit || '').trim() : '';
    try {
      const res = await apiRequest('update_profile', payload, {
        busy: true,
        busyMessage: 'Menyimpan profil...'
      });
      if (typeof saveNickname === 'function') saveNickname(uid, nicknameInput);
      const updatedUser = Object.assign({}, res.user || window.AppState.user || {});
      updatedUser.nama_panggilan = nicknameInput;
      window.AppState.user = updatedUser;
      if (typeof saveUserToLocal === 'function') saveUserToLocal(updatedUser);
      updateTopbarUser();
      renderAkunFormValues();
      showToast('Profil berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-upload-ttd').addEventListener('click', function () {
    document.getElementById('akun-ttd-input').click();
  });

  document.getElementById('akun-ttd-input').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'image/png') {
      showToast('File harus berformat PNG transparan.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran file maksimal 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const res = await apiRequest('upload_ttd', { ttd_base64: reader.result }, {
          busy: true,
          busyMessage: 'Mengunggah TTD privat ke Drive...'
        });
        window.AppState.user.ttd_file_id = res.ttd_file_id;
        window.AppState.user.has_ttd = true;
        window.AppState.user.ttd_base64 = res.ttd_base64;
        window.AppState.user.updated_at = res.updated_at;
        if (typeof saveUserToLocal === 'function') saveUserToLocal(window.AppState.user);
        renderAkunFormValues();
        showToast('Tanda tangan PNG berhasil diunggah.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('btn-delete-ttd').addEventListener('click', async function () {
    if (!confirm('Hapus file tanda tangan PNG saat ini?')) return;
    try {
      const res = await apiRequest('delete_ttd', {}, {
        busy: true,
        busyMessage: 'Menghapus TTD...'
      });
      window.AppState.user.ttd_file_id = '';
      window.AppState.user.has_ttd = false;
      window.AppState.user.ttd_base64 = '';
      window.AppState.user.updated_at = res.updated_at;
      if (typeof saveUserToLocal === 'function') saveUserToLocal(window.AppState.user);
      renderAkunFormValues();
      showToast('File TTD berhasil dihapus.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('btn-admin-refresh-users').addEventListener('click', loadAdminUsers_);
  document.getElementById('btn-admin-add-user').addEventListener('click', function () {
    openAdminUserModal_('create', null);
  });
  bindAdminModalOnce_();
}

function renderAkunFormValues() {
  const u = window.AppState.user;
  if (!u) return;
  document.getElementById('akun-code-display').textContent = u.user_id_4digit || '----';
  document.getElementById('akun-nama').value = u.nama_lengkap || '';
  const nickEl = document.getElementById('akun-panggilan');
  if (nickEl) {
    const savedNick = typeof getSavedNickname === 'function' ? getSavedNickname(u.user_id_4digit) : '';
    nickEl.value = savedNick || u.nama_panggilan || '';
  }
  document.getElementById('akun-nip').value = u.nip || '';
  document.getElementById('akun-jabatan').value = u.jabatan || '';
  document.getElementById('akun-unit').value = u.unit_kerja || '';
  document.getElementById('akun-canva').value = u.canva_template_url || '';
  document.getElementById('akun-show-ttd').checked = u.show_ttd_png !== false;
  document.getElementById('akun-updated-at').textContent = u.updated_at || '-';

  const preview = document.getElementById('akun-ttd-preview');
  const delBtn = document.getElementById('btn-delete-ttd');
  if (u.ttd_base64) {
    preview.innerHTML = '<img src="' + escapeHtml(u.ttd_base64) + '" alt="Tanda tangan digital">';
    delBtn.classList.remove('d-none');
  } else {
    preview.innerHTML = '<div class="small text-muted text-center">Belum ada file TTD diunggah.</div>';
    delBtn.classList.add('d-none');
  }

  const adminPanel = document.getElementById('admin-users-panel');
  if (adminPanel) {
    const isAdmin = isCurrentUserAdmin_();
    adminPanel.classList.toggle('d-none', !isAdmin);
    if (isAdmin) {
      loadAdminUsers_();
    }
  }
}

async function loadAdminUsers_() {
  if (!isCurrentUserAdmin_()) return;
  const tbody = document.getElementById('admin-users-tbody');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" class="text-center py-3 text-muted"><span class="spinner-border spinner-border-sm me-2"></span>Memuat daftar akun...</td></tr>';
  try {
    const res = await apiRequest('admin_list_users', {});
    adminUsersCache_ = res.users || [];
    renderAdminUsersTable_(adminUsersCache_);
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-3 text-danger">' + escapeHtml(err.message) + '</td></tr>';
  }
}

function renderAdminUsersTable_(users) {
  const tbody = document.getElementById('admin-users-tbody');
  if (!tbody) return;
  if (!users || users.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-3 text-muted">Belum ada akun terdaftar.</td></tr>';
    return;
  }
  let html = '';
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    const isMainAdmin = u.user_id_4digit === '2121';
    const roleBadge = isMainAdmin
      ? '<span class="badge bg-danger-subtle text-danger rounded-pill">Admin</span>'
      : '<span class="badge bg-primary-subtle text-primary rounded-pill">Pelapor</span>';
    const pwBadge = u.has_recovery_password
      ? '<span class="badge bg-success-subtle text-success rounded-pill"><i class="bi bi-check-circle me-1"></i>Aktif</span>'
      : '<span class="badge bg-secondary-subtle text-secondary rounded-pill">Belum diatur</span>';
    const jabUnit = [u.jabatan, u.unit_kerja].filter(Boolean).join(' · ') || '-';
    html +=
      '<tr>' +
        '<td class="font-monospace fw-bold">' + escapeHtml(u.user_id_4digit) + '</td>' +
        '<td class="fw-semibold">' + escapeHtml(u.nama_lengkap) + '</td>' +
        '<td class="font-monospace small">' + escapeHtml(u.nip) + '</td>' +
        '<td class="small">' + escapeHtml(jabUnit) + '</td>' +
        '<td>' + roleBadge + '</td>' +
        '<td>' + pwBadge + '</td>' +
        '<td class="text-end text-nowrap">' +
          '<button type="button" class="btn btn-sm btn-outline-primary rounded-pill me-1 btn-admin-edit" data-pin="' + escapeHtml(u.user_id_4digit) + '"><i class="bi bi-pencil-square me-1"></i>Edit</button>' +
          (isMainAdmin
            ? '<button type="button" class="btn btn-sm btn-outline-secondary rounded-pill" disabled title="Akun admin utama tidak dapat dihapus"><i class="bi bi-lock"></i></button>'
            : '<button type="button" class="btn btn-sm btn-outline-danger rounded-pill btn-admin-del" data-pin="' + escapeHtml(u.user_id_4digit) + '"><i class="bi bi-trash me-1"></i>Hapus</button>') +
        '</td>' +
      '</tr>';
  }
  tbody.innerHTML = html;

  tbody.querySelectorAll('.btn-admin-edit').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const pin = btn.getAttribute('data-pin');
      const found = adminUsersCache_.find(function (x) { return x.user_id_4digit === pin; });
      if (found) openAdminUserModal_('edit', found);
    });
  });

  tbody.querySelectorAll('.btn-admin-del').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const pin = btn.getAttribute('data-pin');
      const found = adminUsersCache_.find(function (x) { return x.user_id_4digit === pin; });
      if (!found) return;
      deleteAdminUser_(found);
    });
  });
}

function bindAdminModalOnce_() {
  if (adminModalBound_) return;
  const modalEl = document.getElementById('modal-admin-user');
  if (!modalEl) return;
  adminModalBound_ = true;

  const pinEl = document.getElementById('admin-u-pin');
  const nipEl = document.getElementById('admin-u-nip');
  const pwEl = document.getElementById('admin-u-pw');
  const togglePwBtn = document.getElementById('btn-toggle-admin-pw');
  const form = document.getElementById('form-admin-user');
  const errBox = document.getElementById('admin-u-error');
  const submitBtn = document.getElementById('btn-admin-u-submit');

  pinEl.addEventListener('input', function () {
    pinEl.value = pinEl.value.replace(/\D/g, '').slice(0, 4);
  });
  nipEl.addEventListener('input', function () {
    nipEl.value = nipEl.value.replace(/\D/g, '').slice(0, 18);
  });
  togglePwBtn.addEventListener('click', function () {
    const hidden = pwEl.type === 'password';
    pwEl.type = hidden ? 'text' : 'password';
    togglePwBtn.innerHTML = hidden ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const mode = document.getElementById('admin-u-mode').value;
    const targetPin = document.getElementById('admin-u-target-pin').value;
    const pin = pinEl.value.replace(/\D/g, '').trim();
    const nama = document.getElementById('admin-u-nama').value.trim();
    const nip = nipEl.value.replace(/\D/g, '').trim();
    const jabatan = document.getElementById('admin-u-jabatan').value.trim();
    const unitKerja = document.getElementById('admin-u-unit').value.trim();
    const pw = pwEl.value.trim();

    if (!nama) {
      errBox.textContent = 'Nama lengkap & gelar wajib diisi.';
      errBox.classList.remove('d-none');
      return;
    }
    if (!/^\d{18}$/.test(nip)) {
      errBox.textContent = 'NIP harus tepat 18 digit angka.';
      errBox.classList.remove('d-none');
      return;
    }
    if (pin && !/^\d{4}$/.test(pin)) {
      errBox.textContent = 'PIN harus tepat 4 digit angka.';
      errBox.classList.remove('d-none');
      return;
    }
    if (pw && pw.length < 4) {
      errBox.textContent = 'Password pemulihan minimal 4 karakter.';
      errBox.classList.remove('d-none');
      return;
    }

    submitBtn.disabled = true;
    try {
      if (mode === 'create') {
        const res = await apiRequest('admin_create_user', {
          pin: pin,
          nama_lengkap: nama,
          nip: nip,
          jabatan: jabatan,
          unit_kerja: unitKerja,
          password_pemulihan: pw
        }, { busy: true, busyMessage: 'Menambahkan akun baru...' });
        showToast('Akun baru berhasil dibuat dengan PIN ' + res.user.user_id_4digit + '.', 'success');
      } else {
        const res = await apiRequest('admin_update_user', {
          target_user_id_4digit: targetPin,
          new_user_id_4digit: pin || targetPin,
          nama_lengkap: nama,
          nip: nip,
          jabatan: jabatan,
          unit_kerja: unitKerja,
          new_password_pemulihan: pw
        }, { busy: true, busyMessage: 'Menyimpan perubahan akun...' });
        if (targetPin === '2121' && window.AppState.user && window.AppState.user.user_id_4digit === '2121') {
          window.AppState.user.nama_lengkap = res.user.nama_lengkap;
          window.AppState.user.nip = res.user.nip;
          window.AppState.user.jabatan = res.user.jabatan;
          window.AppState.user.unit_kerja = res.user.unit_kerja;
          window.AppState.user.updated_at = res.user.updated_at;
          if (typeof saveUserToLocal === 'function') saveUserToLocal(window.AppState.user);
          updateTopbarUser();
          document.getElementById('akun-nama').value = res.user.nama_lengkap || '';
          document.getElementById('akun-nip').value = res.user.nip || '';
          document.getElementById('akun-jabatan').value = res.user.jabatan || '';
          document.getElementById('akun-unit').value = res.user.unit_kerja || '';
          document.getElementById('akun-updated-at').textContent = res.user.updated_at || '-';
        }
        showToast('Akun ' + res.user.user_id_4digit + ' berhasil diperbarui.', 'success');
      }
      bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      await loadAdminUsers_();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('d-none');
    } finally {
      submitBtn.disabled = false;
    }
  });
}

function openAdminUserModal_(mode, user) {
  const modalEl = document.getElementById('modal-admin-user');
  if (!modalEl) return;
  bindAdminModalOnce_();
  document.getElementById('admin-u-error').classList.add('d-none');
  document.getElementById('admin-u-mode').value = mode;
  document.getElementById('admin-u-target-pin').value = user ? user.user_id_4digit : '';
  document.getElementById('modal-admin-user-title').textContent = mode === 'create'
    ? 'Tambah Akun Baru'
    : ('Edit Akun — PIN ' + user.user_id_4digit);

  const pinEl = document.getElementById('admin-u-pin');
  const pinHint = document.getElementById('admin-u-pin-hint');
  const pwLabel = document.getElementById('admin-u-pw-label');
  const pwEl = document.getElementById('admin-u-pw');

  pinEl.value = user ? user.user_id_4digit : '';
  pinEl.disabled = Boolean(user && user.user_id_4digit === '2121');
  pinHint.textContent = mode === 'create'
    ? 'Kosongkan agar PIN 4 digit dibuat acak otomatis.'
    : (user && user.user_id_4digit === '2121'
      ? 'PIN Admin utama 2121 tidak dapat diubah.'
      : 'Ubah jika ingin mengganti PIN login akun ini.');

  document.getElementById('admin-u-nama').value = user ? (user.nama_lengkap || '') : '';
  document.getElementById('admin-u-nip').value = user ? (user.nip || '') : '';
  document.getElementById('admin-u-jabatan').value = user ? (user.jabatan || '') : '';
  document.getElementById('admin-u-unit').value = user ? (user.unit_kerja || '') : '';
  pwEl.value = '';
  pwEl.type = 'password';
  document.getElementById('btn-toggle-admin-pw').innerHTML = '<i class="bi bi-eye"></i>';
  pwLabel.textContent = mode === 'create'
    ? 'Password Pemulihan (opsional, min. 4 karakter)'
    : 'Reset Password Pemulihan (kosongkan jika tidak diubah)';

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

async function deleteAdminUser_(user) {
  if (!confirm('Hapus akun "' + user.nama_lengkap + '" (PIN ' + user.user_id_4digit + ')? Tindakan ini tidak dapat dibatalkan.')) {
    return;
  }
  try {
    await apiRequest('admin_delete_user', {
      target_user_id_4digit: user.user_id_4digit
    }, {
      busy: true,
      busyMessage: 'Menghapus akun...'
    });
    showToast('Akun PIN ' + user.user_id_4digit + ' berhasil dihapus.', 'info');
    await loadAdminUsers_();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
