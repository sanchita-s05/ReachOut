const ALIAS_MAP = {
  js: 'javascript',
  ts: 'typescript',
  node: 'node.js',
  nodejs: 'node.js',
  reactjs: 'react',
  nextjs: 'next.js',
  golang: 'go',
  postgres: 'postgresql',
  k8s: 'kubernetes',
  ml: 'machine learning',
  ai: 'artificial intelligence',
  llm: 'llms',
  genai: 'generative ai',
  bengaluru: 'bengaluru',
  bangalore: 'bengaluru',
  'new delhi': 'delhi ncr',
  delhi: 'delhi ncr',
  gurugram: 'delhi ncr',
  noida: 'delhi ncr',
};

function normalizeToken(value) {
  const cleaned = String(value || '').trim().toLowerCase();
  return ALIAS_MAP[cleaned] || cleaned;
}

function toTokenSet(items = []) {
  return new Set(items.map(normalizeToken).filter(Boolean));
}

function collectCandidateSkillTokens(profile) {
  return toTokenSet([
    ...(profile?.skills || []),
    ...(profile?.programmingLanguages || []),
    ...(profile?.frameworks || []),
    ...(profile?.technologies || []),
  ]);
}

function scoreSkills(profile, company) {
  const candidateTokens = collectCandidateSkillTokens(profile);
  const companySignals = company.techSignals || [];
  if (candidateTokens.size === 0 || companySignals.length === 0) {
    return {
      score: 0,
      matched: [],
      missing: candidateTokens.size === 0 ? 'No candidate skills added yet.' : 'No company tech signals listed.',
    };
  }

  const matched = [];
  for (const sig of companySignals) {
    const normSig = normalizeToken(sig);
    for (const cand of candidateTokens) {
      if (cand === normSig || normSig.includes(cand) || cand.includes(normSig)) {
        matched.push(sig);
        break;
      }
    }
  }

  const uniqueMatched = [...new Set(matched)];
  // Meaningful match: matching 3+ distinct signals yields full 100 on the factor
  const denominator = Math.min(4, Math.max(2, companySignals.length));
  const score = Math.min(100, Math.round((uniqueMatched.length / denominator) * 100));

  return {
    score,
    matched: uniqueMatched,
    missing: uniqueMatched.length === 0 ? 'No direct overlap found between your listed skills and company tech signals.' : null,
  };
}

function scoreProjectsAndExperience(profile, company) {
  const projects = profile?.projects || [];
  const experiences = [...(profile?.workExperience || []), ...(profile?.internships || [])];

  if (projects.length === 0 && experiences.length === 0) {
    return {
      score: 0,
      matchedProjects: [],
      matchedExperiences: [],
      missing: 'No projects, internships, or work experience added to your profile yet.',
    };
  }

  const companyCorpus = [
    company.shortDescription,
    company.sector,
    ...(company.products || []),
    ...(company.techSignals || []),
  ]
    .join(' ')
    .toLowerCase();

  const companySignalTokens = toTokenSet([
    ...(company.techSignals || []),
    company.sector,
    ...(company.products || []),
  ]);

  const matchedProjects = [];
  for (const proj of projects) {
    const projTechs = toTokenSet(proj.technologies || []);
    const projText = `${proj.title} ${proj.description}`.toLowerCase();
    const techHit = [...projTechs].some((t) => companySignalTokens.has(t) || companyCorpus.includes(t));
    const sectorKeywords = company.sector.toLowerCase().split(/[\s&/]+/).filter((w) => w.length > 3);
    const domainHit = sectorKeywords.some((kw) => projText.includes(kw));
    if (techHit || domainHit) {
      matchedProjects.push(proj.title);
    }
  }

  const matchedExperiences = [];
  for (const exp of experiences) {
    const expText = `${exp.role} ${exp.company} ${exp.highlights}`.toLowerCase();
    const hit = [...companySignalTokens].some((t) => t.length > 2 && expText.includes(t));
    if (hit) {
      matchedExperiences.push(`${exp.role} at ${exp.company}`);
    }
  }

  let score = 20; // Baseline credit for having documented projects/experience
  score += Math.min(50, matchedProjects.length * 25);
  score += Math.min(30, matchedExperiences.length * 20);
  if (projects.length >= 2 && matchedProjects.length === 0) {
    score = Math.max(score, 25);
  }

  return {
    score: Math.min(100, score),
    matchedProjects,
    matchedExperiences,
    missing:
      matchedProjects.length === 0 && matchedExperiences.length === 0
        ? 'Your projects/experience do not directly mention this company’s domain or stack.'
        : null,
  };
}

