import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import validator from 'validator';

const LANGUAGE_CATALOG = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Golang', 'Rust', 'C++', 'C#', 'C',
  'Ruby', 'PHP', 'Haskell', 'PureScript', 'Kotlin', 'Swift', 'SQL', 'HTML', 'CSS', 'Dart', 'Scala',
];

const FRAMEWORK_CATALOG = [
  'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'Express.js', 'NestJS', 'Django',
  'Flask', 'FastAPI', 'Spring Boot', 'Ruby on Rails', 'Tailwind CSS', 'Redux', 'GraphQL', 'Electron',
  'Flutter', 'React Native', 'Svelte', 'PyTorch', 'TensorFlow', 'LangChain', 'vLLM', 'SGLang',
];

const TECH_CATALOG = [
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'ClickHouse', 'Kafka', 'Docker', 'Kubernetes',
  'AWS', 'GCP', 'Azure', 'Terraform', 'Git', 'GitHub Actions', 'CI/CD', 'OpenTelemetry',
  'REST API', 'Microservices', 'Linux', 'WebSockets', 'Machine Learning', 'Deep Learning',
  'NLP', 'LLMs', 'Computer Vision', 'System Design', 'Figma', 'Product Management',
  'Data Analysis', 'SQL', 'NoSQL', 'Prisma', 'Mongoose', 'Vercel', 'Firebase',
];

