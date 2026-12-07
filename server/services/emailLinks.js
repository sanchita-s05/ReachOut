export function buildGmailComposeUrl({ to, subject, body }) {
  const cleanTo = String(to || '').trim();
  const cleanSubject = String(subject || '').replace(/\r\n/g, '\n');
  const cleanBody = String(body || '').replace(/\r\n/g, '\n');

  return (
    'https://mail.google.com/mail/?view=cm&fs=1' +
    `&to=${encodeURIComponent(cleanTo)}` +
    `&su=${encodeURIComponent(cleanSubject)}` +
    `&body=${encodeURIComponent(cleanBody)}`
  );
}

export function buildMailtoUrl({ to, subject, body }) {
  const cleanTo = String(to || '').trim();
  const cleanSubject = String(subject || '').replace(/\r\n/g, '\n');
  const cleanBody = String(body || '').replace(/\r\n/g, '\n');

  return (
    `mailto:${encodeURIComponent(cleanTo)}` +
    `?subject=${encodeURIComponent(cleanSubject)}` +
    `&body=${encodeURIComponent(cleanBody)}`
  );
}
