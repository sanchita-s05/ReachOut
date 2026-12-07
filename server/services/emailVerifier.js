import dns from 'node:dns/promises';
import validator from 'validator';

/**
 * Checks email syntax and resolves domain MX records without invasive SMTP probing.
 * Always keeps domain verification separate from mailbox deliverability.
 */
export async function checkDomainMx(emailOrDomain) {
  const input = String(emailOrDomain || '').trim().toLowerCase();
  const isEmail = input.includes('@');
  const syntaxValid = isEmail ? validator.isEmail(input) : validator.isFQDN(input);
  const domain = isEmail ? input.split('@')[1] : input;

  if (!syntaxValid || !domain) {
    return {
      syntaxValid: false,
      domain: domain || '',
      mxValid: false,
      mxRecords: [],
      statusLabel: 'Needs review',
      explanation: 'Invalid email or domain syntax.',
    };
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DNS lookup timed out')), 4000)
    );
    const records = await Promise.race([dns.resolveMx(domain), timeoutPromise]);
    const sorted = (records || []).sort((a, b) => a.priority - b.priority);

    return {
      syntaxValid: true,
      domain,
      mxValid: sorted.length > 0,
      mxRecords: sorted.slice(0, 3).map((r) => r.exchange),
      statusLabel: sorted.length > 0 ? 'Domain validated' : 'Mailbox unconfirmed',
      explanation:
        sorted.length > 0
          ? `Domain MX records found (${sorted[0].exchange}). Note: MX checks confirm the domain accepts email, not that an individual mailbox exists.`
          : 'No MX records returned for this domain.',
    };
  } catch (err) {
    return {
      syntaxValid: true,
      domain,
      mxValid: false,
      mxRecords: [],
      statusLabel: 'Mailbox unconfirmed',
      explanation: `Syntax is valid, but DNS MX lookup could not confirm mail servers (${err.message}).`,
    };
  }
}
