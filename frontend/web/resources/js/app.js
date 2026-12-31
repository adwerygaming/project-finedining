import './bootstrap';

function initToast() {
    const box = document.getElementById('pwl-toast-box');
    const msg = document.getElementById('pwl-toast-message');
    const closeBtn = document.getElementById('pwl-toast-close');
    if (!box || !msg || !closeBtn) return () => {};

    const hide = () => {
        msg.textContent = '';
        box.className = 'sr-only';
    };

    closeBtn.addEventListener('click', hide);

    return (text) => {
        msg.textContent = text;
        box.className =
            'alert pointer-events-auto flex max-w-sm items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-3 shadow-lg';
    };
}

function initHeaderNavigation() {
    const shell = document.querySelector('[data-pwl-shell]');
    const header = document.getElementById('pwl-header');
    const toggle = document.getElementById('pwl-menu-toggle');
    const nav = document.getElementById('customer-navigation');
    if (!shell || !header || !toggle || !nav) return;

    const isHome = shell.dataset.isHome === '1';
    const brand = header.querySelector('.pwl-brand');
    const mobilePortal = header.querySelector('[data-portal-mobile-link]');
    const navLinks = header.querySelectorAll('[data-nav-link]');

    let menuOpen = false;
    let scrolledPastHero = false;

    const applyHeaderStyle = () => {
        const transparent = isHome && !scrolledPastHero && !menuOpen;

        header.className = `transition-colors duration-300 ${
            transparent
                ? 'border-b border-transparent bg-transparent text-white'
                : 'border-b border-base-300 bg-base-100 text-base-content shadow-xs'
        }`;

        if (brand) {
            brand.className = `pwl-brand inline-flex min-h-11 items-center gap-2.5 font-extrabold ${
                transparent ? 'text-white' : 'text-primary'
            }`;
        }

        toggle.className = `btn min-h-11 rounded-md px-4 py-2 text-sm font-bold lg:hidden ${
            transparent
                ? 'border border-white/60 bg-transparent text-white hover:bg-white/15'
                : 'btn-outline btn-primary bg-base-100'
        }`;

        if (mobilePortal) {
            mobilePortal.className = `inline-flex min-h-11 items-center rounded-md px-3 font-bold lg:hidden ${
                transparent ? 'text-white' : 'text-primary'
            }`;
        }

        navLinks.forEach((link) => {
            const active = link.dataset.active === '1';
            link.className = `inline-flex min-h-11 items-center rounded-md px-3 font-bold ${
                transparent
                    ? active
                        ? 'bg-white/20 text-white'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                    : active
                      ? 'bg-accent text-primary'
                      : 'text-muted hover:bg-base-200'
            }`;
        });
    };

    toggle.addEventListener('click', () => {
        menuOpen = !menuOpen;
        toggle.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
        toggle.textContent = menuOpen ? 'Tutup' : 'Menu';
        nav.classList.toggle('hidden', !menuOpen);
        nav.classList.toggle('flex', menuOpen);
        applyHeaderStyle();
    });

    if (isHome) {
        const updateScroll = () => {
            const hero = document.getElementById('home-hero');
            const halfHero = hero ? hero.offsetTop + hero.offsetHeight * 0.5 : window.innerHeight * 0.5;
            const next = window.scrollY >= halfHero;
            if (next !== scrolledPastHero) {
                scrolledPastHero = next;
                applyHeaderStyle();
            }
        };
        updateScroll();
        window.addEventListener('scroll', updateScroll, { passive: true });
        window.addEventListener('resize', updateScroll);
    }
}

function initTemaFilter() {
    const page = document.querySelector('[data-tema-page]');
    if (!page) return;

    const categoryButtons = page.querySelectorAll('[data-tema-category]');
    const searchInput = document.getElementById('tema-search');
    const cards = page.querySelectorAll('[data-dish-card]');
    const emptyState = document.getElementById('tema-empty');
    const grid = document.getElementById('tema-grid');

    let selectedCategory = '';

    const applyFilter = () => {
        const query = (searchInput?.value ?? '').trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach((card) => {
            const matchesCategory = !selectedCategory || card.dataset.categoryId === selectedCategory;
            const matchesQuery = !query || (card.dataset.searchText ?? '').includes(query);
            const show = matchesCategory && matchesQuery;
            card.classList.toggle('hidden', !show);
            if (show) visibleCount += 1;
        });

        if (grid) grid.classList.toggle('hidden', visibleCount === 0);
        if (emptyState) {
            emptyState.classList.toggle('hidden', visibleCount > 0);
            emptyState.classList.toggle('grid', visibleCount === 0);
        }
    };

    categoryButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedCategory = btn.dataset.temaCategory ?? '';
            categoryButtons.forEach((other) => {
                const isSelected = other === btn;
                other.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                other.className = `btn min-h-11 rounded-md border px-4 font-bold ${
                    isSelected
                        ? 'btn-primary border-primary bg-primary text-primary-content'
                        : 'btn-outline btn-primary border-control bg-base-100 text-primary hover:bg-accent'
                }`;
            });
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }
}