function uniqueClean(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

function matchCatalog(text, catalog) {
  const lower = text.toLowerCase();
  const found = [];
  for (const term of catalog) {
    const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match whole token or punctuation-bounded token (e.g. C++, Node.js)
    const pattern = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
    if (pattern.test(lower)) {
      found.push(term === 'Golang' ? 'Go' : term === 'Express.js' ? 'Express' : term);
    }
  }
  return uniqueClean(found);
}

function splitSections(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const headings = {
    summary: /^(summary|profile|about|objective|professional summary)$/i,
    education: /^(education|academic background|academics|qualifications)$/i,
    skills: /^(skills|technical skills|core competencies|tech stack|technologies)$/i,
    projects: /^(projects|personal projects|academic projects|key projects)$/i,
    experience: /^(experience|work experience|employment|professional experience|internships)$/i,
    achievements: /^(achievements|awards|honors|honours|accomplishments|certifications)$/i,
    interests: /^(interests|areas of interest|hobbies)$/i,
  };

  const sections = { header: [] };
  let current = 'header';

  for (const line of lines) {
    const cleanHeading = line.replace(/[:\-–—|]+$/, '').trim();
    let matchedKey = null;
    for (const [key, regex] of Object.entries(headings)) {
      if (regex.test(cleanHeading)) {
        matchedKey = key;
        break;
      }
    }
    if (matchedKey) {
      current = matchedKey;
      if (!sections[current]) sections[current] = [];
    } else {
      if (!sections[current]) sections[current] = [];
      sections[current].push(line);
    }
  }

  return { lines, sections };
}

function extractName(headerLines) {
  for (const line of headerLines.slice(0, 5)) {
    if (/@|http|www\.|\+?\d{8,}|linkedin|github|portfolio|resume|curriculum vitae/i.test(line)) {
      continue;
    }
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && /^[A-Za-z.\s'-]+$/.test(line)) {
      return line;
    }
  }
  return '';
}

function extractEmail(text) {
  const matches = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  for (const candidate of matches) {
    if (validator.isEmail(candidate)) return candidate.toLowerCase();
  }
  return '';
}

function extractPhone(text) {
  const match = text.match(/(?:\+?91[\s-]?)?[6-9]\d{9}|\+?\d{1,3}[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  return match ? match[0].trim() : '';
}

function extractEducation(educationLines, fullText) {
  const pool = educationLines?.length ? educationLines.join(' \n ') : fullText;
  const lines = pool.split('\n').map((l) => l.trim()).filter(Boolean);

  let university = '';
  let degree = '';
  let graduationYear = '';

  const uniRegex = /(IIT|NIT|IIIT|BITS|VIT|SRM|Manipal|DTU|NSUT|Jadavpur|Anna University|Delhi University|University|Institute of Technology|Institute|College|Academy|School of)[^,\n|]*/i;
  const degreeRegex = /(B\.?\s?Tech|B\.?\s?E\.?|B\.?\s?Sc|B\.?\s?C\.?\s?A\.?|B\.?\s?Des|M\.?\s?Tech|M\.?\s?S\.?|M\.?\s?C\.?\s?A\.?|M\.?\s?B\.?\s?A\.?|Bachelor[^,\n]*|Master[^,\n]*)/i;
  const yearRegex = /\b(202[0-9]|2030)\b/g;

  for (const line of lines) {
    if (!university) {
      const u = line.match(uniRegex);
      if (u) university = u[0].trim();
    }
    if (!degree) {
      const d = line.match(degreeRegex);
      if (d) degree = d[0].trim();
    }
  }

  const years = [...pool.matchAll(yearRegex)].map((m) => Number(m[1]));
  if (years.length) {
    graduationYear = String(Math.max(...years));
  }

  return { university, degree, graduationYear };
}

function extractProjects(projectLines) {
  if (!projectLines?.length) return [];
  const projects = [];
  let current = null;

  for (const line of projectLines) {
    const isBullet = /^[•\-–*▪]/.test(line);
    const urlMatch = line.match(/https?:\/\/\S+/i);
    if (!isBullet && line.length <= 90 && (!current || current.description.length > 0)) {
      if (current) projects.push(current);
      const cleanTitle = line.replace(/https?:\/\/\S+/gi, '').replace(/[|•\-–]+$/, '').trim();
      const parts = cleanTitle.split(/\s*[|—–-]\s*/);
      current = {
        title: parts[0]?.trim() || cleanTitle,
        description: '',
        technologies: matchCatalog(line, [...LANGUAGE_CATALOG, ...FRAMEWORK_CATALOG, ...TECH_CATALOG]),
        link: urlMatch ? urlMatch[0] : '',
      };
    } else if (current) {
      const cleaned = line.replace(/^[•\-–*▪]\s*/, '').trim();
      current.description = current.description ? `${current.description} ${cleaned}` : cleaned;
      if (urlMatch && !current.link) current.link = urlMatch[0];
      current.technologies = uniqueClean([
        ...current.technologies,
        ...matchCatalog(cleaned, [...LANGUAGE_CATALOG, ...FRAMEWORK_CATALOG, ...TECH_CATALOG]),
      ]);
    }
  }

  if (current) projects.push(current);
  return projects.slice(0, 6);
}

function extractExperience(expLines) {
  if (!expLines?.length) return { workExperience: [], internships: [] };
  const items = [];
  let current = null;

  const datePattern = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})\s*[-–to]+\s*(Present|Current|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})/i;

  for (const line of expLines) {
    const isBullet = /^[•\-–*▪]/.test(line);
    const hasDate = datePattern.test(line);
    if (!isBullet && (hasDate || line.includes('|') || line.includes(' at ') || line.length < 75)) {
      if (current) items.push(current);
      const durationMatch = line.match(datePattern);
      const duration = durationMatch ? durationMatch[0] : '';
      const base = line.replace(datePattern, '').replace(/[|•]+/g, ' | ').trim();
      const [first, second] = base.split(/\s*\|\s*|\s+at\s+/i);
      const isIntern = /intern/i.test(line);
      current = {
        role: (first || 'Contributor').trim(),
        company: (second || first || 'Organization').trim(),
        duration,
        highlights: '',
        isInternship: isIntern,
      };
    } else if (current) {
      const cleaned = line.replace(/^[•\-–*▪]\s*/, '').trim();
      current.highlights = current.highlights ? `${current.highlights} ${cleaned}` : cleaned;
    }
  }
  if (current) items.push(current);

  const internships = items.filter((i) => i.isInternship).slice(0, 5);
  const workExperience = items.filter((i) => !i.isInternship).slice(0, 5);
  return { workExperience, internships };
}

