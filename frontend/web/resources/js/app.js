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

function initMenuFilter() {
    const page = document.querySelector('[data-menu-page]');
    if (!page) return;

    const categoryButtons = page.querySelectorAll('[data-menu-category]');
    const searchInput = document.getElementById('menu-search');
    const cards = page.querySelectorAll('[data-dish-card]');
    const emptyState = document.getElementById('menu-empty');
    const grid = document.getElementById('menu-grid');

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
            selectedCategory = btn.dataset.menuCategory ?? '';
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

    const panels = wizard.querySelectorAll('[data-wizard-panel]');
    const stepPills = wizard.querySelectorAll('[data-wizard-step-pill]');
    const errorBox = document.getElementById('wizard-error');

    const nameInput = document.getElementById('wizard-name');
    const emailInput = document.getElementById('wizard-email');
    const phoneInput = document.getElementById('wizard-phone');
    const dateInput = document.getElementById('wizard-date');
    const timeInput = document.getElementById('wizard-time');
    const guestsInput = document.getElementById('wizard-guests');
    const areaInput = document.getElementById('wizard-area');
    const notesInput = document.getElementById('wizard-notes');
    const tablesList = document.getElementById('wizard-tables-list');
    const tablesEmpty = document.getElementById('wizard-tables-empty');
    const paymentSummaryList = document.getElementById('wizard-payment-summary');
    const ticketList = document.getElementById('wizard-ticket');

    const checkAvailabilityUrl = wizard.dataset.checkAvailabilityUrl ?? '';
    const tablesUrl = wizard.dataset.tablesUrl ?? '';
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    let areaLabels = {};
    try {
        areaLabels = JSON.parse(wizard.dataset.areaLabels ?? '{}');
    } catch {
        areaLabels = {};
    }
    let availabilityBlocked = false;
    let isCheckingAvailability = false;

    const formatRupiah = (amount) =>
        `Rp${new Intl.NumberFormat('id-ID').format(Number(amount) || 0)}`;

    const setError = (message) => {
        if (!errorBox) return;
        errorBox.textContent = message;
        errorBox.classList.toggle('hidden', !message);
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
            valid = setFieldError(emailInput, 'wizard-email', 'Email wajib diisi.') && valid;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            valid = setFieldError(emailInput, 'wizard-email', 'Format email tidak valid (contoh: nama@contoh.com).') && valid;
        } else {
            setFieldError(emailInput, 'wizard-email', '');
        }

        if (!phoneRaw) {
            valid = setFieldError(phoneInput, 'wizard-phone', 'No HP wajib diisi.') && valid;
        } else if (!/^(\+62|62|0)[0-9]{8,13}$/.test(phoneNormalized)) {
            valid = setFieldError(phoneInput, 'wizard-phone', 'Format No HP tidak valid (gunakan 08... atau +62..., 9–15 digit).') && valid;
        } else {
            setFieldError(phoneInput, 'wizard-phone', '');
        }

        if (!valid) {
            setError('Periksa kembali data customer yang ditandai merah.');
        }
        return valid;
    };

    const validateReservationStep = () => {
        const dateVal = dateInput?.value ?? '';
        const timeVal = timeInput?.value ?? '';
        const guestsVal = Number(guestsInput?.value ?? 0);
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
        } else {
            setFieldError(timeInput, 'wizard-time', '');
        }

        if (!guestsInput?.value || Number.isNaN(guestsVal) || !Number.isInteger(guestsVal)) {
            valid = setFieldError(guestsInput, 'wizard-guests', 'Jumlah orang wajib diisi dengan angka bulat.') && valid;
        } else if (guestsVal < 1 || guestsVal > 12) {
            valid = setFieldError(guestsInput, 'wizard-guests', 'Jumlah orang harus antara 1 hingga 12 tamu.') && valid;
        } else {
            setFieldError(guestsInput, 'wizard-guests', '');
        }

        if (!valid) {
            setError('Periksa kembali detail reservasi yang ditandai merah.');
        }
        return valid;
    };

    const validateTableStep = () => {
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
        const guests = Number(guestsInput?.value ?? 2);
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
        if (tablesEmpty) {
            tablesEmpty.classList.toggle('hidden', visibleCount > 0);
        }
        if (visibleCount > 0) {
            setFieldError(null, 'wizard-table', '');
        }
    };

    const buildDetailsMarkup = (entries) =>
        entries
            .map(
                ([label, value, highlight]) => `
                <div class="min-w-0 rounded-md ${highlight ? 'border border-primary/30 bg-accent' : 'bg-base-200'} p-3">
                    <dt class="font-bold ${highlight ? 'text-primary' : 'text-muted'}">${label}</dt>
                    <dd class="mt-1 font-semibold break-words ${highlight ? 'text-primary' : ''}">${value}</dd>
                </div>`
            )
            .join('');

    const collectEntries = (code) => {
        const guests = Number(guestsInput?.value ?? 2);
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

        const totalAmount = pricePerGuest * guests;
        const dpAmount = Math.round(totalAmount * 0.5);
        const paymentMethod =
            wizard.querySelector('input[name="wizard_payment_method"]:checked')?.value ?? '-';
        const itemsSummary = themeItems.length
            ? themeItems.map((i) => `${i.category}: ${i.name}`).join(' · ')
            : '-';

        const entries = [
            ...(code ? [['Kode Receipt / Reservasi', code, true]] : []),
            ['Customer', `${nameInput?.value.trim() || '-'} (${phoneInput?.value.trim() || '-'})`],
            ['Email', emailInput?.value.trim() || '-'],
            ['Jadwal Reservasi', `${dateInput?.value ?? '-'} pukul ${timeInput?.value ?? '-'} (${guests} orang)`],
            ['Meja & Section', tableLabel],
            ['Tema Makanan', `${themeName} (${formatRupiah(pricePerGuest)} / tamu)`],
            ['Rangkaian Menu', itemsSummary],
            ['Total Paket', formatRupiah(totalAmount)],
            ['DP Wajib (50%)', formatRupiah(dpAmount), true],
            ...(code ? [['Metode Pembayaran', paymentMethod]] : []),
            ...(notesInput?.value.trim() ? [['Catatan', notesInput.value.trim()]] : []),
        ];
        return entries;
    };

    const goToStep = (stepIndex) => {
        setError('');
        if (stepIndex === 2) filterTables();
        if (stepIndex === 4 && paymentSummaryList) {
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

    const renderTables = (tables) => {
        if (!tablesList) return;
        tablesList.innerHTML = tables
            .map((table, index) => {
                const tableId = escapeHtml(table.idMeja);
                const tableNumber = escapeHtml(table.noMeja ?? table.idMeja);
                const tableCapacity = escapeHtml(table.kapasitas);
                const areaKey = normalizeZoneKey(table.zona);
                const areaLabel = escapeHtml(areaLabels[areaKey] ?? areaKey);
                const safeAreaKey = escapeHtml(areaKey);
                const tableLabel = `Meja ${tableNumber} (${areaLabel} · ${tableCapacity} kursi)`;

                return `
                    <label
                        data-table-option
                        data-table-id="${tableId}"
                        data-table-area="${safeAreaKey}"
                        data-table-area-label="${areaLabel}"
                        data-table-capacity="${tableCapacity}"
                        data-table-label="${tableLabel}"
                        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-base-300 bg-base-100 p-4 hover:border-primary"
                    >
                        <div class="flex items-center gap-3">
                            <input
                                type="radio"
                                name="wizard_table"
                                value="${tableId}"
                                class="radio radio-primary"
                                ${index === 0 ? 'checked' : ''}
                            />
                            <div>
                                <p class="font-extrabold">Meja ${tableNumber}</p>
                                <p class="text-sm text-muted">
                                    ${areaLabel} · Kapasitas ${tableCapacity} tamu
                                </p>
                            </div>
                        </div>
                        <span class="badge badge-sm badge-success bg-green-100 font-bold text-success">
                            Tersedia
                        </span>
                    </label>`;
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
            const msg = 'Meja yang dipilih tidak tersedia. Silakan ubah pilihan meja, section, tanggal, atau jam terlebih dahulu.';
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
            if (target === 1 && !validateCustomerStep()) return;
            if (target === 2 && !validateReservationStep()) return;
            if (target === 3) {
                if (!validateTableStep()) return;
                const available = await checkTableAvailability(btn);
                if (!available) return;
            }
            if (target === 4 && !validateThemeStep()) return;
            goToStep(target);
        });
    });

    wizard.querySelectorAll('[data-wizard-prev]').forEach((btn) => {
        btn.addEventListener('click', () => {
            goToStep(Number(btn.dataset.wizardPrev));
        });
    });

    const submitBtn = wizard.querySelector('[data-wizard-submit]');
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            if (!validatePaymentStep()) return;
            const code = `RSV-${Math.floor(100000 + Math.random() * 900000)}`;
            if (ticketList) {
                ticketList.innerHTML = buildDetailsMarkup(collectEntries(code));
            }
            goToStep(5);
            showToast(`Pembayaran DP berhasil. Receipt ${code} telah dibuat.`);
        });
    }
}

function initBookingCancel(showToast) {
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
        btn.addEventListener('click', () => {
            const id = btn.dataset.cancelSubmit;
            const card = document.querySelector(`[data-booking-card="${id}"]`);
            if (!card) return;

            const badgeWrap = card.querySelector('[data-booking-badge]');
            if (badgeWrap) {
                badgeWrap.innerHTML =
                    '<span class="badge badge-sm gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold badge-error bg-red-100 text-error"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current"></span>Dibatalkan</span>';
            }
            card.querySelector('[data-booking-deadline]')?.remove();
            card.querySelector('[data-booking-actions]')?.remove();
            showToast(`Reservasi ${id} telah dibatalkan.`);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const showToast = initToast();
    initHeaderNavigation();
    initMenuFilter();
    initReservationWizard(showToast);
    initBookingCancel(showToast);
});
