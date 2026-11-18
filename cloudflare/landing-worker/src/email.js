/**
 * Pengirim email via Resend + template HTML professional untuk UNIFRAS.
 *
 * Domain pengirim: HARUS verifikasi di dashboard Resend (Domains).
 * Sampai diverifikasi, gunakan onboarding@resend.dev (HANYA untuk test,
 * tidak cocok untuk produksi karena email user akan dianggap spam).
 *
 * Setelah domain terverifikasi, ubah FROM_EMAIL ke: noreply@unifras.com
 */

const RESEND_API = "https://api.resend.com/emails";

/** Bungkus konten dalam layout email konsisten UNIFRAS. */
export function emailShell({ judul, preview, isiHTML, footer }) {
  const footerHTML = footer ?? `Email ini dikirim otomatis oleh sistem UNIFRAS.
    Jika Anda tidak melakukan permintaan ini, abaikan email ini.
    Butuh bantuan? Hubungi <a href="https://unifras.com/contact" style="color:#075AD2;">Pusat Bantuan UNIFRAS</a>.`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<title>${judul}</title>
</head>
<body style="margin:0; padding:0; background-color:#F2F4F8; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F2F4F8; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,54,0.08);">

          <!-- Header -->
          <tr>
            <td style="background-color:#000036; padding:28px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:32px; vertical-align:middle;">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
                      <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
                      <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
                    </svg>
                  </td>
                  <td style="vertical-align:middle; padding-left:10px;">
                    <span style="color:#ffffff; font-size:18px; font-weight:600; letter-spacing:-0.03em;">UNIFRAS<span style="color:#38BDF8;">.</span></span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 28px;">
              <h1 style="margin:0 0 16px; font-size:22px; font-weight:700; color:#000036; line-height:1.3; letter-spacing:-0.02em;">${judul}</h1>
              ${preview ? `<p style="margin:0 0 20px; font-size:14px; color:#5B6B84; line-height:1.6;">${preview}</p>` : ""}
              ${isiHTML}
            </td>
          </tr>

          <!-- Divider -->
          <tr><td style="padding:0 32px;"><hr style="border:none; border-top:1px solid #E5E7EB; margin:0;"></td></tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px 28px;">
              <p style="margin:0; font-size:12px; color:#5B6B84; line-height:1.6;">${footerHTML}</p>
              <p style="margin:12px 0 0; font-size:11px; color:#96A0C6;">
                PT Unifras Digital Ekosistem &middot; Jakarta Barat 11650 &middot; Indonesia
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Tombol CTA dalam email. */
function tombol({ url, teks }) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
    <tr><td align="left">
      <a href="${url}"
         style="display:inline-block; background-color:#075AD2; color:#ffffff; font-size:14px; font-weight:600;
                padding:14px 28px; border-radius:999px; text-decoration:none; letter-spacing:0.02em;">
        ${teks}
      </a>
    </td></tr>
  </table>`;
}

/** Template: link reset kata sandi. */
export function templateResetSandi({ nama, linkReset, kedaluwarsaMenit = 60 }) {
  return emailShell({
    judul: "Reset Kata Sandi UNIFRAS",
    preview: `Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.`,
    isiHTML: `
      <p style="margin:0 0 12px; font-size:14px; color:#1F2937; line-height:1.65;">
        Halo <strong>${nama ?? "Pengguna"}</strong>,
      </p>
      <p style="margin:0 0 16px; font-size:14px; color:#5B6B84; line-height:1.65;">
        Kami menerima permintaan untuk mengatur ulang kata sandi akun UNIFRAS yang terkait dengan email ini.
        Klik tombol di bawah untuk melanjutkan.
      </p>
      ${tombol({ url: linkReset, teks: "Atur Ulang Kata Sandi" })}
      <p style="margin:20px 0 0; font-size:13px; color:#5B6B84; line-height:1.6;">
        Link ini berlaku selama <strong>${kedaluwarsaMenit} menit</strong>. Setelah itu, silakan ajukan ulang permintaan reset.
      </p>
      <p style="margin:12px 0 0; font-size:13px; color:#5B6B84; line-height:1.6;">
        <strong>Tidak meminta reset?</strong> Abaikan email ini. Kata sandi Anda tidak akan berubah.
      </p>
    `,
  });
}

/** Kirim email via Resend API. Melempar jika gagal. */
export async function kirimEmail(env, { kepada, subjek, html }) {
  if (!env.RESEND_API_KEY) throw new Error("RESEND_API_KEY belum dikonfigurasi.");

  const from = env.EMAIL_FROM || "UNIFRAS <onboarding@resend.dev>";

  const r = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [kepada], subject: subjek, html }),
  });

  const data = await r.json().catch(() => null);
  if (!r.ok) {
    throw new Error(data?.message || data?.error || `Resend HTTP ${r.status}`);
  }
  return data;
}