function scoreRoleAlignment(profile, company) {
  const preferredRoles = profile?.preferredRoles || [];
  const companyRoles = company.relevantRoles || [];

  if (preferredRoles.length === 0) {
    return {
      score: 0,
      matchedRoles: [],
      missing: 'Add preferred roles in your profile to calculate role alignment.',
    };
  }

  const matchedRoles = [];
  for (const pref of preferredRoles) {
    const prefWords = pref.toLowerCase().split(/[\s/&,-]+/).filter((w) => w.length > 2);
    for (const cRole of companyRoles) {
      const cLower = cRole.toLowerCase();
      if (
        cLower.includes(pref.toLowerCase()) ||
        pref.toLowerCase().includes(cLower) ||
        prefWords.some((w) => cLower.includes(w))
      ) {
        matchedRoles.push(cRole);
      }
    }
  }

  const uniqueMatched = [...new Set(matchedRoles)];
  const score = uniqueMatched.length > 0 ? Math.min(100, 65 + uniqueMatched.length * 18) : 20;

  return {
    score,
    matchedRoles: uniqueMatched,
    missing: uniqueMatched.length === 0 ? 'Preferred roles did not directly match typical roles listed for this company.' : null,
  };
}

function scoreSectorInterest(profile, company) {
  const preferredSectors = profile?.preferredSectors || [];
  const interests = profile?.interests || [];
  const combined = [...preferredSectors, ...interests];

  if (combined.length === 0) {
    return {
      score: 0,
      matchedSector: null,
      missing: 'Add preferred sectors to personalize sector alignment.',
    };
  }

  const compSector = company.sector.toLowerCase();
  const compDesc = company.shortDescription.toLowerCase();

  for (const item of combined) {
    const norm = item.toLowerCase().trim();
    if (!norm) continue;
    if (compSector.includes(norm) || norm.includes(compSector) || compDesc.includes(norm)) {
      return { score: 100, matchedSector: company.sector, missing: null };
    }
    const words = norm.split(/[\s/&]+/).filter((w) => w.length > 3);
    if (words.some((w) => compSector.includes(w))) {
      return { score: 80, matchedSector: company.sector, missing: null };
    }
  }

  return {
    score: 15,
    matchedSector: null,
    missing: `Company sector (${company.sector}) is outside your selected sector preferences.`,
  };
}

function scoreLocation(profile, company) {
  const preferredLocations = profile?.preferredLocations || [];
  if (preferredLocations.length === 0) {
    return {
      score: 0,
      matchedLocation: null,
      missing: 'Add preferred locations (e.g., Bengaluru, Mumbai, Remote) in your profile.',
    };
  }

  const compLocs = [company.headquarters, ...(company.locations || [])].map(normalizeToken);
  for (const pref of preferredLocations) {
    const normPref = normalizeToken(pref);
    if (normPref === 'remote' || normPref === 'anywhere' || normPref === 'india') {
      return { score: 85, matchedLocation: company.headquarters, missing: null };
    }
    if (compLocs.some((loc) => loc.includes(normPref) || normPref.includes(loc))) {
      return { score: 100, matchedLocation: company.headquarters, missing: null };
    }
  }

  return {
    score: 20,
    matchedLocation: null,
    missing: `Company is based in ${company.headquarters}, outside your preferred locations.`,
  };
}

