import { describe, expect, it } from 'vitest';

import { activationCodeEmail, escapeHtml } from './activation-code';

describe('activationCodeEmail', () => {
  const email = activationCodeEmail({ code: '481302', expiresInMinutes: 10 });

  it('puts the code in the subject, the html and the plain text', () => {
    expect(email.subject).toContain('481302');
    expect(email.html).toContain('481302');
    expect(email.text).toContain('481302');
  });

  it('states how long the code lives', () => {
    expect(email.html).toContain('10 minutos');
    expect(email.text).toContain('10 minutos');
  });
});

describe('escapeHtml', () => {
  it('escapes markup so nothing can be injected', () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'y'`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;',
    );
  });
});
