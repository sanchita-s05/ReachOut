import { Router } from 'express';
import validator from 'validator';
import EmailDraft from '../models/EmailDraft.js';
import OutreachRecord from '../models/OutreachRecord.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import Founder from '../models/Founder.js';
import ActivityLog from '../models/ActivityLog.js';
import { requireWorkspace } from '../middleware/workspaceAuth.js';
import { sensitiveActionLimiter } from '../middleware/rateLimiter.js';
import { generateOutreachEmail } from '../services/emailGenerator.js';

const router = Router();

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

router.get('/', requireWorkspace, async (req, res, next) => {
  try {
    const { includeDiscarded = 'false' } = req.query;
    const query = { workspaceId: req.workspaceId };
    if (includeDiscarded !== 'true') {
      query.status = { $ne: 'discarded' };
    }

    const drafts = await EmailDraft.find(query)
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ drafts });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', sensitiveActionLimiter, requireWorkspace, async (req, res, next) => {
  try {
    const {
      companyId,
      founderId,
      targetRole = '',
      tone = 'Builder-to-Founder',
      selectedSkills = [],
      selectedProjectTitle = '',
      variantIndex = 0,
    } = req.body || {};

    if (!companyId || !founderId) {
      return res.status(400).json({ error: 'Both companyId and founderId are required.' });
    }

    const [profile, company, founder] = await Promise.all([
      CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean(),
      Company.findById(companyId).lean(),
      Founder.findById(founderId).lean(),
    ]);

    if (!company || !founder) {
      return res.status(404).json({ error: 'Selected company or founder was not found.' });
    }

    const generated = await generateOutreachEmail({
      profile,
      company,
      founder,
      targetRole,
      tone,
      selectedSkills,
      selectedProjectTitle,
      variantIndex: Number(variantIndex) || 0,
    });

    res.json({ generated });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireWorkspace, async (req, res, next) => {
  try {
    const {
      companyId,
      founderId,
      targetRole = 'Software Engineering Intern',
      tone = 'Builder-to-Founder',
      subject,
      body,
      status = 'draft',
      evidenceUsed = [],
      candidateFactsUsed = [],
      companyFactsUsed = [],
    } = req.body || {};

    if (!companyId || !founderId || !subject || !body) {
      return res.status(400).json({ error: 'companyId, founderId, subject, and body are required.' });
    }

    const [company, founder] = await Promise.all([
      Company.findById(companyId).lean(),
      Founder.findById(founderId).lean(),
    ]);
    if (!company || !founder) {
      return res.status(404).json({ error: 'Company or founder not found.' });
    }

    const safeStatus = ['draft', 'reviewed', 'discarded'].includes(status) ? status : 'draft';

    const draft = await EmailDraft.create({
      workspaceId: req.workspaceId,
      companyId,
      founderId,
      targetRole: String(targetRole).trim(),
      tone,
      subject: String(subject).trim(),
      body: String(body).trim(),
      wordCount: countWords(body),
      status: safeStatus,
      evidenceUsed,
      candidateFactsUsed,
      companyFactsUsed,
      lastGeneratedAt: new Date(),
    });

    const pipelineStatus = safeStatus === 'reviewed' ? 'Reviewed' : 'Draft ready';
    await OutreachRecord.findOneAndUpdate(
      { workspaceId: req.workspaceId, companyId, founderId },
      {
        $set: {
          draftId: draft._id,
          status: pipelineStatus,
          isArchived: false,
        },
        $setOnInsert: {
          workspaceId: req.workspaceId,
          companyId,
          founderId,
          previousStatus: pipelineStatus,
          recordOrigin: 'user_action',
        },
      },
      { upsert: true, new: true }
    );

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'draft_saved',
      entityType: 'EmailDraft',
      entityId: String(draft._id),
      summary: `Saved ${safeStatus} email draft for ${founder.name} at ${company.name}.`,
    });

    const populated = await EmailDraft.findById(draft._id)
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .lean();

    res.status(201).json({ draft: populated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireWorkspace, async (req, res, next) => {
  try {
    const draft = await EmailDraft.findOne({ _id: req.params.id, workspaceId: req.workspaceId });
    if (!draft) return res.status(404).json({ error: 'Draft not found.' });

    const { subject, body, status, targetRole, tone } = req.body || {};
    if (subject !== undefined) draft.subject = String(subject).trim();
    if (body !== undefined) {
      draft.body = String(body).trim();
      draft.wordCount = countWords(draft.body);
    }
    if (targetRole !== undefined) draft.targetRole = String(targetRole).trim();
    if (tone !== undefined) draft.tone = tone;
    if (status && ['draft', 'reviewed', 'discarded'].includes(status)) {
      draft.status = status;
    }

    await draft.save();

    if (draft.status === 'reviewed') {
      await OutreachRecord.findOneAndUpdate(
        { workspaceId: req.workspaceId, companyId: draft.companyId, founderId: draft.founderId },
        { $set: { status: 'Reviewed', draftId: draft._id } }
      );
    }

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: `draft_${draft.status}`,
      entityType: 'EmailDraft',
      entityId: String(draft._id),
      summary: `Updated draft status to ${draft.status}.`,
    });

    const populated = await EmailDraft.findById(draft._id)
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .lean();

    res.json({ draft: populated });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/test-send', sensitiveActionLimiter, requireWorkspace, async (req, res, next) => {
  try {
    const { recipientEmail, confirmed } = req.body || {};
    const draft = await EmailDraft.findOne({ _id: req.params.id, workspaceId: req.workspaceId })
      .populate('companyId', 'name')
      .populate('founderId', 'name');
    if (!draft) return res.status(404).json({ error: 'Draft not found.' });

    const profile = await CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean();
    if (!profile?.email || !validator.isEmail(profile.email)) {
      return res.status(400).json({
        error: 'Save your own email address in your profile before using demo test-send.',
        code: 'USER_EMAIL_MISSING',
      });
    }

    const requested = String(recipientEmail || '').trim().toLowerCase();
    if (!requested || requested !== profile.email.toLowerCase()) {
      return res.status(403).json({
        error: `Demo safety mode: Emails can only be test-sent to your own saved address (${profile.email}). Founder outreach is disabled.`,
        code: 'DEMO_SAFETY_BLOCKED',
      });
    }

    if (confirmed !== true) {
      return res.status(400).json({
        error: 'Explicit confirmation is required before triggering the test-send mail client handoff.',
      });
    }

    const outreach = await OutreachRecord.findOneAndUpdate(
      {
        workspaceId: req.workspaceId,
        companyId: draft.companyId._id,
        founderId: draft.founderId._id,
      },
      {
        $set: {
          draftId: draft._id,
          status: 'Test sent',
          lastTestSentAt: new Date(),
          lastTestSentTo: profile.email,
          recordOrigin: 'test_handoff',
          isArchived: false,
        },
        $inc: { testSentCount: 1 },
        $setOnInsert: {
          workspaceId: req.workspaceId,
          companyId: draft.companyId._id,
          founderId: draft.founderId._id,
          previousStatus: 'Test sent',
        },
      },
      { upsert: true, new: true }
    );

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'test_send_handoff',
      entityType: 'OutreachRecord',
      entityId: String(outreach._id),
      summary: `Recorded test-send mailto handoff to ${profile.email} for ${draft.companyId.name} draft (not sent to founder).`,
    });

    const mailtoUrl = `mailto:${encodeURIComponent(profile.email)}?subject=${encodeURIComponent(
      `[TEST] ${draft.subject}`
    )}&body=${encodeURIComponent(draft.body)}`;

    res.json({
      handoffRecorded: true,
      recipientEmail: profile.email,
      mailtoUrl,
      outreachRecord: outreach,
      notice:
        'Test-send handoff recorded. Opening your local mail client — this is not an automated delivery confirmation.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