export function calculateMatch(profile, company) {
  const hasProfile =
    profile &&
    (collectCandidateSkillTokens(profile).size > 0 ||
      (profile.preferredRoles || []).length > 0 ||
      (profile.preferredSectors || []).length > 0 ||
      (profile.projects || []).length > 0);

  if (!hasProfile) {
    return {
      overallScore: 0,
      confidenceTier: 'Low (no profile data)',
      factors: {
        skills: { weight: 30, score: 0 },
        projectsExperience: { weight: 25, score: 0 },
        role: { weight: 20, score: 0 },
        sector: { weight: 15, score: 0 },
        location: { weight: 10, score: 0 },
      },
      positiveSignals: [],
      missingInformation: [
        'Complete your candidate profile or upload a resume to compute personalized match scores.',
      ],
      explanation: 'Profile incomplete — add skills, projects, and preferences to evaluate alignment.',
      matchedSkills: [],
      matchedProjects: [],
      matchedRoles: [],
    };
  }

  const skillsRes = scoreSkills(profile, company);
  const projRes = scoreProjectsAndExperience(profile, company);
  const roleRes = scoreRoleAlignment(profile, company);
  const sectorRes = scoreSectorInterest(profile, company);
  const locRes = scoreLocation(profile, company);

  const overallScore = Math.round(
    skillsRes.score * 0.3 +
      projRes.score * 0.25 +
      roleRes.score * 0.2 +
      sectorRes.score * 0.15 +
      locRes.score * 0.1
  );

  const positiveSignals = [];
  if (skillsRes.matched.length > 0) {
    positiveSignals.push(
      `Skills overlap (${skillsRes.matched.slice(0, 4).join(', ')}) aligns with ${company.name}'s recorded stack.`
    );
  }
  if (projRes.matchedProjects.length > 0) {
    positiveSignals.push(
      `Project experience (${projRes.matchedProjects.slice(0, 2).join(', ')}) relates to ${company.sector} / ${company.techSignals.slice(0, 2).join(', ')}.`
    );
  }
  if (projRes.matchedExperiences.length > 0) {
    positiveSignals.push(
      `Prior experience (${projRes.matchedExperiences[0]}) demonstrates relevant execution.`
    );
  }
  if (roleRes.matchedRoles.length > 0) {
    positiveSignals.push(`Target role aligns with ${roleRes.matchedRoles.slice(0, 2).join(' / ')}.`);
  }
  if (sectorRes.matchedSector) {
    positiveSignals.push(`Matches your interest in ${sectorRes.matchedSector}.`);
  }
  if (locRes.matchedLocation) {
    positiveSignals.push(`Location matches ${locRes.matchedLocation}.`);
  }

  const missingInformation = [
    skillsRes.missing,
    projRes.missing,
    roleRes.missing,
    sectorRes.missing,
    locRes.missing,
  ].filter(Boolean);

  const filledDimensions = [
    collectCandidateSkillTokens(profile).size > 0,
    (profile.projects?.length || 0) + (profile.workExperience?.length || 0) + (profile.internships?.length || 0) > 0,
    (profile.preferredRoles?.length || 0) > 0,
    (profile.preferredSectors?.length || 0) > 0,
    (profile.preferredLocations?.length || 0) > 0,
  ].filter(Boolean).length;

  const confidenceTier =
    filledDimensions >= 4 ? 'High' : filledDimensions >= 2 ? 'Moderate' : 'Low (incomplete profile)';

  let explanation = '';
  if (positiveSignals.length >= 2) {
    explanation = `${overallScore >= 70 ? 'Strong' : 'Relevant'} match: ${positiveSignals[0]} ${positiveSignals[1]}`;
  } else if (positiveSignals.length === 1) {
    explanation = `Partial match: ${positiveSignals[0]}`;
  } else {
    explanation = `Low direct overlap based on current profile data; add relevant skills or projects to improve confidence.`;
  }

  return {
    overallScore,
    confidenceTier,
    factors: {
      skills: { weight: 30, score: skillsRes.score },
      projectsExperience: { weight: 25, score: projRes.score },
      role: { weight: 20, score: roleRes.score },
      sector: { weight: 15, score: sectorRes.score },
      location: { weight: 10, score: locRes.score },
    },
    positiveSignals,
    missingInformation,
    explanation,
    matchedSkills: skillsRes.matched,
    matchedProjects: projRes.matchedProjects,
    matchedRoles: roleRes.matchedRoles,
  };
}

export function buildWhyReachOut(profile, company, founder, match) {
  const parts = [];
  const candidateName = profile?.name || 'You';
  const matchedSkills = match?.matchedSkills || [];
  const matchedProjects = match?.matchedProjects || [];
  const productFocus = (company.products || [])[0] || company.shortDescription;

  if (matchedSkills.length > 0) {
    parts.push(
      `Your background in ${matchedSkills.slice(0, 3).join(', ')} maps directly to ${company.name}'s engineering focus around ${productFocus}.`
    );
  } else {
    parts.push(
      `${company.name} operates in ${company.sector} (${company.headquarters}) with a product focus on ${productFocus}.`
    );
  }

  if (matchedProjects.length > 0) {
    parts.push(
      `Your project "${matchedProjects[0]}" provides concrete proof of work to discuss rather than a generic resume pitch.`
    );
  } else if ((profile?.internships?.length || 0) > 0) {
    const intern = profile.internships[0];
    parts.push(`Your experience as ${intern.role} at ${intern.company} gives practical context to share.`);
  }

  if (founder) {
    parts.push(
      `Reaching out to ${founder.name} (${founder.role}) makes sense because early-stage and product-led founders evaluate high-ownership builders directly.`
    );
  }

  return {
    summary: parts.join(' '),
    candidateAnchor:
      matchedSkills.length > 0
        ? `Skills: ${matchedSkills.slice(0, 3).join(', ')}`
        : profile?.degree || 'Candidate profile',
    companyAnchor: `${company.name} — ${productFocus}`,
    founderAnchor: founder ? `${founder.name}, ${founder.role}` : 'Leadership team',
  };
}
