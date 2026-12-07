import { calculateMatch } from './matchingEngine.js';

function countWords(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function firstNameOf(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/);
  return parts[0] || 'there';
}

function trimSentence(str, maxLen = 115) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '');
}

/**
 * Context-aware deterministic email generator.
 * Designed with a modular provider pattern so a future LLM provider can be
 * swapped in without changing route or UI contracts.
 */
export async function generateOutreachEmail({
  profile,
  company,
  founder,
  targetRole,
  tone = 'Builder-to-Founder',
  selectedSkills = [],
  selectedProjectTitle = '',
  variantIndex = 0,
}) {
  const match = calculateMatch(profile, company);
  const founderFirst = firstNameOf(founder?.name);
  const candidateName = profile?.name?.trim() || 'An early-career builder';
  const roleLabel = targetRole?.trim() || (profile?.preferredRoles || [])[0] || (company.relevantRoles || [])[0] || 'engineering / product intern';

  const allCandidateSkills = [
    ...selectedSkills,
    ...(match.matchedSkills || []),
    ...(profile?.skills || []),
    ...(profile?.programmingLanguages || []),
    ...(profile?.frameworks || []),
  ];
  const uniqueSkills = [...new Set(allCandidateSkills.filter(Boolean))];
  const focusSkills = (match.matchedSkills?.length ? match.matchedSkills : uniqueSkills).slice(0, 3);

  const chosenProject =
    (profile?.projects || []).find((p) => p.title === selectedProjectTitle) ||
    (profile?.projects || []).find((p) => (match.matchedProjects || []).includes(p.title)) ||
    (profile?.projects || [])[0];

  const chosenExp = (profile?.internships || [])[0] || (profile?.workExperience || [])[0];
  const primaryProduct = (company.products || [])[0] || company.shortDescription;
  const primaryTech = (company.techSignals || []).slice(0, 2);

  // Track exact evidence used so the UI can show factual attribution
  const evidenceUsed = [];
  const candidateFactsUsed = [];
  const companyFactsUsed = [];

  if (profile?.university || profile?.degree) {
    candidateFactsUsed.push(
      [profile.degree, profile.university, profile.graduationYear ? `'${profile.graduationYear.slice(-2)}` : '']
        .filter(Boolean)
        .join(' · ')
    );
  }
  if (focusSkills.length > 0) {
    candidateFactsUsed.push(`Skills: ${focusSkills.join(', ')}`);
  }
  if (chosenProject) {
    candidateFactsUsed.push(`Project: ${chosenProject.title}`);
  } else if (chosenExp) {
    candidateFactsUsed.push(`Experience: ${chosenExp.role} at ${chosenExp.company}`);
  }

  companyFactsUsed.push(`Product: ${primaryProduct}`);
  if (primaryTech.length > 0) {
    companyFactsUsed.push(`Tech signals: ${primaryTech.join(', ')}`);
  }
  if (founder?.name) {
    companyFactsUsed.push(`Founder: ${founder.name} (${founder.role})`);
  }

  if (match.matchedSkills.length > 0) {
    evidenceUsed.push(
      `Your listed skill${match.matchedSkills.length > 1 ? 's' : ''} (${match.matchedSkills.slice(0, 3).join(', ')}) match${match.matchedSkills.length === 1 ? 'es' : ''} ${company.name}'s recorded engineering signals.`
    );
  }
  if (chosenProject) {
    evidenceUsed.push(
      `Your project "${chosenProject.title}" provides concrete proof of work relevant to ${company.name}.`
    );
  }
  if (company.sourceUrls?.[0]?.url) {
    evidenceUsed.push(`Company context verified from ${company.sourceUrls[0].label} (${company.sourceUrls[0].url}).`);
  }

  // Construct concise, authentic 80-130 word email without fluff or clichés
  const introLine = (() => {
    const edu = [profile?.degree, profile?.university].filter(Boolean).join(' student at ');
    if (edu) return `I'm ${candidateName}, a ${edu}.`;
    if (profile?.intro) return `I'm ${candidateName} — ${trimSentence(profile.intro, 85)}.`;
    return `I'm ${candidateName}, an early-career builder following ${company.name}'s work in ${company.sector}.`;
  })();

  const companyHook = (() => {
    const variant = variantIndex % 3;
    if (variant === 0) {
      return primaryTech.length > 0
        ? `I've been studying how ${company.name} builds ${trimSentence(primaryProduct, 65)} using ${primaryTech.join(' and ')}.`
        : `I've been following how ${company.name} is building ${trimSentence(primaryProduct, 75)}.`;
    }
    if (variant === 1) {
      return `What stood out about ${company.name} is your focus on ${trimSentence(primaryProduct, 70)} in ${company.sector}.`;
    }
    return founder?.background
      ? `Following ${company.name}'s work on ${trimSentence(primaryProduct, 65)} stood out to me given your focus on ${company.sector}.`
      : `I've been looking closely at ${company.name}'s work on ${trimSentence(primaryProduct, 70)}.`;
  })();

  const proofLine = (() => {
    if (chosenProject) {
      const techNote = chosenProject.technologies?.length
        ? ` using ${chosenProject.technologies.slice(0, 3).join(', ')}`
        : focusSkills.length
          ? ` with ${focusSkills.slice(0, 2).join(' and ')}`
          : '';
      const desc = chosenProject.description ? ` — ${trimSentence(chosenProject.description, 75)}` : '';
      return `Recently, I built ${chosenProject.title}${techNote}${desc}.`;
    }
    if (chosenExp) {
      const highlight = chosenExp.highlights ? ` focused on ${trimSentence(chosenExp.highlights, 70)}` : '';
      return `Previously, I worked as ${chosenExp.role} at ${chosenExp.company}${highlight}.`;
    }
    if (focusSkills.length > 0) {
      return `I work primarily with ${focusSkills.join(', ')} and enjoy shipping practical systems end to end.`;
    }
    return `I'm keen to contribute hands-on to real product and engineering problems in ${company.sector}.`;
  })();

  const askLine = (() => {
    if (tone === 'Concise & Direct') {
      return `I'm exploring ${roleLabel} opportunities at ${company.name}. If your team has room for someone who ships fast, could I share a short note or portfolio link?`;
    }
    if (tone === 'Warm & Curious') {
      return `I'd appreciate the chance to contribute as a ${roleLabel} at ${company.name}. Would you be open to a brief 10-minute chat or pointing me to the right person on your team?`;
    }
    return `I'd love to explore how I could contribute to ${company.name} as a ${roleLabel}. Would you be open to a brief 10-minute call next week, or should I connect with someone on your engineering team?`;
  })();

  const subjectVariants = [
    focusSkills.length > 0
      ? `${roleLabel} — ${focusSkills.slice(0, 2).join(' / ')} builder interested in ${company.name}`
      : `${roleLabel} inquiry — ${candidateName} x ${company.name}`,
    chosenProject
      ? `${chosenProject.title} & ${company.name}'s ${trimSentence(primaryProduct, 35)}`
      : `Reaching out re: ${roleLabel} at ${company.name}`,
    `${candidateName} — ${roleLabel} at ${company.name}`,
  ];

  const subject = subjectVariants[variantIndex % subjectVariants.length];
  const body = [
    `Hi ${founderFirst},`,
    '',
    `${companyHook} ${introLine}`,
    '',
    `${proofLine}`,
    '',
    `${askLine}`,
    '',
    `Best,`,
    `${candidateName}`,
  ].join('\n');

  return {
    subject,
    body,
    wordCount: countWords(body),
    generationMethod: 'Deterministic evidence-backed composer (no external LLM)',
    evidenceUsed,
    candidateFactsUsed,
    companyFactsUsed,
  };
}
