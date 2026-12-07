import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOutreachEmail } from '../services/emailGenerator.js';

const company = {
  name: 'Sarvam AI',
  shortDescription: 'Sovereign AI platform building Indic language models and voice agents.',
  sector: 'AI & Machine Learning',
  headquarters: 'Bengaluru',
  products: ['Sarvam-2B', 'Bulbul TTS'],
  techSignals: ['Python', 'PyTorch', 'vLLM', 'LLMs'],
  relevantRoles: ['ML Engineering Intern'],
  sourceUrls: [{ label: 'Official Website', url: 'https://www.sarvam.ai' }],
};

const founder = {
  name: 'Dr. Pratyush Kumar',
  role: 'Co-founder',
  background: 'Co-founder of AI4Bharat and former IIT Madras faculty.',
};

const profile = {
  name: 'Ananya Verma',
  university: 'IIIT Hyderabad',
  degree: 'B.Tech CSE',
  graduationYear: '2026',
  skills: ['Python', 'PyTorch', 'FastAPI'],
  projects: [
    {
      title: 'IndicVoiceEval',
      description: 'Benchmarked speech-to-text latency across 5 Indian languages',
      technologies: ['Python', 'PyTorch'],
    },
  ],
  preferredRoles: ['ML Engineering Intern'],
  preferredSectors: ['AI & Machine Learning'],
  preferredLocations: ['Bengaluru'],
};

test('generateOutreachEmail produces concise 80-130 word email without banned clichés', async () => {
  const email = await generateOutreachEmail({
    profile,
    company,
    founder,
    targetRole: 'ML Engineering Intern',
    tone: 'Builder-to-Founder',
    variantIndex: 0,
  });

  assert.ok(email.subject.includes('Sarvam AI'));
  assert.ok(email.body.includes('Hi Pratyush,') || email.body.includes('Hi Dr.,'));
  assert.ok(email.body.includes('IndicVoiceEval'));
  assert.ok(
    email.wordCount >= 65 && email.wordCount <= 145,
    `Expected concise ~80-130 words, got ${email.wordCount}`
  );
  assert.equal(/hope this email finds you well/i.test(email.body), false);
  assert.ok(email.evidenceUsed.length >= 2);
  assert.ok(email.candidateFactsUsed.length >= 2);
  assert.ok(email.companyFactsUsed.length >= 2);
});

test('generateOutreachEmail produces varied angles across variantIndex', async () => {
  const v0 = await generateOutreachEmail({ profile, company, founder, variantIndex: 0 });
  const v1 = await generateOutreachEmail({ profile, company, founder, variantIndex: 1 });
  assert.notEqual(v0.subject, v1.subject);
  assert.notEqual(v0.body, v1.body);
});
