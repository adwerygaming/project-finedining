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

    const dateInput = document.getElementById('wizard-date');
    const timeInput = document.getElementById('wizard-time');
    const guestsInput = document.getElementById('wizard-guests');
    const areaInput = document.getElementById('wizard-area');
    const nameInput = document.getElementById('wizard-name');
    const emailInput = document.getElementById('wizard-email');
    const phoneInput = document.getElementById('wizard-phone');
    const notesInput = document.getElementById('wizard-notes');
    const summaryList = document.getElementById('wizard-summary');
    const ticketList = document.getElementById('wizard-ticket');

    const setError = (message) => {
        if (!errorBox) return;
        errorBox.textContent = message;
        errorBox.classList.toggle('hidden', !message);
    };

    const filterTables = () => {
        const guests = Number(guestsInput?.value ?? 2);
        const area = areaInput?.value ?? 'Any';
        const options = wizard.querySelectorAll('[data-table-option]');
        let firstVisibleRadio = null;
        let hasCheckedVisible = false;

        options.forEach((opt) => {
            const cap = Number(opt.dataset.tableCapacity ?? 0);
            const tableArea = opt.dataset.tableArea ?? '';
            const matches = cap >= guests && (area === 'Any' || tableArea === area);
            opt.classList.toggle('hidden', !matches);
            const radio = opt.querySelector('input[type="radio"]');
            if (matches && radio) {
                if (!firstVisibleRadio) firstVisibleRadio = radio;
                if (radio.checked) hasCheckedVisible = true;
            }
        });

        if (!hasCheckedVisible && firstVisibleRadio) {
            firstVisibleRadio.checked = true;
        }
    };

    const buildDetailsMarkup = (entries) =>
        entries
            .map(
                ([label, value]) => `
                <div class="min-w-0 rounded-md bg-base-200 p-3">
                    <dt class="font-bold text-muted">${label}</dt>
                    <dd class="mt-1 font-semibold break-words">${value}</dd>
                </div>`
            )
            .join('');

    const collectEntries = (code) => {
        const selectedRadio = wizard.querySelector('input[name="wizard_table"]:checked');
        const selectedLabel =
            selectedRadio?.closest('[data-table-option]')?.dataset.tableLabel ?? 'T01';
        const options = Array.from(
            wizard.querySelectorAll('input[name="wizard_options[]"]:checked')
        ).map((el) => el.value);
        const preorders = Array.from(
            wizard.querySelectorAll('input[name="wizard_preorder[]"]:checked')
        ).map((el) => el.value);

        const entries = [
            ...(code ? [['Kode Reservasi', code]] : []),
            ['Tanggal & Waktu', `${dateInput?.value ?? '-'} pukul ${timeInput?.value ?? '-'}`],
            ['Jumlah Tamu', `${guestsInput?.value ?? '2'} tamu`],
            ['Meja', selectedLabel],
            ['Nama Pemesan', nameInput?.value.trim() || '-'],
            ['Email', emailInput?.value.trim() || '-'],
            ['Telepon', phoneInput?.value.trim() || '-'],
            ['Permintaan Khusus', options.length ? options.join(', ') : 'Tidak ada'],
            ['Menu Awal', preorders.length ? preorders.join(', ') : 'Tidak ada'],
            ['Catatan', notesInput?.value.trim() || 'Tidak ada'],
        ];
        return entries;
    };

    const goToStep = (stepIndex) => {
        setError('');
        if (stepIndex === 2) filterTables();
        if (stepIndex === 4 && summaryList) {
            summaryList.innerHTML = buildDetailsMarkup(collectEntries());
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

    wizard.querySelectorAll('[data-wizard-next]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = Number(btn.dataset.wizardNext);
            if (target === 4) {
                if (!nameInput?.value.trim() || !emailInput?.value.trim() || !phoneInput?.value.trim()) {
                    setError('Harap isi nama lengkap, email, dan nomor telepon terlebih dahulu.');
                    return;
                }
            }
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
            const code = `RSV-DEMO-${Math.floor(100 + Math.random() * 900)}`;
            if (ticketList) {
                ticketList.innerHTML = buildDetailsMarkup(collectEntries(code));
            }
            goToStep(5);
            showToast(`Permintaan reservasi ${code} berhasil dikirim.`);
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
