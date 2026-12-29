let forgotModalBound_ = false;

function openForgotAccountModal() {
  const modalEl = document.getElementById('modal-forgot-account');
  if (!modalEl) return;
  bindForgotAccountModalOnce_();
  resetForgotAccountModal_();
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
  setTimeout(function () {
    const nipEl = document.getElementById('forgot-nip');
    if (nipEl) nipEl.focus();
  }, 200);
}

function resetForgotAccountModal_() {
  const form = document.getElementById('form-forgot-account');
  const result = document.getElementById('forgot-result');
  const errBox = document.getElementById('forgot-error');
  const nipEl = document.getElementById('forgot-nip');
  const pwEl = document.getElementById('forgot-password');
  const toggleBtn = document.getElementById('btn-toggle-forgot-pw');
  if (form) form.classList.remove('d-none');
  if (result) result.classList.add('d-none');
  if (errBox) errBox.classList.add('d-none');
  if (nipEl) nipEl.value = '';
  if (pwEl) {
    pwEl.value = '';
    pwEl.type = 'password';
  }
  if (toggleBtn) toggleBtn.innerHTML = '<i class="bi bi-eye"></i>';
}

function bindForgotAccountModalOnce_() {
  if (forgotModalBound_) return;
  forgotModalBound_ = true;

  const modalEl = document.getElementById('modal-forgot-account');
  const form = document.getElementById('form-forgot-account');
  const result = document.getElementById('forgot-result');
  const errBox = document.getElementById('forgot-error');
  const nipEl = document.getElementById('forgot-nip');
  const pwEl = document.getElementById('forgot-password');
  const toggleBtn = document.getElementById('btn-toggle-forgot-pw');
  const submitBtn = document.getElementById('btn-forgot-submit');
  const doneBtn = document.getElementById('btn-forgot-done');

  nipEl.addEventListener('input', function () {
    nipEl.value = nipEl.value.replace(/\D/g, '').slice(0, 18);
  });

  toggleBtn.addEventListener('click', function () {
    const isHidden = pwEl.type === 'password';
    pwEl.type = isHidden ? 'text' : 'password';
    toggleBtn.innerHTML = isHidden ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const nip = nipEl.value.replace(/\D/g, '').trim();
    const password = pwEl.value.trim();
    if (!nip || !password) {
      errBox.textContent = 'NIP dan Password Pemulihan wajib diisi.';
      errBox.classList.remove('d-none');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Mencari akun...';
    try {
      const res = await apiRequest('lookup_account_by_nip_password', {
        nip: nip,
        password: password
      }, { skipAuth: true });
      const acc = res.account || {};
      const jabParts = [acc.jabatan, acc.unit_kerja].filter(Boolean);
      document.getElementById('forgot-res-nama').textContent = acc.nama_lengkap || '-';
      document.getElementById('forgot-res-jabatan').textContent = jabParts.length > 0 ? jabParts.join(' · ') : '-';
      document.getElementById('forgot-res-pin').textContent = acc.user_id_4digit || '----';
      form.classList.add('d-none');
      result.classList.remove('d-none');
    } catch (err) {
      errBox.textContent = err.message || 'NIP atau Password Pemulihan tidak sesuai.';
      errBox.classList.remove('d-none');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-search me-1"></i>Cari Akun';
    }
  });

  doneBtn.addEventListener('click', function () {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.hide();
    resetForgotAccountModal_();
    setTimeout(function () {
      const loginInput = document.getElementById('input-login-code');
      if (loginInput) loginInput.focus();
    }, 220);
  });

  modalEl.addEventListener('hidden.bs.modal', function () {
    const loginInput = document.getElementById('input-login-code');
    if (loginInput && !document.getElementById('view-login').classList.contains('d-none')) {
      loginInput.focus();
    }
  });
}

function renderLoginView() {
  const container = document.getElementById('view-login');
  if (!container) return;

  container.innerHTML =
    '<div class="login-card">' +
      '<div class="login-header">' +
        '<div class="login-logo"><i class="bi bi-cloud-lightning-rain-fill"></i></div>' +
        '<h1 class="h4 fw-extrabold mb-1">SI-CUACA OKUT</h1>' +
        '<p class="small text-white-50 mb-0">Sistem Informasi Peringatan Dini Cuaca<br>BPBD Kabupaten Ogan Komering Ulu Timur</p>' +
      '</div>' +
      '<div class="p-4">' +
        '<ul class="nav nav-pills nav-fill bg-light p-1 rounded-pill mb-4" role="tablist">' +
          '<li class="nav-item" role="presentation">' +
            '<button class="nav-link active rounded-pill small fw-bold" id="pill-login-tab" data-bs-toggle="pill" data-bs-target="#pane-login" type="button">Masuk</button>' +
          '</li>' +
          '<li class="nav-item" role="presentation">' +
            '<button class="nav-link rounded-pill small fw-bold" id="pill-register-tab" data-bs-toggle="pill" data-bs-target="#pane-register" type="button">Daftar Baru</button>' +
          '</li>' +
        '</ul>' +

        '<div class="tab-content">' +
          '<div class="tab-pane fade show active" id="pane-login">' +
            '<form id="form-login">' +
              '<label for="input-login-code" class="form-label fw-semibold small text-secondary text-center d-block mb-2">Masukkan PIN 4 Digit</label>' +
              '<input id="input-login-code" type="text" inputmode="numeric" maxlength="4" class="form-control code-input mb-2" placeholder="••••" autocomplete="off" required>' +
              '<div id="login-loading" class="d-none text-center small text-primary fw-semibold mb-2">' +
                '<span class="spinner-border spinner-border-sm me-1" role="status"></span>Memverifikasi PIN akses...' +
              '</div>' +
              '<div id="login-error" class="alert alert-danger py-2 small d-none"></div>' +
              '<button id="btn-open-forgot" type="button" class="btn btn-forgot-outline w-100 rounded-pill py-2 mt-1">' +
                '<i class="bi bi-question-circle me-1"></i>Lupa Akun' +
              '</button>' +
            '</form>' +
            '<div class="text-center text-muted small mt-3">Otomatis masuk begitu 4 digit PIN diisi.</div>' +
          '</div>' +

          '<div class="tab-pane fade" id="pane-register">' +
            '<form id="form-register">' +
              '<div class="mb-2">' +
                '<label for="reg-nama" class="form-label fw-semibold small mb-1">Nama Lengkap &amp; Gelar</label>' +
                '<input id="reg-nama" type="text" class="form-control form-control-sm rounded-3" placeholder="Contoh: Refin Dragus Pratama, S.T." required>' +
              '</div>' +
              '<div class="mb-2">' +
                '<label for="reg-nip" class="form-label fw-semibold small mb-1">NIP (18 Digit)</label>' +
                '<input id="reg-nip" type="text" inputmode="numeric" maxlength="18" class="form-control form-control-sm rounded-3" placeholder="18 digit angka tanpa spasi" required>' +
              '</div>' +
              '<div class="mb-2">' +
                '<label for="reg-jabatan" class="form-label fw-semibold small mb-1">Jabatan</label>' +
                '<input id="reg-jabatan" type="text" class="form-control form-control-sm rounded-3" placeholder="Contoh: Analis Kebencanaan Ahli Pertama">' +
              '</div>' +
              '<div class="mb-2">' +
                '<label for="reg-unit" class="form-label fw-semibold small mb-1">Unit Kerja / Instansi</label>' +
                '<input id="reg-unit" type="text" class="form-control form-control-sm rounded-3" placeholder="Contoh: BPBD Kabupaten OKU Timur">' +
              '</div>' +
              '<div class="mb-3">' +
                '<label for="reg-password" class="form-label fw-semibold small mb-1">Password Pemulihan (min. 4 karakter)</label>' +
                '<div class="input-group input-group-sm">' +
                  '<input id="reg-password" type="password" minlength="4" class="form-control rounded-start-3" placeholder="Digunakan saat lupa PIN" autocomplete="new-password" required>' +
                  '<button id="btn-toggle-reg-pw" type="button" class="btn btn-outline-secondary rounded-end-3" aria-label="Tampilkan password">' +
                    '<i class="bi bi-eye"></i>' +
                  '</button>' +
                '</div>' +
              '</div>' +
              '<div id="register-error" class="alert alert-danger py-2 small d-none"></div>' +
              '<button type="submit" class="btn btn-success w-100 rounded-pill py-2 fw-bold">' +
                '<i class="bi bi-person-plus me-1"></i> Buat Akun &amp; Dapatkan PIN' +
              '</button>' +
            '</form>' +
            '<div id="register-success" class="d-none mt-3">' +
              '<div class="generated-code-box">' +
                '<div class="small fw-semibold text-primary mb-1">Akun berhasil dibuat! Simpan PIN Anda:</div>' +
                '<div id="generated-code-value" class="generated-code-value">----</div>' +
                '<div class="d-flex justify-content-center gap-2 mt-3">' +
                  '<button id="btn-copy-new-code" type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3"><i class="bi bi-clipboard me-1"></i>Salin</button>' +
                  '<button id="btn-enter-new-account" type="button" class="btn btn-sm btn-primary rounded-pill px-3 fw-bold">Masuk Sekarang</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  const loginInput = document.getElementById('input-login-code');
  const loginLoading = document.getElementById('login-loading');
  const loginErrBox = document.getElementById('login-error');
  const forgotBtn = document.getElementById('btn-open-forgot');
  const regNip = document.getElementById('reg-nip');
  const regPw = document.getElementById('reg-password');
  const toggleRegPw = document.getElementById('btn-toggle-reg-pw');

  let isLoggingIn = false;

  async function triggerLogin(code) {
    if (isLoggingIn) return;
    if (!/^\d{4}$/.test(code)) {
      loginErrBox.textContent = 'PIN akses harus tepat 4 digit angka.';
      loginErrBox.classList.remove('d-none');
      return;
    }
    isLoggingIn = true;
    loginErrBox.classList.add('d-none');
    loginLoading.classList.remove('d-none');
    forgotBtn.disabled = true;
    loginInput.disabled = true;
    try {
      const res = await apiRequest('login', { user_id_4digit: code }, { skipAuth: true });
      showToast('Selamat datang, ' + res.user.nama_lengkap, 'success');
      enterApp(res.user);
    } catch (err) {
      loginErrBox.textContent = err.message;
      loginErrBox.classList.remove('d-none');
      loginInput.value = '';
      loginInput.disabled = false;
      loginInput.focus();
    } finally {
      isLoggingIn = false;
      loginLoading.classList.add('d-none');
      forgotBtn.disabled = false;
      loginInput.disabled = false;
    }
  }

  loginInput.addEventListener('input', function () {
    const cleaned = loginInput.value.replace(/\D/g, '').slice(0, 4);
    loginInput.value = cleaned;
    loginErrBox.classList.add('d-none');
    if (cleaned.length === 4) {
      triggerLogin(cleaned);
    }
  });

  forgotBtn.addEventListener('click', openForgotAccountModal);

  regNip.addEventListener('input', function () {
    regNip.value = regNip.value.replace(/\D/g, '').slice(0, 18);
  });

  toggleRegPw.addEventListener('click', function () {
    const isHidden = regPw.type === 'password';
    regPw.type = isHidden ? 'text' : 'password';
    toggleRegPw.innerHTML = isHidden ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
  });

  document.getElementById('form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    triggerLogin(loginInput.value.trim());
  });

  document.getElementById('form-register').addEventListener('submit', async function (e) {
    e.preventDefault();
    const errBox = document.getElementById('register-error');
    const okBox = document.getElementById('register-success');
    errBox.classList.add('d-none');
    okBox.classList.add('d-none');

    const nama = document.getElementById('reg-nama').value.trim();
    const nip = regNip.value.trim();
    const jabatan = document.getElementById('reg-jabatan').value.trim();
    const unitKerja = document.getElementById('reg-unit').value.trim();
    const passwordPemulihan = regPw.value.trim();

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
    if (passwordPemulihan.length < 4) {
      errBox.textContent = 'Password pemulihan minimal 4 karakter.';
      errBox.classList.remove('d-none');
      return;
    }
    try {
      const res = await apiRequest('register_account', {
        nama_lengkap: nama,
        nip: nip,
        jabatan: jabatan,
        unit_kerja: unitKerja,
        password_pemulihan: passwordPemulihan
      }, {
        skipAuth: true,
        busy: true,
        busyMessage: 'Membuat akun baru...'
      });
      const newUser = res.user;
      document.getElementById('generated-code-value').textContent = newUser.user_id_4digit;
      document.getElementById('form-register').classList.add('d-none');
      okBox.classList.remove('d-none');
      document.getElementById('btn-copy-new-code').onclick = function () {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(newUser.user_id_4digit);
          showToast('PIN ' + newUser.user_id_4digit + ' disalin.', 'success');
        }
      };
      document.getElementById('btn-enter-new-account').onclick = function () {
        enterApp(newUser);
      };
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('d-none');
    }
  });
}