function extractSkillTokens(skillLines, fullText) {
  const languages = matchCatalog(fullText, LANGUAGE_CATALOG);
  const frameworks = matchCatalog(fullText, FRAMEWORK_CATALOG);
  const technologies = matchCatalog(fullText, TECH_CATALOG);

  const extraSkills = [];
  for (const line of skillLines || []) {
    const cleaned = line.replace(/^[A-Za-z\s/&]+:\s*/, '');
    for (const part of cleaned.split(/[,|•/]+/)) {
      const token = part.trim();
      if (token.length >= 2 && token.length <= 32) {
        extraSkills.push(token);
      }
    }
  }

  const skills = uniqueClean([...languages, ...frameworks, ...technologies, ...extraSkills]).slice(0, 28);
  return { skills, programmingLanguages: languages, frameworks, technologies };
}

export async function parseResumeBuffer(buffer, originalName, mimeType) {
  const warnings = [];
  let rawText = '';
  const lowerName = (originalName || '').toLowerCase();

  const isPdf = mimeType === 'application/pdf' || lowerName.endsWith('.pdf');
  const isDocx =
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerName.endsWith('.docx');

  if (!isPdf && !isDocx) {
    throw new Error('Unsupported file format. Please upload a PDF or DOCX resume.');
  }

  // Basic magic byte verification
  if (isPdf && buffer.subarray(0, 4).toString('utf8') !== '%PDF') {
    throw new Error('Invalid PDF file header. Please upload a valid PDF document.');
  }
  if (isDocx && !(buffer[0] === 0x50 && buffer[1] === 0x4b)) {
    throw new Error('Invalid DOCX file header. Please upload a valid .docx document.');
  }

  if (isPdf) {
    const parsed = await pdfParse(buffer);
    rawText = parsed.text || '';
  } else {
    const parsed = await mammoth.extractRawText({ buffer });
    rawText = parsed.value || '';
  }

  if (!rawText || rawText.trim().length < 40) {
    warnings.push(
      'Very little selectable text was detected (this can happen with scanned or image-only PDFs). Please fill or correct fields manually below.'
    );
  }

  const { sections } = splitSections(rawText);
  const name = extractName(sections.header || []);
  const email = extractEmail(rawText);
  const phone = extractPhone(rawText);
  const { university, degree, graduationYear } = extractEducation(sections.education, rawText);
  const { skills, programmingLanguages, frameworks, technologies } = extractSkillTokens(
    sections.skills,
    rawText
  );
  const projects = extractProjects(sections.projects);
  const { workExperience, internships } = extractExperience(sections.experience);
  const achievements = (sections.achievements || [])
    .map((l) => l.replace(/^[•\-–*▪]\s*/, '').trim())
    .filter((l) => l.length > 6)
    .slice(0, 6);
  const interests = uniqueClean(
    (sections.interests || [])
      .join(', ')
      .split(/[,|•]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2 && s.length < 35)
  ).slice(0, 8);

  const intro = (sections.summary || []).join(' ').slice(0, 420);

  if (!name) warnings.push('Could not reliably detect full name; please verify.');
  if (!email) warnings.push('No email address detected in resume; add yours if you want to send test previews.');
  if (skills.length === 0) warnings.push('No technical skills matched; add skills to improve startup matching.');

  return {
    extracted: {
      name,
      email,
      phone,
      university,
      degree,
      graduationYear,
      skills,
      programmingLanguages,
      frameworks,
      technologies,
      projects,
      workExperience,
      internships,
      achievements,
      interests,
      intro,
    },
    meta: {
      fileName: originalName,
      fileType: isPdf ? 'PDF' : 'DOCX',
      extractedAt: new Date(),
      extractionWarnings: warnings,
    },
  };
}
