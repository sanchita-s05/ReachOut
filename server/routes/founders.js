import { Router } from 'express';
import mongoose from 'mongoose';
import validator from 'validator';
import Founder from '../models/Founder.js';
import Company from '../models/Company.js';
import CandidateProfile from '../models/CandidateProfile.js';
import ActivityLog from '../models/ActivityLog.js';
import { optionalWorkspace, requireWorkspace } from '../middleware/workspaceAuth.js';
import { sensitiveActionLimiter } from '../middleware/rateLimiter.js';
import { buildWhyReachOut, calculateMatch } from '../services/matchingEngine.js';
import { checkDomainMx } from '../services/emailVerifier.js';

const router = Router();

router.get('/:idOrSlug', optionalWorkspace, async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const founder = await Founder.findOne(query).lean();
    if (!founder) return res.status(404).json({ error: 'Founder not found.' });
    if (founder.workspaceId && String(founder.workspaceId) !== String(req.workspaceId || '')) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const [company, otherFounders, profile] = await Promise.all([
      Company.findById(founder.companyId).lean(),
      Founder.find({ companyId: founder.companyId, _id: { $ne: founder._id } }).lean(),
      req.workspaceId ? CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean() : null,
    ]);

    const match = company ? calculateMatch(profile, company) : null;
    const whyReachOut = company ? buildWhyReachOut(profile, company, founder, match) : null;

    res.json({ founder, company, otherFounders, match, whyReachOut });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireWorkspace, async (req, res, next) => {
  try {
    const { companyId, name, role, background = '', publicInfo = '', publicProfileUrl = '', publicEmail = '' } = req.body || {};
    if (!companyId || !name || !role) {
      return res.status(400).json({ error: 'companyId, founder name, and role are required.' });
    }
    const company = await Company.findById(companyId).lean();
    if (!company) return res.status(404).json({ error: 'Company not found.' });

    if (publicEmail && !validator.isEmail(publicEmail)) {
      return res.status(400).json({ error: 'Invalid email syntax.' });
    }

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const founder = await Founder.create({
      companyId: company._id,
      name: String(name).trim(),
      slug,
      role: String(role).trim(),
      background: String(background).trim(),
      publicInfo: String(publicInfo).trim(),
      publicProfileUrl: String(publicProfileUrl).trim(),
      publicEmail: String(publicEmail).trim().toLowerCase(),
      emailStatus: publicEmail ? 'User-provided' : 'Unavailable',
      emailConfidenceNotes: publicEmail
        ? 'Email provided manually by workspace user; not independently verified.'
        : 'No email provided.',
      sourceUrls: [{ label: 'Workspace Entry', url: company.website }],
      confidenceLevel: 'Publicly listed but not independently verified',
      lastResearchedDate: new Date().toISOString().slice(0, 10),
      isUserAdded: true,
      workspaceId: req.workspaceId,
    });

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'founder_added',
      entityType: 'Founder',
      entityId: String(founder._id),
      summary: `Added founder ${founder.name} (${founder.role}) for ${company.name}.`,
    });

    res.status(201).json({ founder });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/check-domain', sensitiveActionLimiter, requireWorkspace, async (req, res, next) => {
  try {
    const founder = await Founder.findById(req.params.id);
    if (!founder) return res.status(404).json({ error: 'Founder not found.' });

    const company = await Company.findById(founder.companyId).lean();
    const target = founder.publicEmail || company?.domain;
    if (!target) {
      return res.status(400).json({ error: 'No domain or email available to validate.' });
    }

    const result = await checkDomainMx(target);
    if (founder.isUserAdded && String(founder.workspaceId) === String(req.workspaceId)) {
      founder.mxChecked = true;
      founder.mxValid = result.mxValid;
      founder.mxCheckedAt = new Date();
      await founder.save();
    }

    res.json({
      founderId: founder._id,
      checkedTarget: target,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
