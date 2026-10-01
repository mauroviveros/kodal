import { describe, expect, it } from 'vitest';

import { renderCodeEmail } from './CodeEmail';

describe('renderCodeEmail', async () => {
  const email = await renderCodeEmail({
    code: '481302',
    expiresInMinutes: 10,
    purpose: 'activate',
  });

  it('puts the code in the subject, the html and the plain text', () => {
    expect(email.subject).toContain('481302');
    expect(email.html).toContain('481302');
    expect(email.text).toContain('481302');
  });

  it('states how long the code lives', () => {
    expect(email.html).toContain('10 minutos');
    expect(email.text).toContain('10 minutos');
  });

  it('is a full Spanish HTML document', () => {
    expect(email.html).toMatch(/^<!DOCTYPE html/i);
    expect(email.html).toContain('lang="es"');
  });

  it('explains what the code is for', async () => {
    expect(email.text).toContain('activar tu medalla');
    const edit = await renderCodeEmail({
      code: '481302',
      expiresInMinutes: 10,
      purpose: 'edit',
    });
    expect(edit.text).toContain('editar el perfil');
    expect(edit.text).not.toContain('activar');
  });

  it('escapes the values so nothing can be injected', async () => {
    const { html } = await renderCodeEmail({
      code: '<script>alert("x")</script>',
      expiresInMinutes: 10,
      purpose: 'activate',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
