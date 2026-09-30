import type { CodeEmail } from '@/services/edit-access';

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char]!);
}

/** Email with the one-time code. Inline styles only, as email clients ignore stylesheets. */
export function activationCodeEmail({
  code,
  expiresInMinutes,
}: {
  code: string;
  expiresInMinutes: number;
}): CodeEmail {
  const safeCode = escapeHtml(code);

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#fffcf6;font-family:Inter,Arial,sans-serif;color:#2e3340;">
    <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e8e2d6;border-radius:16px;">
      <tr>
        <td style="padding:28px 32px 8px;">
          <div style="font-size:22px;font-weight:800;color:#001a41;letter-spacing:-0.02em;">Kodal</div>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 32px 0;">
          <h1 style="margin:0 0 8px;font-size:22px;color:#001a41;">Tu código de verificación</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.5;">Ingresalo en la pantalla para activar tu medalla.</p>
          <div style="display:inline-block;padding:14px 22px;border-radius:12px;background:#f6f1e8;font-size:32px;font-weight:800;letter-spacing:0.3em;color:#001a41;">${safeCode}</div>
          <p style="margin:20px 0 0;font-size:14px;color:#5b5f6b;">Vence en ${expiresInMinutes} minutos y se usa una sola vez.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 32px 28px;font-size:13px;color:#5b5f6b;">
          Si no pediste este código, ignorá este correo: nadie puede activar la medalla sin él.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    'Tu código de verificación de Kodal',
    '',
    code,
    '',
    `Vence en ${expiresInMinutes} minutos y se usa una sola vez.`,
    'Si no pediste este código, ignorá este correo.',
  ].join('\n');

  return { subject: `${code} es tu código de Kodal`, html, text };
}
