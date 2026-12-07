import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMatch, buildWhyReachOut } from '../services/matchingEngine.js';

const sampleCompany = {
  name: 'SigNoz',
  shortDescription: 'Open-source OpenTelemetry observability platform built with ClickHouse, Go, and React.',
  sector: 'Developer Tools',
  headquarters: 'Bengaluru',
  locations: ['Bengaluru', 'Remote (India)'],
  products: ['SigNoz Open-Source APM'],
  techSignals: ['Go', 'React', 'TypeScript', 'ClickHouse', 'OpenTelemetry', 'Docker'],
  relevantRoles: ['Full Stack Intern', 'Backend Engineer (Go)', 'Frontend Engineer (React)'],
};

test('calculateMatch gives low score and clear prompt for incomplete profile', () => {
  const res = calculateMatch({}, sampleCompany);
  assert.equal(res.overallScore, 0);
  assert.match(res.confidenceTier, /Low/);
  assert.ok(res.missingInformation.length > 0);
});

test('calculateMatch differentiates strong alignment vs weak alignment', () => {
  const strongProfile = {
    name: 'Aarav',
    skills: ['React', 'TypeScript', 'Go', 'Docker'],
    projects: [
      {
        title: 'TraceLite APM',
        description: 'Built an OpenTelemetry trace viewer with Go and React.',
        technologies: ['Go', 'React', 'OpenTelemetry'],
      },
    ],
    preferredRoles: ['Full Stack Intern'],
    preferredSectors: ['Developer Tools'],
    preferredLocations: ['Bengaluru'],
  };

  const weakProfile = {
    name: 'Riya',
    skills: ['Figma', 'Photoshop'],
    projects: [
      {
        title: 'Bakery Brand Identity',
        description: 'Packaging and illustration design.',
        technologies: ['Figma'],
      },
    ],
    preferredRoles: ['UI/UX Designer'],
    preferredSectors: ['Consumer Technology'],
    preferredLocations: ['Mumbai'],
  };

  const strongMatch = calculateMatch(strongProfile, sampleCompany);
  const weakMatch = calculateMatch(weakProfile, sampleCompany);

  assert.ok(strongMatch.overallScore >= 80, `Expected >= 80, got ${strongMatch.overallScore}`);
  assert.ok(weakMatch.overallScore <= 35, `Expected <= 35, got ${weakMatch.overallScore}`);
  assert.equal(strongMatch.confidenceTier, 'High');
  assert.ok(strongMatch.matchedSkills.includes('Go'));
  assert.ok(strongMatch.matchedSkills.includes('React'));
  assert.ok(strongMatch.positiveSignals.length >= 3);
});

test('buildWhyReachOut connects candidate anchor, company work, and founder', () => {
  const profile = {
    name: 'Aarav',
    skills: ['React', 'Go'],
    projects: [{ title: 'TraceLite', description: 'OpenTelemetry viewer', technologies: ['Go'] }],
  };
  const founder = { name: 'Pranay Prateek', role: 'Co-founder & CEO' };
  const match = calculateMatch(profile, sampleCompany);
  const why = buildWhyReachOut(profile, sampleCompany, founder, match);

  assert.ok(why.summary.includes('SigNoz'));
  assert.ok(why.summary.includes('Pranay Prateek'));
  assert.ok(why.summary.includes('TraceLite'));
});
