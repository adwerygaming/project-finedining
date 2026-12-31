import moment from "moment-timezone";

const COLORS = {
    bg: "#f7f3ee",
    surface: "#ffffff",
    border: "#e6dcd7",
    primary: "#5b2333",
    wine: "#7a3448",
    accent: "#f3e6e9",
    text: "#292426",
    muted: "#6b6260",
    successBg: "#dcfce7",
    successText: "#166534",
    warningBg: "#fef3c7",
    warningText: "#92400e",
};

const FONT_STACK = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function escapeHtml(value: unknown): string {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatRupiah(amount: number | string): string {
    const num = Number(amount) || 0;
    return `Rp${new Intl.NumberFormat("id-ID").format(num)}`;
}

function formatSchedule(tglJam: Date | string): string {
    const m = moment(tglJam).tz("Asia/Jakarta").locale("id");
    if (!m.isValid()) return String(tglJam);
    return `${m.format("dddd, D MMMM YYYY")} pukul ${m.format("HH:mm")} WIB`;
}

interface LayoutOptions {
    preheader: string;
    eyebrow: string;
    title: string;
    greeting: string;
    intro: string;
    bodyHtml: string;
    ctaLabel?: string;
    ctaUrl?: string;
    fallbackUrl?: string;
    footerNote?: string;
}

export function renderEmailLayout({
    preheader,
    eyebrow,
    title,
    greeting,
    intro,
    bodyHtml,
    ctaLabel,
    ctaUrl,
    fallbackUrl,
    footerNote = "Email ini dikirim secara otomatis oleh Ruang Rasa Restaurant. Mohon tidak membalas email ini.",
}: LayoutOptions): string {
    const ctaBlock = ctaLabel && ctaUrl
        ? `
        <tr>
            <td style="padding: 24px 0 8px 0;">
                <a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:${COLORS.primary};color:#ffffff;font-family:${FONT_STACK};font-size:14px;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:6px;">
                    ${escapeHtml(ctaLabel)}
                </a>
            </td>
        </tr>`
        : "";

    const fallbackBlock = fallbackUrl
        ? `
        <tr>
            <td style="padding: 12px 0 0 0;font-family:${FONT_STACK};font-size:12px;line-height:1.6;color:${COLORS.muted};word-break:break-all;">
                Jika tombol di atas tidak berfungsi, salin dan buka tautan berikut di browser Anda:<br />
                <a href="${escapeHtml(fallbackUrl)}" style="color:${COLORS.primary};text-decoration:underline;">${escapeHtml(fallbackUrl)}</a>
            </td>
        </tr>`
        : "";

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.bg};font-family:${FONT_STACK};color:${COLORS.text};-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
        ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.bg};padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${COLORS.surface};border:1px solid ${COLORS.border};border-radius:10px;overflow:hidden;">
                    <tr>
                        <td style="background-color:${COLORS.primary};padding:22px 28px;">
                            <p style="margin:0;font-family:${FONT_STACK};font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:${COLORS.accent};">
                                Ruang Rasa Restaurant
                            </p>
                            <h1 style="margin:6px 0 0 0;font-family:${FONT_STACK};font-size:22px;font-weight:800;line-height:1.3;color:#ffffff;">
                                ${escapeHtml(title)}
                            </h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td style="font-family:${FONT_STACK};font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:${COLORS.primary};padding-bottom:8px;">
                                        ${escapeHtml(eyebrow)}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="font-family:${FONT_STACK};font-size:16px;font-weight:700;color:${COLORS.text};padding-bottom:8px;">
                                        ${escapeHtml(greeting)}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="font-family:${FONT_STACK};font-size:14px;line-height:1.6;color:${COLORS.muted};padding-bottom:18px;">
                                        ${escapeHtml(intro)}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        ${bodyHtml}
                                    </td>
                                </tr>
                                ${ctaBlock}
                                ${fallbackBlock}
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color:${COLORS.bg};border-top:1px solid ${COLORS.border};padding:16px 28px;font-family:${FONT_STACK};font-size:12px;line-height:1.5;color:${COLORS.muted};">
                            ${escapeHtml(footerNote)}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}

