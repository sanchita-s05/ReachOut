import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import app from '../app.js';
import { seedCuratedDatabase } from '../seed/seed.js';

let server;
let baseUrl;
let tokenA = '';
let tokenB = '';

async function apiFetch(path, options = {}, token = '') {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { 'x-workspace-token': token } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
}

test.before(async () => {
  await connectDB();
  await seedCuratedDatabase();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (tokenA) await apiFetch('/api/workspace/reset', { method: 'POST' }, tokenA);
  if (tokenB) await apiFetch('/api/workspace/reset', { method: 'POST' }, tokenB);
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

test('full end-to-end Reachout API workflow, isolation, and demo safety mode', async () => {
  // 1. Health check
  const health = await apiFetch('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.database, 'connected');
  assert.ok(health.data.curatedCounts.companies >= 24);

  // 2. Initialize two isolated workspaces
  const wsA = await apiFetch('/api/workspace/init', { method: 'POST' });
  assert.equal(wsA.status, 201);
  tokenA = wsA.data.workspaceToken;
  assert.ok(tokenA.length >= 64);

  const wsB = await apiFetch('/api/workspace/init', { method: 'POST' });
  assert.equal(wsB.status, 201);
  tokenB = wsB.data.workspaceToken;
  assert.notEqual(tokenA, tokenB);

  // 3. Reject missing/invalid workspace token on protected routes
  const unauth = await apiFetch('/api/profile');
  assert.equal(unauth.status, 401);

  // 4. Reject invalid resume upload file type
  const badForm = new FormData();
  badForm.append('resume', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
  const badUpload = await apiFetch('/api/profile/resume', { method: 'POST', body: badForm }, tokenA);
  assert.equal(badUpload.status, 400);

  // 5. Save candidate profile in Workspace A & verify persistence + Workspace B isolation
  const saveProf = await apiFetch(
    '/api/profile',
    {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Rohan Kulkarni',
        email: 'rohan.test@example.com',
        university: 'BITS Pilani',
        degree: 'B.E. Computer Science',
        graduationYear: '2026',
        skills: ['Go', 'React', 'TypeScript', 'Docker'],
        projects: [
          {
            title: 'MetricsFlow',
            description: 'OpenTelemetry metrics dashboard built in Go and React',
            technologies: ['Go', 'React', 'OpenTelemetry'],
          },
        ],
        preferredRoles: ['Full Stack Intern'],
        preferredSectors: ['Developer Tools'],
        preferredLocations: ['Bengaluru'],
        onboardingCompleted: true,
      }),
    },
    tokenA
  );
  assert.equal(saveProf.status, 200);
  assert.equal(saveProf.data.profile.name, 'Rohan Kulkarni');

  const profB = await apiFetch('/api/profile', {}, tokenB);
  assert.equal(profB.status, 200);
  assert.equal(profB.data.profile.name, '');

  // 6. Discovery: search, filter, sort by match, save company
  const disc = await apiFetch('/api/companies?sector=Developer%20Tools&sort=match', {}, tokenA);
  assert.equal(disc.status, 200);
  assert.ok(disc.data.companies.length >= 4);
  const signoz = disc.data.companies.find((c) => c.slug === 'signoz');
  assert.ok(signoz);
  assert.ok(signoz.match.overallScore >= 70);
  assert.ok(signoz.founders.length >= 1);

  const saveComp = await apiFetch(`/api/companies/${signoz._id}/save`, { method: 'POST' }, tokenA);
  assert.equal(saveComp.status, 200);
  assert.equal(saveComp.data.saved, true);

  // Verify Workspace B does not see Workspace A's saved state
  const discB = await apiFetch('/api/companies?savedOnly=true', {}, tokenB);
  assert.equal(discB.data.companies.length, 0);

  // 7. Generate, save, and review email draft
  const founderId = signoz.founders[0]._id;
  const gen = await apiFetch(
    '/api/drafts/generate',
    {
      method: 'POST',
      body: JSON.stringify({
        companyId: signoz._id,
        founderId,
        targetRole: 'Full Stack Intern',
        tone: 'Builder-to-Founder',
      }),
    },
    tokenA
  );
  assert.equal(gen.status, 200);
  assert.ok(gen.data.generated.body.includes('MetricsFlow'));

  const savedDraft = await apiFetch(
    '/api/drafts',
    {
      method: 'POST',
      body: JSON.stringify({
        companyId: signoz._id,
        founderId,
        targetRole: 'Full Stack Intern',
        subject: gen.data.generated.subject,
        body: gen.data.generated.body,
        status: 'reviewed',
        evidenceUsed: gen.data.generated.evidenceUsed,
      }),
    },
    tokenA
  );
  assert.equal(savedDraft.status, 201);
  const draftId = savedDraft.data.draft._id;

  // 8. Recipient restriction & edge-case validation on test-send
  const blockedSend = await apiFetch(
    `/api/drafts/${draftId}/test-send`,
    {
      method: 'POST',
      body: JSON.stringify({ recipientEmail: 'founder@signoz.io', confirmed: true, channel: 'gmail' }),
    },
    tokenA
  );
  assert.equal(blockedSend.status, 403);
  assert.equal(blockedSend.data.code, 'DEMO_SAFETY_BLOCKED');

  // Reject unconfirmed handoff
  const unconfirmedSend = await apiFetch(
    `/api/drafts/${draftId}/test-send`,
    {
      method: 'POST',
      body: JSON.stringify({ recipientEmail: 'rohan.test@example.com', confirmed: false }),
    },
    tokenA
  );
  assert.equal(unconfirmedSend.status, 400);

  // Reject empty subject / body
  const emptySubjDraft = await apiFetch(
    '/api/drafts',
    {
      method: 'POST',
      body: JSON.stringify({
        companyId: signoz._id,
        founderId,
        subject: '   ',
        body: 'Valid body text',
      }),
    },
    tokenA
  );
  if (emptySubjDraft.status === 201) {
    const emptySubjSend = await apiFetch(
      `/api/drafts/${emptySubjDraft.data.draft._id}/test-send`,
      {
        method: 'POST',
        body: JSON.stringify({ recipientEmail: 'rohan.test@example.com', confirmed: true }),
      },
      tokenA
    );
    assert.equal(emptySubjSend.status, 400);
    assert.equal(emptySubjSend.data.code, 'EMPTY_SUBJECT');
  }

  // Reject when user has no saved email (Workspace B has empty email)
  const wsBDraft = await apiFetch(
    '/api/drafts',
    {
      method: 'POST',
      body: JSON.stringify({
        companyId: signoz._id,
        founderId,
        subject: 'Test Subject',
        body: 'Test Body',
      }),
    },
    tokenB
  );
  assert.equal(wsBDraft.status, 201);
  const missingEmailSend = await apiFetch(
    `/api/drafts/${wsBDraft.data.draft._id}/test-send`,
    {
      method: 'POST',
      body: JSON.stringify({ recipientEmail: 'rohan.test@example.com', confirmed: true }),
    },
    tokenB
  );
  assert.equal(missingEmailSend.status, 400);
  assert.equal(missingEmailSend.data.code, 'USER_EMAIL_MISSING');

  // Allow user's own saved email with Gmail compose URL + fallback mailto URL
  const okSend = await apiFetch(
    `/api/drafts/${draftId}/test-send`,
    {
      method: 'POST',
      body: JSON.stringify({ recipientEmail: 'rohan.test@example.com', confirmed: true, channel: 'gmail' }),
    },
    tokenA
  );
  assert.equal(okSend.status, 200);
  assert.equal(okSend.data.handoffRecorded, true);
  assert.equal(okSend.data.channel, 'gmail');
  assert.ok(okSend.data.gmailUrl.startsWith('https://mail.google.com/mail/?view=cm&fs=1&'));
  const gmailParsed = new URL(okSend.data.gmailUrl);
  assert.equal(gmailParsed.searchParams.get('to'), 'rohan.test@example.com');
  assert.equal(gmailParsed.searchParams.get('su'), gen.data.generated.subject);
  assert.equal(gmailParsed.searchParams.get('body'), gen.data.generated.body);
  assert.ok(okSend.data.mailtoUrl.startsWith('mailto:rohan.test%40example.com'));

  // Verify mailto fallback channel also works for user's own email
  const fallbackSend = await apiFetch(
    `/api/drafts/${draftId}/test-send`,
    {
      method: 'POST',
      body: JSON.stringify({ recipientEmail: 'rohan.test@example.com', confirmed: true, channel: 'mailto' }),
    },
    tokenA
  );
  assert.equal(fallbackSend.status, 200);
  assert.equal(fallbackSend.data.channel, 'mailto');

  // 9. Outreach pipeline update, archive, restore
  const listOutreach = await apiFetch('/api/outreach', {}, tokenA);
  assert.equal(listOutreach.status, 200);
  assert.equal(listOutreach.data.records.length, 1);
  const recId = listOutreach.data.records[0]._id;
  assert.equal(listOutreach.data.records[0].status, 'Test sent');

  const archiveRec = await apiFetch(
    `/api/outreach/${recId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isArchived: true, notes: 'Followed up cleanly' }),
    },
    tokenA
  );
  assert.equal(archiveRec.status, 200);
  assert.equal(archiveRec.data.record.isArchived, true);

  const restoreRec = await apiFetch(
    `/api/outreach/${recId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ restore: true }),
    },
    tokenA
  );
  assert.equal(restoreRec.status, 200);
  assert.equal(restoreRec.data.record.isArchived, false);
  assert.equal(restoreRec.data.record.status, 'Test sent');

  // 10. Dashboard live metrics match persisted records
  const dash = await apiFetch('/api/dashboard', {}, tokenA);
  assert.equal(dash.status, 200);
  assert.equal(dash.data.metrics.savedCompaniesCount, 1);
  assert.equal(dash.data.metrics.draftsCreatedCount, 1);
  assert.equal(dash.data.metrics.testSendsCount, 2);
});
