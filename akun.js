function initAkunModule() {
  window.AppState.akunLoaded = true;
  const container = document.getElementById('tab-akun');
  if (!container) return;

  container.innerHTML =
    '<div class="row g-3">' +
      '<div class="col-12 col-lg-7">' +
        '<div class="panel-card p-4">' +
          '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
            '<div>' +
              '<h2 class="h6 fw-extrabold mb-0"><i class="bi bi-person-badge text-primary me-1"></i>Identitas Pelapor &amp; Profil</h2>' +
              '<div class="small text-muted">Digunakan otomatis pada blok TTD laporan .docx dan footer infografis PNG.</div>' +
            '</div>' +
            '<div class="text-end">' +
              '<div class="small text-muted mb-1">Kode Akses 4 Digit</div>' +
              '<div class="code-readonly-pill">' +
                '<span id="akun-code-display">----</span>' +
                '<button id="btn-copy-akun-code" type="button" class="btn btn-sm btn-link p-0 text-primary" title="Salin kode"><i class="bi bi-clipboard"></i></button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<form id="form-akun-profil">' +
            '<div class="mb-3">' +
              '<label for="akun-nama" class="form-label small fw-semibold">Nama Lengkap &amp; Gelar</label>' +
              '<input id="akun-nama" type="text" class="form-control rounded-3" required>' +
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
        '<div class="panel-card p-4">' +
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
    const payload = {
      nama_lengkap: document.getElementById('akun-nama').value.trim(),
      nip: document.getElementById('akun-nip').value.trim(),
      jabatan: document.getElementById('akun-jabatan').value.trim(),
      unit_kerja: document.getElementById('akun-unit').value.trim(),
      canva_template_url: document.getElementById('akun-canva').value.trim(),
      show_ttd_png: document.getElementById('akun-show-ttd').checked
    };
    try {
      const res = await apiRequest('update_profile', payload, {
        busy: true,
        busyMessage: 'Menyimpan profil...'
      });
      window.AppState.user = res.user;
      if (typeof saveUserToLocal === 'function') saveUserToLocal(res.user);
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
}

function renderAkunFormValues() {
  const u = window.AppState.user;
  if (!u) return;
  document.getElementById('akun-code-display').textContent = u.user_id_4digit || '----';
  document.getElementById('akun-nama').value = u.nama_lengkap || '';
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
}
