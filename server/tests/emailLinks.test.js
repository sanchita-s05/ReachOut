import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGmailComposeUrl, buildMailtoUrl } from '../services/emailLinks.js';

test('buildGmailComposeUrl encodes recipient, subject, body, special chars, and paragraphs', () => {
  const subject = 'Backend Intern — C++ & Node.js (#1 / 100% match?)';
  const body =
    'Hi Founder,\r\n\r\nI noticed your API uses Rust + Go & handles 50% faster routing.\n\nCan we chat? "Yes" / \'Maybe\'';
  const to = 'candidate+test@example.com';

  const urlStr = buildGmailComposeUrl({ to, subject, body });
  assert.ok(urlStr.startsWith('https://mail.google.com/mail/?view=cm&fs=1&'));

  const parsed = new URL(urlStr);
  assert.equal(parsed.searchParams.get('view'), 'cm');
  assert.equal(parsed.searchParams.get('fs'), '1');
  assert.equal(parsed.searchParams.get('to'), to);
  assert.equal(parsed.searchParams.get('su'), subject);
  assert.equal(
    parsed.searchParams.get('body'),
    'Hi Founder,\n\nI noticed your API uses Rust + Go & handles 50% faster routing.\n\nCan we chat? "Yes" / \'Maybe\''
  );
});

test('buildGmailComposeUrl and buildMailtoUrl handle long email bodies cleanly', () => {
  const paragraph =
    'Built distributed observability tooling in Go, ClickHouse, and React with OpenTelemetry tracing & zero-copy pipelines.';
  const longBody = Array.from({ length: 22 }, (_, i) => `Paragraph ${i + 1}: ${paragraph}`).join('\n\n');

  const gmailUrl = buildGmailComposeUrl({
    to: 'student@example.com',
    subject: 'Long Draft Check',
    body: longBody,
  });
  const parsed = new URL(gmailUrl);
  assert.equal(parsed.searchParams.get('body'), longBody);

  const mailtoUrl = buildMailtoUrl({
    to: 'student@example.com',
    subject: 'Long Draft Check',
    body: longBody,
  });
  assert.ok(mailtoUrl.startsWith('mailto:student%40example.com?subject=Long%20Draft%20Check&body='));
  assert.equal(decodeURIComponent(mailtoUrl.split('&body=')[1]), longBody);
});