function initReservationWizard(showToast) {
    const wizard = document.querySelector('[data-reserve-wizard]');
    if (!wizard) return;

    const WIZARD_STEP = {
        CUSTOMER: 0,
        SCHEDULE: 1,
        TABLE: 2,
        THEME: 3,
        PAYMENT_METHOD: 4,
        CONFIRMATION: 5,
        DEPOSIT: 6,
        RECEIPT: 7,
    };

    const panels = wizard.querySelectorAll('[data-wizard-panel]');
    const stepPills = wizard.querySelectorAll('[data-wizard-step-pill]');
    const errorBox = document.getElementById('wizard-error');

    const nameInput = document.getElementById('wizard-name');
    const emailInput = document.getElementById('wizard-email');
    const phoneInput = document.getElementById('wizard-phone');
    const dateInput = document.getElementById('wizard-date');
    const timeInput = document.getElementById('wizard-time');
    const guestsInput = document.getElementById('wizard-guests');
    const guestsDisplay = document.getElementById('wizard-guests-display');
    const guestsDecrementBtn = wizard.querySelector('[data-guests-decrement]');
    const guestsIncrementBtn = wizard.querySelector('[data-guests-increment]');
    const areaInput = document.getElementById('wizard-area');
    const notesInput = document.getElementById('wizard-notes');
    const tablesList = document.getElementById('wizard-tables-list');
    const tablesEmpty = document.getElementById('wizard-tables-empty');
    const paymentSummaryList = document.getElementById('wizard-payment-summary');
    const ticketList = document.getElementById('wizard-ticket');
    const qrImage = document.getElementById('wizard-qr-image');
    const qrFallback = document.getElementById('wizard-qr-fallback');
    const qrCodeEl = document.getElementById('wizard-qr-code');
    const qrAmountEl = document.getElementById('wizard-qr-amount');
    const qrMethodEl = document.getElementById('wizard-qr-method');

    const checkAvailabilityUrl = wizard.dataset.checkAvailabilityUrl ?? '';
    const tablesUrl = wizard.dataset.tablesUrl ?? '';
    const createReservationUrl = wizard.dataset.createReservationUrl ?? '';
    const bookingDetailUrlTemplate = wizard.dataset.bookingDetailUrlTemplate ?? '';
    const opensAt = wizard.dataset.opensAt || '11:00';
    const closesAt = wizard.dataset.closesAt || '22:00';
    const detailLinkEl = document.getElementById('wizard-detail-link');
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    let areaLabels = {};
    try {
        areaLabels = JSON.parse(wizard.dataset.areaLabels ?? '{}');
    } catch {
        areaLabels = {};
    }
    let availabilityBlocked = false;
    let isCheckingAvailability = false;
    let isCreatingReservation = false;
    let createdReservation = null;

    const formatRupiah = (amount) =>
        `Rp${new Intl.NumberFormat('id-ID').format(Number(amount) || 0)}`;

    const setError = (message) => {
        if (!errorBox) return;
        const text = String(message ?? '').trim();
        errorBox.textContent = text;
        errorBox.hidden = !text;
        errorBox.classList.toggle('hidden', !text);
    };

    const setFieldError = (fieldEl, errorKey, message) => {
        const errorEl = wizard.querySelector(`[data-field-error="${errorKey}"]`);
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.toggle('hidden', !message);
        }
        if (fieldEl) {
            const hasError = Boolean(message);
            fieldEl.classList.toggle('border-error', hasError);
            fieldEl.classList.toggle('input-error', hasError);
            fieldEl.classList.toggle('border-control', !hasError);
            fieldEl.setAttribute('aria-invalid', hasError ? 'true' : 'false');
        }
        return !message;
    };

    const validateCustomerStep = () => {
        const name = nameInput?.value.trim() ?? '';
        const email = emailInput?.value.trim() ?? '';
        const phoneRaw = phoneInput?.value.trim() ?? '';
        const phoneNormalized = phoneRaw.replace(/[\s-]/g, '');

        let valid = true;
        if (!name) {
            valid = setFieldError(nameInput, 'wizard-name', 'Nama lengkap wajib diisi.') && valid;
        } else if (name.length < 2) {
            valid = setFieldError(nameInput, 'wizard-name', 'Nama lengkap minimal 2 karakter.') && valid;
        } else {
            setFieldError(nameInput, 'wizard-name', '');
        }

        if (!email) {
            valid = setFieldError(emailInput, 'wizard-email', 'Alamat surel wajib diisi.') && valid;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            valid = setFieldError(emailInput, 'wizard-email', 'Format alamat surel tidak valid (contoh: nama@domain.com).') && valid;
        } else {
            setFieldError(emailInput, 'wizard-email', '');
        }

        if (!phoneRaw) {
            valid = setFieldError(phoneInput, 'wizard-phone', 'Nomor telepon wajib diisi.') && valid;
        } else if (!/^(\+62|62|0)[0-9]{8,13}$/.test(phoneNormalized)) {
            valid = setFieldError(phoneInput, 'wizard-phone', 'Format nomor telepon tidak valid (gunakan 08... atau +62..., 9–15 digit).') && valid;
        } else {
            setFieldError(phoneInput, 'wizard-phone', '');
        }

        if (!valid) {
            setError('Mohon periksa kembali data tamu yang ditandai.');
        }
        return valid;
    };

    const validateReservationStep = () => {
        const dateVal = dateInput?.value ?? '';
        const timeVal = timeInput?.value ?? '';
        const todayStr = new Date().toISOString().slice(0, 10);

        let valid = true;
        if (!dateVal) {
            valid = setFieldError(dateInput, 'wizard-date', 'Tanggal reservasi wajib diisi.') && valid;
        } else if (dateVal < todayStr) {
            valid = setFieldError(dateInput, 'wizard-date', 'Tanggal reservasi tidak boleh di masa lalu.') && valid;
        } else {
            setFieldError(dateInput, 'wizard-date', '');
        }

        if (!timeVal) {
            valid = setFieldError(timeInput, 'wizard-time', 'Jam kedatangan wajib dipilih.') && valid;
        } else if (timeVal < opensAt || timeVal > closesAt) {
            valid = setFieldError(timeInput, 'wizard-time', `Jam kedatangan harus berada dalam Jam Layanan ${opensAt}–${closesAt} WIB.`) && valid;
        } else {
            setFieldError(timeInput, 'wizard-time', '');
        }

        if (!valid) {
            setError('Periksa kembali detail reservasi yang ditandai merah.');
        }
        return valid;
    };

    const validateTableStep = () => {
        const guestsVal = Number(guestsInput?.value ?? 0);
        let guestsValid = true;
        if (!guestsInput?.value || Number.isNaN(guestsVal) || !Number.isInteger(guestsVal)) {
            guestsValid = setFieldError(guestsInput, 'wizard-guests', 'Jumlah orang wajib diisi dengan angka bulat.');
        } else if (guestsVal < 1 || guestsVal > 12) {
            guestsValid = setFieldError(guestsInput, 'wizard-guests', 'Jumlah orang harus antara 1 hingga 12 tamu.');
        } else {
            setFieldError(guestsInput, 'wizard-guests', '');
        }

        if (!guestsValid) {
            setError('Periksa kembali jumlah orang yang ditandai merah.');
            return false;
        }

        const selectedRadio = wizard.querySelector('input[name="wizard_table"]:checked');
        const selectedOption = selectedRadio?.closest('[data-table-option]');
        const isVisible = selectedOption && !selectedOption.classList.contains('hidden');

        if (!selectedRadio || !isVisible) {
            setFieldError(null, 'wizard-table', 'Pilih satu meja yang tersedia untuk melanjutkan.');
            setError('Tidak ada meja yang dipilih atau tersedia untuk jumlah tamu tersebut.');
            return false;
        }

        setFieldError(null, 'wizard-table', '');
        return true;
    };

    const validateThemeStep = () => {
        const selectedTheme = wizard.querySelector('input[name="wizard_theme"]:checked');
        if (!selectedTheme) {
            setFieldError(null, 'wizard-theme', 'Pilih salah satu tema makanan.');
            setError('Pilih tema makanan terlebih dahulu.');
            return false;
        }

        setFieldError(null, 'wizard-theme', '');
        return true;
    };

    const validatePaymentStep = () => {
        const selectedMethod = wizard.querySelector('input[name="wizard_payment_method"]:checked');
        if (!selectedMethod) {
            setFieldError(null, 'wizard-payment', 'Pilih metode pembayaran DP terlebih dahulu.');
            setError('Pilih metode pembayaran DP untuk menyelesaikan reservasi.');
            return false;
        }

        setFieldError(null, 'wizard-payment', '');
        return true;
    };

    const filterTables = () => {
        const rawGuests = Number(guestsInput?.value ?? 2);
        const guests = Number.isFinite(rawGuests) && rawGuests > 0 ? rawGuests : 1;
        const area = areaInput?.value ?? 'Any';
        const options = wizard.querySelectorAll('[data-table-option]');
        let visibleCount = 0;
        let firstVisibleRadio = null;
        let hasCheckedVisible = false;

        options.forEach((opt) => {
            const cap = Number(opt.dataset.tableCapacity ?? 0);
            const tableArea = opt.dataset.tableArea ?? '';
            const matches = cap >= guests && (area === 'Any' || tableArea === area);
            opt.classList.toggle('hidden', !matches);
            const radio = opt.querySelector('input[type="radio"]');
            if (matches && radio) {
                visibleCount += 1;
                if (!firstVisibleRadio) firstVisibleRadio = radio;
                if (radio.checked) hasCheckedVisible = true;
            } else if (radio && radio.checked) {
                radio.checked = false;
            }
        });

        if (!hasCheckedVisible && firstVisibleRadio) {
            firstVisibleRadio.checked = true;
        }
        wizard.querySelectorAll('[data-table-group]').forEach((group) => {
            const hasVisibleOption = Boolean(group.querySelector('[data-table-option]:not(.hidden)'));
            group.classList.toggle('hidden', !hasVisibleOption);
        });
        if (tablesEmpty) {
            tablesEmpty.classList.toggle('hidden', visibleCount > 0);
        }
        if (visibleCount > 0) {
            setFieldError(null, 'wizard-table', '');
        }
    };

    const formatIndonesianDate = (dateStr) => {
        if (!dateStr) return '-';
        const parsed = new Date(`${dateStr}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return dateStr;
        const formatted = new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(parsed);
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    };

    const summaryIcons = {
        user: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        phone: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
        mail: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
        calendar: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
        users: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>',
        armchair: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>',
        utensils: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
        wallet: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
        creditCard: '<svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
    };

    const buildDetailsMarkup = (sections) =>
        sections
            .map(
                ({ title, columns = 2, cards }) => `
                <section class="grid gap-3">
                    <div class="flex flex-row items-center gap-3">
                        <h3 class="text-xs font-extrabold tracking-wider text-primary uppercase">${escapeHtml(title)}</h3>
                        <hr class="flex-1 border-base-300" />
                    </div>
                    <dl class="grid gap-3 ${columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}">
                        ${cards
                            .map(
                                ({ label, value, highlight = false, full = false, icon = '', isHtml = false }) => `
                                <div class="min-w-0 rounded-md ${highlight ? 'border border-primary/30 bg-accent' : 'bg-base-200'} p-3 ${full ? 'sm:col-span-full' : ''}">
                                    <dt class="flex items-center gap-1.5 text-xs font-bold ${highlight ? 'text-primary' : 'text-muted'}">
                                        ${icon}
                                        <span>${escapeHtml(label)}</span>
                                    </dt>
                                    <dd class="mt-1 font-semibold break-words ${highlight ? 'text-primary' : ''}">
                                        ${isHtml ? value : escapeHtml(value)}
                                    </dd>
                                </div>`
                            )
                            .join('')}
                    </dl>
                </section>`
            )
            .join('');

    const formatPaymentMethodLabel = (method) => {
        const labels = {
            qris: 'QRIS',
            transfer: 'Transfer Bank (VA)',
            card: 'Kartu Kredit / Debit',
            cash: 'Tunai',
            e_wallet: 'Dompet Digital',
        };
        return labels[String(method ?? '').toLowerCase()] ?? (method || '-');
    };

    const formatReservationStatus = (status) => {
        const labels = {
            pending: 'Menunggu Konfirmasi',
            confirmed: 'Dikonfirmasi',
            seated: 'Telah Hadir',
            'checked-in': 'Telah Hadir',
            completed: 'Selesai',
            cancelled: 'Dibatalkan',
            rejected: 'Ditolak',
            no_show: 'Tidak Hadir',
            'no-show': 'Tidak Hadir',
        };
        const key = String(status ?? '').toLowerCase();
        return labels[key] ?? (status || '-');
    };

    const collectEntries = (serverData = null) => {
        const guests = Number(serverData?.reservation?.jml_tamu ?? guestsInput?.value ?? 2);
        const selectedTable = wizard
            .querySelector('input[name="wizard_table"]:checked')
            ?.closest('[data-table-option]');
        const tableLabel = selectedTable?.dataset.tableLabel ?? '-';

        const selectedThemeEl = wizard
            .querySelector('input[name="wizard_theme"]:checked')
            ?.closest('[data-theme-option]');
        const themeName = selectedThemeEl?.dataset.themeName ?? '-';
        const pricePerGuest = Number(selectedThemeEl?.dataset.themePrice ?? 0);
        let themeItems = [];
        try {
            themeItems = JSON.parse(selectedThemeEl?.dataset.themeItems ?? '[]');
        } catch {
            themeItems = [];
        }

        const totalAmount = Number(serverData?.totalPaket ?? pricePerGuest * guests);
        const dpAmount = Number(serverData?.dpAmount ?? Math.round(totalAmount * 0.5));
        const rawPaymentMethod =
            serverData?.metodePembayaran ??
            wizard.querySelector('input[name="wizard_payment_method"]:checked')?.value ??
            '-';
        const paymentMethod = formatPaymentMethodLabel(rawPaymentMethod);
        const code = serverData?.kodeBooking ?? serverData?.reservation?.kode_booking ?? null;
        const reservationStatus = serverData?.reservation?.status ?? null;
        const formattedDate = formatIndonesianDate(dateInput?.value ?? '');
        const scheduleText = timeInput?.value ? `${formattedDate} pukul ${timeInput.value} WIB` : formattedDate;

        const itemsMarkup = themeItems.length
            ? `<ul class="space-y-1">${themeItems
                  .map(
                      (i) =>
                          `<li>- <span class="font-bold text-primary">${escapeHtml(i.category)}:</span> ${escapeHtml(i.name)}</li>`
                  )
                  .join('')}</ul>`
            : '-';

        const sections = [
            ...(code
                ? [
                      {
                          title: 'Bukti Reservasi',
                          columns: reservationStatus ? 3 : 2,
                          cards: [
                              { label: 'Kode Reservasi', value: code, highlight: true },
                              { label: 'Metode Pembayaran', value: paymentMethod, icon: summaryIcons.creditCard },
                              ...(reservationStatus
                                  ? [{ label: 'Status Reservasi', value: formatReservationStatus(reservationStatus) }]
                                  : []),
                          ],
                      },
                  ]
                : []),
            {
                title: 'Data Tamu',
                columns: 3,
                cards: [
                    { label: 'Nama Lengkap', value: nameInput?.value.trim() || '-', icon: summaryIcons.user },
                    { label: 'Nomor Telepon', value: phoneInput?.value.trim() || '-', icon: summaryIcons.phone },
                    { label: 'Alamat Surel', value: emailInput?.value.trim() || '-', icon: summaryIcons.mail },
                ],
            },
            {
                title: 'Detail Reservasi',
                columns: 3,
                cards: [
                    { label: 'Jadwal Reservasi', value: scheduleText, icon: summaryIcons.calendar },
                    { label: 'Jumlah Tamu', value: `${guests} orang`, icon: summaryIcons.users },
                    { label: 'Meja & Area', value: tableLabel, icon: summaryIcons.armchair },
                ],
            },
            {
                title: 'Tema & Rangkaian Hidangan',
                columns: 2,
                cards: [
                    {
                        label: 'Tema Sajian',
                        value: `${themeName} (${formatRupiah(pricePerGuest)} / tamu)`,
                        full: true,
                        icon: summaryIcons.utensils,
                    },
                    {
                        label: 'Rangkaian Hidangan',
                        value: itemsMarkup,
                        full: true,
                        isHtml: themeItems.length > 0,
                    },
                ],
            },
            {
                title: 'Rincian Pembayaran',
                columns: code ? 2 : 3,
                cards: [
                    ...(!code
                        ? [{ label: 'Metode Pembayaran', value: paymentMethod, icon: summaryIcons.creditCard }]
                        : []),
                    { label: 'Total Paket', value: formatRupiah(totalAmount), icon: summaryIcons.wallet },
                    { label: 'Uang Muka (50%)', value: formatRupiah(dpAmount), highlight: true, icon: summaryIcons.creditCard },
                    ...(notesInput?.value.trim()
                        ? [{ label: 'Catatan Khusus', value: notesInput.value.trim(), full: true }]
                        : []),
                ],
            },
        ];

        return sections;
    };

    const goToStep = (stepIndex) => {
        setError('');
        if (stepIndex === WIZARD_STEP.TABLE) {
            filterTables();
            refetchTables();
        }
        if (stepIndex === WIZARD_STEP.CONFIRMATION && paymentSummaryList) {
            paymentSummaryList.innerHTML = buildDetailsMarkup(collectEntries());
        }

        panels.forEach((panel) => {
            panel.classList.toggle('hidden', Number(panel.dataset.wizardPanel) !== stepIndex);
        });

        stepPills.forEach((pill) => {
            const idx = Number(pill.dataset.wizardStepPill);
            const isCurrent = idx === stepIndex;
            const isDone = idx < stepIndex;
            pill.className = `step rounded-md border p-2.5 text-left text-xs font-bold ${
                isCurrent
                    ? 'border-primary bg-primary text-primary-content'
                    : isDone
                      ? 'border-primary/40 bg-accent text-primary'
                      : 'border-base-300 bg-base-100 text-muted'
            }`;
            if (isCurrent) {
                pill.setAttribute('aria-current', 'step');
            } else {
                pill.removeAttribute('aria-current');
            }
        });
    };

    // Clear per-field errors as user edits
    [
        [nameInput, 'wizard-name'],
        [emailInput, 'wizard-email'],
        [phoneInput, 'wizard-phone'],
        [dateInput, 'wizard-date'],
        [timeInput, 'wizard-time'],
        [guestsInput, 'wizard-guests'],
    ].forEach(([el, key]) => {
        if (!el) return;
        const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(eventName, () => {
            setFieldError(el, key, '');
            setError('');
        });
    });

    const syncGuestsButtons = (count) => {
        if (guestsDecrementBtn) guestsDecrementBtn.disabled = count <= 1;
        if (guestsIncrementBtn) guestsIncrementBtn.disabled = count >= 12;
    };

    const setGuestsCount = (nextCount) => {
        const clamped = Math.min(12, Math.max(1, Number(nextCount) || 1));
        if (guestsInput) guestsInput.value = String(clamped);
        if (guestsDisplay) guestsDisplay.textContent = String(clamped);
        syncGuestsButtons(clamped);
        availabilityBlocked = false;
        setFieldError(null, 'wizard-guests', '');
        setFieldError(null, 'wizard-table', '');
        setError('');
        filterTables();
    };

    syncGuestsButtons(Number(guestsInput?.value ?? 2));

    if (guestsDecrementBtn) {
        guestsDecrementBtn.addEventListener('click', () => {
            setGuestsCount(Number(guestsInput?.value ?? 2) - 1);
        });
    }

    if (guestsIncrementBtn) {
        guestsIncrementBtn.addEventListener('click', () => {
            setGuestsCount(Number(guestsInput?.value ?? 2) + 1);
        });
    }

    if (areaInput) {
        areaInput.addEventListener('change', () => {
            availabilityBlocked = false;
            setFieldError(null, 'wizard-table', '');
            setError('');
            filterTables();
        });
    }

    if (tablesList) {
        tablesList.addEventListener('change', (event) => {
            if (event.target?.matches('input[name="wizard_table"]')) {
                availabilityBlocked = false;
                setFieldError(null, 'wizard-table', '');
                setError('');
            }
        });
    }

    [dateInput, timeInput, guestsInput].forEach((el) => {
        if (!el) return;
        const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(eventName, () => {
            availabilityBlocked = false;
        });
    });

    const escapeHtml = (str) =>
        String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    const normalizeZoneKey = (rawZone) => {
        const lower = String(rawZone ?? '').toLowerCase();
        if (lower === 'indoor') return 'Indoor';
        if (lower === 'outdoor') return 'Outdoor';
        if (lower === 'vip') return 'VIP';
        return String(rawZone ?? '');
    };

    const usersIconSvg = `
        <svg class="h-4 w-4 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <path d="M16 3.128a4 4 0 0 1 0 7.744"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <circle cx="9" cy="7" r="4"/>
        </svg>`;

    const renderTables = (tables) => {
        if (!tablesList) return;

        const grouped = {};
        tables.forEach((table) => {
            const areaKey = normalizeZoneKey(table.zona);
            if (!grouped[areaKey]) grouped[areaKey] = [];
            grouped[areaKey].push(table);
        });

        const orderedZoneKeys = Array.from(
            new Set([...Object.keys(areaLabels), ...Object.keys(grouped)])
        );

        let isFirstTable = true;

        tablesList.innerHTML = orderedZoneKeys
            .filter((areaKey) => Array.isArray(grouped[areaKey]) && grouped[areaKey].length > 0)
            .map((areaKey) => {
                const areaLabel = escapeHtml(areaLabels[areaKey] ?? areaKey);
                const safeAreaKey = escapeHtml(areaKey);

                const optionsMarkup = grouped[areaKey]
                    .map((table) => {
                        const tableId = escapeHtml(table.id_meja);
                        const tableNumber = escapeHtml(table.no_meja ?? table.id_meja);
                        const tableCapacity = escapeHtml(table.kapasitas);
                        const tableLabel = `${tableNumber} (${areaLabel} · ${tableCapacity} kursi)`;
                        const checkedAttr = isFirstTable ? 'checked' : '';
                        isFirstTable = false;

                        return `
                            <label
                                data-table-option
                                data-table-id="${tableId}"
                                data-table-area="${safeAreaKey}"
                                data-table-area-label="${areaLabel}"
                                data-table-capacity="${tableCapacity}"
                                data-table-label="${tableLabel}"
                                class="flex cursor-pointer items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-4 hover:border-primary"
                            >
                                <input
                                    type="radio"
                                    name="wizard_table"
                                    value="${tableId}"
                                    class="radio radio-primary"
                                    ${checkedAttr}
                                />
                                <div>
                                    <p class="font-extrabold">${tableNumber}</p>
                                    <p class="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                                        ${usersIconSvg}
                                        <span>${tableCapacity} tamu</span>
                                    </p>
                                </div>
                            </label>`;
                    })
                    .join('');

                return `
                    <div data-table-group="${safeAreaKey}" class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h3 class="text-sm font-extrabold tracking-wide text-primary uppercase">
                                ${areaLabel}
                            </h3>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <div class="grid gap-3 sm:grid-cols-2">
                            ${optionsMarkup}
                        </div>
                    </div>`;
            })
            .join('');

        filterTables();
    };

    const refetchTables = async () => {
        if (!tablesUrl) return;
        try {
            const res = await fetch(tablesUrl, {
                headers: { Accept: 'application/json' },
            });
            if (!res.ok) return;
            const json = await res.json();
            if (Array.isArray(json?.data)) {
                renderTables(json.data);
            }
        } catch {
            // Keep existing table list if refetch fails
        }
    };

    const checkTableAvailability = async (btn) => {
        if (availabilityBlocked) {
            const msg = 'Meja yang dipilih tidak tersedia. Silakan ubah pilihan meja, area, tanggal, atau jam terlebih dahulu.';
            setFieldError(null, 'wizard-table', msg);
            setError(msg);
            return false;
        }

        if (!checkAvailabilityUrl) return true;
        if (isCheckingAvailability) return false;

        const selectedRadio = wizard.querySelector('input[name="wizard_table"]:checked');
        const tableId = Number(selectedRadio?.value ?? 0);
        const date = dateInput?.value ?? '';
        const time = timeInput?.value ?? '';

        const originalText = btn.textContent;
        isCheckingAvailability = true;
        btn.disabled = true;
        btn.textContent = 'Memeriksa ketersediaan...';

        try {
            const res = await fetch(checkAvailabilityUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({
                    date,
                    time,
                    table_id: tableId,
                }),
            });

            const json = await res.json().catch(() => ({}));

            if (res.ok && json?.available === true) {
                availabilityBlocked = false;
                setFieldError(null, 'wizard-table', '');
                setError('');
                return true;
            }

            availabilityBlocked = true;
            const msg =
                json?.message ||
                'Meja yang dipilih tidak tersedia pada tanggal dan jam tersebut. Silakan pilih meja lain.';
            setFieldError(null, 'wizard-table', msg);
            setError(msg);
            await refetchTables();
            return false;
        } catch {
            availabilityBlocked = true;
            const msg = 'Gagal memeriksa ketersediaan meja. Silakan coba lagi atau pilih meja lain.';
            setFieldError(null, 'wizard-table', msg);
            setError(msg);
            await refetchTables();
            return false;
        } finally {
            isCheckingAvailability = false;
            btn.disabled = false;
            btn.textContent = originalText;
        }
    };

    wizard.querySelectorAll('[data-wizard-next]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const target = Number(btn.dataset.wizardNext);
            if (target === WIZARD_STEP.SCHEDULE && !validateCustomerStep()) return;
            if (target === WIZARD_STEP.TABLE && !validateReservationStep()) return;
            if (target === WIZARD_STEP.THEME) {
                if (!validateTableStep()) return;
                const available = await checkTableAvailability(btn);
                if (!available) return;
            }
            if (target === WIZARD_STEP.PAYMENT_METHOD && !validateThemeStep()) return;
            if (target === WIZARD_STEP.CONFIRMATION && !validatePaymentStep()) return;
            goToStep(target);
        });
    });

    wizard.querySelectorAll('[data-wizard-prev]').forEach((btn) => {
        btn.addEventListener('click', () => {
            goToStep(Number(btn.dataset.wizardPrev));
        });
    });

    const renderQrPaymentScreen = (data) => {
        const qrUrl = data?.qrCodeUrl ?? null;
        if (qrImage && qrFallback) {
            if (qrUrl) {
                qrImage.src = qrUrl;
                qrImage.classList.remove('hidden');
                qrFallback.classList.add('hidden');
            } else {
                qrImage.removeAttribute('src');
                qrImage.classList.add('hidden');
                qrFallback.classList.remove('hidden');
            }
        }
        if (qrCodeEl) {
            qrCodeEl.textContent = data?.kodeBooking ?? data?.reservation?.kode_booking ?? '-';
        }
        if (qrAmountEl) {
            qrAmountEl.textContent = formatRupiah(data?.dpAmount ?? 0);
        }
        if (qrMethodEl) {
            qrMethodEl.textContent = formatPaymentMethodLabel(data?.metodePembayaran);
        }
    };

    const createReservationBtn = wizard.querySelector('[data-wizard-create-reservation]');
    if (createReservationBtn) {
        createReservationBtn.addEventListener('click', async () => {
            if (!validatePaymentStep()) return;
            if (!createReservationUrl || isCreatingReservation) return;

            const selectedRadio = wizard.querySelector('input[name="wizard_table"]:checked');
            const selectedThemeRadio = wizard.querySelector('input[name="wizard_theme"]:checked');
            const selectedPaymentRadio = wizard.querySelector('input[name="wizard_payment_method"]:checked');

            const payload = {
                tanggal: dateInput?.value ?? '',
                jam: timeInput?.value ?? '',
                jmlTamu: Number(guestsInput?.value ?? 2),
                idMeja: Number(selectedRadio?.value ?? 0),
                idKategori: Number(selectedThemeRadio?.value ?? 0),
                metodePembayaran: selectedPaymentRadio?.value ?? 'qris',
            };

            const originalText = createReservationBtn.textContent;
            isCreatingReservation = true;
            createReservationBtn.disabled = true;
            createReservationBtn.textContent = 'Memproses reservasi...';
            setError('');

            try {
                const res = await fetch(createReservationUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                    body: JSON.stringify(payload),
                });

                const json = await res.json().catch(() => ({}));

                if (!res.ok || !json?.data) {
                    setError(json?.message || 'Gagal membuat reservasi. Silakan coba lagi.');
                    return;
                }

                createdReservation = json.data;
                renderQrPaymentScreen(createdReservation);
                goToStep(WIZARD_STEP.DEPOSIT);
            } catch {
                setError('Gagal menghubungi server. Silakan coba lagi.');
            } finally {
                isCreatingReservation = false;
                createReservationBtn.disabled = false;
                createReservationBtn.textContent = originalText;
            }
        });
    }

    const buildBarcodeCardMarkup = (code, barcodeSvg) => {
        const svg = String(barcodeSvg ?? '').trim();
        if (!svg) return '';
        return `
            <div class="flex flex-col items-center rounded-lg border border-base-300 bg-white px-5 py-5 text-center">
                <p class="text-xs font-extrabold tracking-widest text-primary uppercase">Barcode Kode Reservasi</p>
                <div class="mt-3 w-full max-w-md overflow-x-auto rounded bg-white px-6 py-3 [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full" role="img" aria-label="Barcode kode reservasi ${escapeHtml(code)}">${svg}</div>
                <p class="mt-2 font-mono text-base font-extrabold tracking-[0.2em] text-base-content">${escapeHtml(code)}</p>
                <p class="mt-1.5 max-w-md text-xs text-muted">Tunjukkan barcode ini kepada tim penyambutan kami saat kedatangan untuk pemindaian cepat.</p>
            </div>`;
    };

    const confirmPaidBtn = wizard.querySelector('[data-wizard-confirm-paid]');
    if (confirmPaidBtn) {
        confirmPaidBtn.addEventListener('click', () => {
            const code = createdReservation?.kodeBooking ?? createdReservation?.reservation?.kode_booking ?? '';
            if (ticketList) {
                ticketList.innerHTML =
                    buildBarcodeCardMarkup(code, createdReservation?.barcodeSvg) +
                    buildDetailsMarkup(collectEntries(createdReservation));
            }
            if (detailLinkEl && code && bookingDetailUrlTemplate) {
                detailLinkEl.href = bookingDetailUrlTemplate.replace('__CODE__', encodeURIComponent(code));
            }
            goToStep(WIZARD_STEP.RECEIPT);
            showToast(code ? `Pembayaran uang muka dikonfirmasi. Bukti reservasi ${code} siap dicetak.` : 'Bukti reservasi Anda siap dicetak.');
        });
    }
}

function initBookingCancel(showToast) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    document.querySelectorAll('[data-cancel-start]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.cancelStart;
            btn.classList.add('hidden');
            const confirmBox = document.querySelector(`[data-cancel-confirm="${id}"]`);
            if (confirmBox) {
                confirmBox.classList.remove('hidden');
                confirmBox.classList.add('flex');
            }
        });
    });

    document.querySelectorAll('[data-cancel-abort]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.cancelAbort;
            const confirmBox = document.querySelector(`[data-cancel-confirm="${id}"]`);
            const startBtn = document.querySelector(`[data-cancel-start="${id}"]`);
            if (confirmBox) {
                confirmBox.classList.add('hidden');
                confirmBox.classList.remove('flex');
            }
            if (startBtn) startBtn.classList.remove('hidden');
        });
    });

    document.querySelectorAll('[data-cancel-submit]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.cancelSubmit;
            const cancelUrl = btn.dataset.cancelUrl;
            const card = document.querySelector(`[data-booking-card="${id}"]`);
            if (!card || !cancelUrl || btn.disabled) return;

            const abortBtn = card.querySelector(`[data-cancel-abort="${id}"]`);
            const originalText = btn.textContent;
            btn.disabled = true;
            if (abortBtn) abortBtn.disabled = true;
            btn.textContent = 'Membatalkan...';

            try {
                const res = await fetch(cancelUrl, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                });

                const json = await res.json().catch(() => ({}));
                if (!res.ok) {
                    showToast(json?.message || 'Gagal membatalkan reservasi. Silakan coba kembali.');
                    btn.disabled = false;
                    if (abortBtn) abortBtn.disabled = false;
                    btn.textContent = originalText;
                    return;
                }

                const badgeWrap = card.querySelector('[data-booking-badge]');
                if (badgeWrap) {
                    badgeWrap.innerHTML =
                        '<span class="badge badge-sm gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold badge-error bg-red-100 text-error"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current"></span>Dibatalkan</span>';
                }
                const statusText = card.querySelector('[data-booking-status-text]');
                if (statusText) {
                    statusText.textContent = 'Dibatalkan';
                }
                card.querySelector('[data-booking-qr]')?.remove();
                const footer = card.querySelector('[data-booking-footer]');
                if (footer) {
                    footer.remove();
                } else {
                    card.querySelector('[data-booking-deadline]')?.remove();
                    card.querySelector('[data-booking-actions]')?.remove();
                }
                showToast(json?.message || `Reservasi ${id} telah dibatalkan.`);
            } catch {
                showToast('Gagal menghubungi server. Silakan coba kembali.');
                btn.disabled = false;
                if (abortBtn) abortBtn.disabled = false;
                btn.textContent = originalText;
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const showToast = initToast();
    initHeaderNavigation();
    initTemaFilter();
    initReservationWizard(showToast);
    initBookingCancel(showToast);
});
