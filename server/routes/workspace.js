import { Router } from 'express';
import Workspace from '../models/Workspace.js';
import CandidateProfile from '../models/CandidateProfile.js';
import SavedCompany from '../models/SavedCompany.js';
import EmailDraft from '../models/EmailDraft.js';
import OutreachRecord from '../models/OutreachRecord.js';
import ActivityLog from '../models/ActivityLog.js';
import Company from '../models/Company.js';
import Founder from '../models/Founder.js';
import {
  generateWorkspaceToken,
  hashWorkspaceToken,
  requireWorkspace,
} from '../middleware/workspaceAuth.js';
import { sensitiveActionLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/init', sensitiveActionLimiter, async (req, res, next) => {
  try {
    const existingToken = req.headers['x-workspace-token'];
    if (existingToken && typeof existingToken === 'string' && existingToken.length >= 32) {
      const existing = await Workspace.findOne({ tokenHash: hashWorkspaceToken(existingToken) });
      if (existing) {
        existing.lastActiveAt = new Date();
        await existing.save();
        return res.json({
          workspaceToken: existingToken,
          label: existing.label,
          createdAt: existing.createdAt,
          reused: true,
        });
      }
    }

    const rawToken = generateWorkspaceToken();
    const tokenHash = hashWorkspaceToken(rawToken);
    const workspace = await Workspace.create({ tokenHash });
    await CandidateProfile.create({ workspaceId: workspace._id });

    res.status(201).json({
      workspaceToken: rawToken,
      label: workspace.label,
      createdAt: workspace.createdAt,
      reused: false,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset', sensitiveActionLimiter, requireWorkspace, async (req, res, next) => {
  try {
    const oldId = req.workspaceId;

    await Promise.all([
      CandidateProfile.deleteMany({ workspaceId: oldId }),
      SavedCompany.deleteMany({ workspaceId: oldId }),
      EmailDraft.deleteMany({ workspaceId: oldId }),
      OutreachRecord.deleteMany({ workspaceId: oldId }),
      ActivityLog.deleteMany({ workspaceId: oldId }),
      Founder.deleteMany({ workspaceId: oldId, isUserAdded: true }),
      Company.deleteMany({ workspaceId: oldId, isUserAdded: true }),
      Workspace.deleteOne({ _id: oldId }),
    ]);

    const newRawToken = generateWorkspaceToken();
    const newWorkspace = await Workspace.create({
      tokenHash: hashWorkspaceToken(newRawToken),
    });
    await CandidateProfile.create({ workspaceId: newWorkspace._id });

    res.json({
      message: 'Workspace reset successfully. All previous workspace data has been removed.',
      workspaceToken: newRawToken,
      createdAt: newWorkspace.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/export', requireWorkspace, async (req, res, next) => {
  try {
    const workspaceId = req.workspaceId;
    const [profile, savedCompanies, drafts, outreachRecords, activityLogs] = await Promise.all([
      CandidateProfile.findOne({ workspaceId }).lean(),
      SavedCompany.find({ workspaceId }).populate('companyId', 'name slug website sector').lean(),
      EmailDraft.find({ workspaceId })
        .populate('companyId', 'name slug')
        .populate('founderId', 'name role')
        .lean(),
      OutreachRecord.find({ workspaceId })
        .populate('companyId', 'name slug')
        .populate('founderId', 'name role')
        .lean(),
      ActivityLog.find({ workspaceId }).sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      workspaceCreatedAt: req.workspace.createdAt,
      profile,
      savedCompanies,
      drafts,
      outreachRecords,
      activityLogs,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