function renderSummaryRows(rows: Array<[string, string, boolean?]>): string {
    return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${COLORS.border};border-radius:8px;overflow:hidden;">
        ${rows
            .map(([label, value, highlight], idx) => {
                const bg = highlight ? COLORS.accent : idx % 2 === 0 ? COLORS.surface : COLORS.bg;
                const labelColor = highlight ? COLORS.primary : COLORS.muted;
                const valueColor = highlight ? COLORS.primary : COLORS.text;
                return `
                <tr>
                    <td style="padding:10px 14px;background-color:${bg};border-bottom:1px solid ${COLORS.border};font-family:${FONT_STACK};font-size:13px;font-weight:700;color:${labelColor};width:42%;">
                        ${escapeHtml(label)}
                    </td>
                    <td style="padding:10px 14px;background-color:${bg};border-bottom:1px solid ${COLORS.border};font-family:${FONT_STACK};font-size:13px;font-weight:${highlight ? "800" : "600"};color:${valueColor};">
                        ${escapeHtml(value)}
                    </td>
                </tr>`;
            })
            .join("")}
    </table>`;
}

export function buildVerificationEmail({ name, verificationUrl }: { name: string; verificationUrl: string }): string {
    return renderEmailLayout({
        preheader: "Verifikasi alamat email Anda untuk mulai menggunakan akun Ruang Rasa.",
        eyebrow: "Verifikasi Akun",
        title: "Verifikasi Email Anda",
        greeting: `Halo, ${name}!`,
        intro: "Terima kasih telah mendaftar di Ruang Rasa Restaurant. Silakan klik tombol di bawah ini untuk memverifikasi alamat email Anda.",
        bodyHtml: `
            <div style="background-color:${COLORS.accent};border-left:4px solid ${COLORS.primary};padding:12px 14px;border-radius:4px;font-family:${FONT_STACK};font-size:13px;line-height:1.5;color:${COLORS.primary};">
                Setelah email terverifikasi, Anda dapat langsung melakukan reservasi meja dan memantau status pesanan Anda.
            </div>
        `,
        ctaLabel: "Verifikasi Email →",
        ctaUrl: verificationUrl,
        fallbackUrl: verificationUrl,
    });
}

export function buildExistingUserEmail({ name, forgotPasswordUrl }: { name: string; forgotPasswordUrl: string }): string {
    return renderEmailLayout({
        preheader: "Ada percobaan pendaftaran menggunakan alamat email Anda.",
        eyebrow: "Keamanan Akun",
        title: "Email Sudah Terdaftar",
        greeting: `Halo, ${name}!`,
        intro: "Seseorang baru saja mencoba mendaftar menggunakan alamat email ini. Jika itu Anda, silakan masuk ke akun Anda atau atur ulang kata sandi.",
        bodyHtml: `
            <div style="background-color:${COLORS.bg};border:1px solid ${COLORS.border};padding:12px 14px;border-radius:6px;font-family:${FONT_STACK};font-size:13px;line-height:1.5;color:${COLORS.muted};">
                Jika Anda tidak merasa melakukan permintaan ini, Anda dapat mengabaikan email ini dengan aman.
            </div>
        `,
        ctaLabel: "Reset Kata Sandi",
        ctaUrl: forgotPasswordUrl,
        fallbackUrl: forgotPasswordUrl,
    });
}

export function buildReservationCreatedEmail(params: {
    name: string;
    kodeBooking: string;
    noOrder: string;
    tglJam: Date | string;
    jmlTamu: number;
    tableLabel: string;
    themeName: string;
    totalPaket: number;
    dpAmount: number;
    metodePembayaran: string;
    qrCodeUrl?: string | null;
}): string {
    const tableHtml = renderSummaryRows([
        ["Kode Booking", params.kodeBooking, true],
        ["No. Order", params.noOrder],
        ["Jadwal Kedatangan", formatSchedule(params.tglJam)],
        ["Jumlah Tamu", `${params.jmlTamu} orang`],
        ["Meja", params.tableLabel],
        ["Tema Sajian", params.themeName],
        ["Total Paket", formatRupiah(params.totalPaket)],
        ["DP Wajib (50%)", formatRupiah(params.dpAmount), true],
        ["Metode Pembayaran", params.metodePembayaran.toUpperCase()],
    ]);

    const qrNote = params.qrCodeUrl
        ? `<p style="margin:14px 0 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.6;color:${COLORS.muted};">
            Silakan selesaikan pembayaran DP sebesar <strong style="color:${COLORS.primary};">${escapeHtml(formatRupiah(params.dpAmount))}</strong> melalui tautan QRIS berikut:<br />
            <a href="${escapeHtml(params.qrCodeUrl)}" style="color:${COLORS.primary};font-weight:700;word-break:break-all;">${escapeHtml(params.qrCodeUrl)}</a>
           </p>`
        : "";

    return renderEmailLayout({
        preheader: `Reservasi ${params.kodeBooking} berhasil dibuat. Menunggu pembayaran DP.`,
        eyebrow: "Konfirmasi Reservasi",
        title: "Reservasi Meja Berhasil Dibuat",
        greeting: `Halo, ${params.name}!`,
        intro: "Reservasi Anda telah tercatat. Berikut rincian pemesanan dan uang muka (DP 50%) yang perlu diselesaikan:",
        bodyHtml: `${tableHtml}${qrNote}`,
        ...(params.qrCodeUrl ? { ctaLabel: "Buka QR Pembayaran →", ctaUrl: params.qrCodeUrl } : {}),
    });
}

export function buildPaymentPendingEmail(params: {
    name: string;
    kodeBooking: string;
    noOrder: string;
    dpAmount: number | string;
    paymentType?: string;
}): string {
    const tableHtml = renderSummaryRows([
        ["Kode Booking", params.kodeBooking, true],
        ["No. Order", params.noOrder],
        ["Nominal DP (50%)", formatRupiah(params.dpAmount), true],
        ["Metode", String(params.paymentType ?? "QRIS").toUpperCase()],
        ["Status Pembayaran", "Menunggu Pembayaran"],
    ]);

    return renderEmailLayout({
        preheader: `Menunggu pembayaran DP untuk booking ${params.kodeBooking}.`,
        eyebrow: "Status Pembayaran",
        title: "Menunggu Pembayaran DP",
        greeting: `Halo, ${params.name}!`,
        intro: "Tagihan pembayaran DP Anda sudah aktif. Mohon segera selesaikan pembayaran sebelum waktu kedaluwarsa agar meja Anda terkonfirmasi.",
        bodyHtml: `
            <div style="margin-bottom:14px;background-color:${COLORS.warningBg};color:${COLORS.warningText};padding:10px 14px;border-radius:6px;font-family:${FONT_STACK};font-size:13px;font-weight:700;">
                Status: Menunggu Pembayaran
            </div>
            ${tableHtml}
        `,
    });
}

export function buildPaymentSuccessEmail(params: {
    name: string;
    kodeBooking: string;
    noOrder: string;
    paidAmount: number | string;
    tglJam: Date | string;
    jmlTamu: number;
    tableLabel: string;
}): string {
    const tableHtml = renderSummaryRows([
        ["Kode Booking", params.kodeBooking, true],
        ["No. Order", params.noOrder],
        ["Status Reservasi", "CONFIRMED", true],
        ["Total DP Dibayar", formatRupiah(params.paidAmount)],
        ["Jadwal Kedatangan", formatSchedule(params.tglJam)],
        ["Jumlah Tamu", `${params.jmlTamu} orang`],
        ["Meja", params.tableLabel],
    ]);

    return renderEmailLayout({
        preheader: `Pembayaran DP untuk ${params.kodeBooking} berhasil. Reservasi dikonfirmasi!`,
        eyebrow: "Pembayaran Berhasil",
        title: "Pembayaran DP Diterima",
        greeting: `Halo, ${params.name}!`,
        intro: "Terima kasih! Pembayaran DP Anda telah kami terima dan reservasi meja Anda kini berstatus dikonfirmasi.",
        bodyHtml: `
            <div style="margin-bottom:14px;background-color:${COLORS.successBg};color:${COLORS.successText};padding:10px 14px;border-radius:6px;font-family:${FONT_STACK};font-size:13px;font-weight:700;">
                Status Reservasi: Dikonfirmasi (Confirmed)
            </div>
            ${tableHtml}
        `,
    });
}

export function buildReservationCancelledEmail(params: {
    name: string;
    kodeBooking: string;
    tglJam: Date | string;
    jmlTamu: number;
    tableLabel: string;
    dpPaid: boolean;
}): string {
    const tableHtml = renderSummaryRows([
        ["Kode Reservasi", params.kodeBooking, true],
        ["Status Reservasi", "Dibatalkan", true],
        ["Jadwal Semula", formatSchedule(params.tglJam)],
        ["Jumlah Tamu", `${params.jmlTamu} orang`],
        ["Meja", params.tableLabel],
    ]);

    const dpPolicyNote = params.dpPaid
        ? `<p style="margin:14px 0 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.6;color:${COLORS.muted};">
            Sesuai kebijakan reservasi Restoran Ruang Rasa, uang muka (DP) yang telah dibayarkan tidak dapat dikembalikan secara otomatis.
           </p>`
        : `<p style="margin:14px 0 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.6;color:${COLORS.muted};">
            Tagihan uang muka yang belum dibayarkan telah dibatalkan secara otomatis.
           </p>`;

    return renderEmailLayout({
        preheader: `Reservasi ${params.kodeBooking} telah dibatalkan.`,
        eyebrow: "Pembatalan Reservasi",
        title: "Reservasi Anda Telah Dibatalkan",
        greeting: `Halo, ${params.name},`,
        intro: "Permintaan pembatalan reservasi Anda di Restoran Ruang Rasa telah kami proses. Berikut ringkasan reservasi yang dibatalkan:",
        bodyHtml: `${tableHtml}${dpPolicyNote}`,
    });
}
