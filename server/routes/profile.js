import { Router } from 'express';
import multer from 'multer';
import validator from 'validator';
import CandidateProfile from '../models/CandidateProfile.js';
import ActivityLog from '../models/ActivityLog.js';
import { requireWorkspace } from '../middleware/workspaceAuth.js';
import { sensitiveActionLimiter } from '../middleware/rateLimiter.js';
import { parseResumeBuffer } from '../services/resumeParser.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const lower = (file.originalname || '').toLowerCase();
    const okMime =
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const okExt = lower.endsWith('.pdf') || lower.endsWith('.docx');
    if (okMime || okExt) {
      cb(null, true);
    } else {
      const err = new Error('Only PDF and DOCX resume files are supported.');
      err.statusCode = 400;
      cb(err);
    }
  },
});

function sanitizeStringArray(arr, max = 30) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const clean = String(item || '').trim().slice(0, 80);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
    if (out.length >= max) break;
  }
  return out;
}

router.get('/', requireWorkspace, async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean();
    if (!profile) {
      profile = await CandidateProfile.create({ workspaceId: req.workspaceId });
    }
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireWorkspace, async (req, res, next) => {
  try {
    const payload = req.body || {};
    const email = String(payload.email || '').trim().toLowerCase();
    if (email && !validator.isEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const update = {
      name: String(payload.name || '').trim().slice(0, 120),
      email,
      phone: String(payload.phone || '').trim().slice(0, 40),
      university: String(payload.university || '').trim().slice(0, 160),
      degree: String(payload.degree || '').trim().slice(0, 120),
      graduationYear: String(payload.graduationYear || '').trim().slice(0, 10),
      skills: sanitizeStringArray(payload.skills, 40),
      programmingLanguages: sanitizeStringArray(payload.programmingLanguages, 25),
      frameworks: sanitizeStringArray(payload.frameworks, 25),
      technologies: sanitizeStringArray(payload.technologies, 30),
      projects: Array.isArray(payload.projects)
        ? payload.projects
            .filter((p) => p && String(p.title || '').trim())
            .slice(0, 10)
            .map((p) => ({
              title: String(p.title).trim().slice(0, 120),
              description: String(p.description || '').trim().slice(0, 500),
              technologies: sanitizeStringArray(p.technologies, 12),
              link: String(p.link || '').trim().slice(0, 300),
            }))
        : [],
      workExperience: Array.isArray(payload.workExperience)
        ? payload.workExperience
            .filter((e) => e && String(e.company || '').trim() && String(e.role || '').trim())
            .slice(0, 10)
            .map((e) => ({
              company: String(e.company).trim().slice(0, 120),
              role: String(e.role).trim().slice(0, 120),
              duration: String(e.duration || '').trim().slice(0, 60),
              highlights: String(e.highlights || '').trim().slice(0, 500),
              isInternship: Boolean(e.isInternship),
            }))
        : [],
      internships: Array.isArray(payload.internships)
        ? payload.internships
            .filter((e) => e && String(e.company || '').trim() && String(e.role || '').trim())
            .slice(0, 10)
            .map((e) => ({
              company: String(e.company).trim().slice(0, 120),
              role: String(e.role).trim().slice(0, 120),
              duration: String(e.duration || '').trim().slice(0, 60),
              highlights: String(e.highlights || '').trim().slice(0, 500),
              isInternship: true,
            }))
        : [],
      achievements: sanitizeStringArray(payload.achievements, 15),
      interests: sanitizeStringArray(payload.interests, 20),
      preferredRoles: sanitizeStringArray(payload.preferredRoles, 15),
      preferredSectors: sanitizeStringArray(payload.preferredSectors, 15),
      preferredLocations: sanitizeStringArray(payload.preferredLocations, 15),
      intro: String(payload.intro || '').trim().slice(0, 800),
      onboardingCompleted:
        typeof payload.onboardingCompleted === 'boolean'
          ? payload.onboardingCompleted
          : Boolean(payload.name || (payload.skills || []).length),
    };

    if (payload.resumeMeta && payload.resumeMeta.fileName) {
      update.resumeMeta = {
        fileName: String(payload.resumeMeta.fileName).slice(0, 180),
        fileType: String(payload.resumeMeta.fileType || '').slice(0, 20),
        extractedAt: payload.resumeMeta.extractedAt || new Date(),
        extractionWarnings: sanitizeStringArray(payload.resumeMeta.extractionWarnings, 10),
      };
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { workspaceId: req.workspaceId },
      { $set: update },
      { new: true, upsert: true }
    );

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'profile_updated',
      entityType: 'CandidateProfile',
      entityId: String(profile._id),
      summary: `Updated candidate profile${profile.name ? ` for ${profile.name}` : ''}.`,
    });

    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/resume',
  sensitiveActionLimiter,
  requireWorkspace,
  upload.single('resume'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Please select a PDF or DOCX resume file to upload.' });
      }

      const result = await parseResumeBuffer(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      await ActivityLog.create({
        workspaceId: req.workspaceId,
        action: 'resume_parsed',
        entityType: 'CandidateProfile',
        summary: `Extracted resume fields from ${req.file.originalname} (${result.meta.fileType}).`,
      });

      res.json(result);
    } catch (err) {
      if (!err.statusCode && /Unsupported|Invalid/i.test(err.message)) {
        err.statusCode = 400;
      }
      next(err);
    }
  }
);

export default router;
