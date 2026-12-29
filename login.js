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
              '<label for="input-login-code" class="form-label fw-semibold small text-secondary text-center d-block mb-2">Masukkan Kode Unik 4 Digit</label>' +
              '<input id="input-login-code" type="text" inputmode="numeric" maxlength="4" class="form-control code-input mb-2" placeholder="••••" autocomplete="off" required>' +
              '<div id="login-loading" class="d-none text-center small text-primary fw-semibold mb-2">' +
                '<span class="spinner-border spinner-border-sm me-1" role="status"></span>Memverifikasi kode akses...' +
              '</div>' +
              '<div id="login-error" class="alert alert-danger py-2 small d-none"></div>' +
              '<button id="btn-login-submit" type="submit" class="btn btn-primary w-100 rounded-pill py-2 fw-bold">' +
                '<i class="bi bi-box-arrow-in-right me-1"></i> Masuk Dashboard' +
              '</button>' +
            '</form>' +
            '<div class="text-center text-muted small mt-3">Otomatis masuk begitu 4 digit kode diisi.</div>' +
          '</div>' +

          '<div class="tab-pane fade" id="pane-register">' +
            '<form id="form-register">' +
              '<div class="mb-3">' +
                '<label for="reg-nama" class="form-label fw-semibold small">Nama Lengkap & Gelar</label>' +
                '<input id="reg-nama" type="text" class="form-control rounded-3" placeholder="Contoh: Refin Dragus Pratama, S.T." required>' +
              '</div>' +
              '<div class="mb-3">' +
                '<label for="reg-nip" class="form-label fw-semibold small">NIP (18 Digit)</label>' +
                '<input id="reg-nip" type="text" inputmode="numeric" maxlength="18" class="form-control rounded-3" placeholder="18 digit angka tanpa spasi" required>' +
              '</div>' +
              '<div id="register-error" class="alert alert-danger py-2 small d-none"></div>' +
              '<button type="submit" class="btn btn-success w-100 rounded-pill py-2 fw-bold">' +
                '<i class="bi bi-person-plus me-1"></i> Buat Akun & Dapatkan Kode' +
              '</button>' +
            '</form>' +
            '<div id="register-success" class="d-none mt-3">' +
              '<div class="generated-code-box">' +
                '<div class="small fw-semibold text-primary mb-1">Akun berhasil dibuat! Simpan kode Anda:</div>' +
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
  const loginSubmitBtn = document.getElementById('btn-login-submit');
  const regNip = document.getElementById('reg-nip');

  let isLoggingIn = false;

  async function triggerLogin(code) {
    if (isLoggingIn) return;
    if (!/^\d{4}$/.test(code)) {
      loginErrBox.textContent = 'Kode akses harus tepat 4 digit angka.';
      loginErrBox.classList.remove('d-none');
      return;
    }
    isLoggingIn = true;
    loginErrBox.classList.add('d-none');
    loginLoading.classList.remove('d-none');
    loginSubmitBtn.disabled = true;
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
      loginSubmitBtn.disabled = false;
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

  regNip.addEventListener('input', function () {
    regNip.value = regNip.value.replace(/\D/g, '').slice(0, 18);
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
    try {
      const res = await apiRequest('register', { nama_lengkap: nama, nip: nip }, {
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
          showToast('Kode ' + newUser.user_id_4digit + ' disalin.', 'success');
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
