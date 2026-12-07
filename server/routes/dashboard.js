import { Router } from 'express';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import SavedCompany from '../models/SavedCompany.js';
import EmailDraft from '../models/EmailDraft.js';
import OutreachRecord from '../models/OutreachRecord.js';
import ActivityLog from '../models/ActivityLog.js';
import { requireWorkspace } from '../middleware/workspaceAuth.js';
import { calculateMatch } from '../services/matchingEngine.js';

const router = Router();

router.get('/', requireWorkspace, async (req, res, next) => {
  try {
    const workspaceId = req.workspaceId;
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [profile, allCompanies, savedCompanies, drafts, outreachRecords, recentActivity] =
      await Promise.all([
        CandidateProfile.findOne({ workspaceId }).lean(),
        Company.find({ $or: [{ workspaceId: null }, { workspaceId }] }).lean(),
        SavedCompany.find({ workspaceId })
          .populate('companyId', 'name slug sector headquarters website')
          .sort({ createdAt: -1 })
          .lean(),
        EmailDraft.find({ workspaceId, status: { $ne: 'discarded' } })
          .populate('companyId', 'name slug')
          .populate('founderId', 'name role')
          .sort({ updatedAt: -1 })
          .lean(),
        OutreachRecord.find({ workspaceId, isArchived: false })
          .populate('companyId', 'name slug sector headquarters')
          .populate('founderId', 'name role')
          .sort({ updatedAt: -1 })
          .lean(),
        ActivityLog.find({ workspaceId }).sort({ createdAt: -1 }).limit(12).lean(),
      ]);

    const uniqueFounders = new Set();
    for (const d of drafts) {
      if (d.founderId?._id) uniqueFounders.add(String(d.founderId._id));
    }
    for (const o of outreachRecords) {
      if (o.founderId?._id) uniqueFounders.add(String(o.founderId._id));
    }

    const dueFollowUps = outreachRecords.filter(
      (r) =>
        r.status === 'Follow-up due' ||
        (r.followUpDate && new Date(r.followUpDate) <= endOfToday)
    );

    const testSendsCount = outreachRecords.reduce((sum, r) => sum + (r.testSentCount || 0), 0);
    const draftsAwaitingReviewCount = drafts.filter((d) => d.status === 'draft').length;
    const manualContactedCount = outreachRecords.filter((r) => r.status === 'Contacted').length;
    const manualRepliesCount = outreachRecords.filter((r) => r.status === 'Replied').length;
    const meetingsRecordedCount = outreachRecords.filter(
      (r) => r.status === 'Meeting scheduled'
    ).length;

    const statusCounts = {};
    for (const r of outreachRecords) {
      statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
    }

    // Top 3 startup matches for quick action if profile exists
    const topMatches = allCompanies
      .map((c) => ({
        _id: c._id,
        name: c.name,
        slug: c.slug,
        sector: c.sector,
        headquarters: c.headquarters,
        match: calculateMatch(profile, c),
      }))
      .sort((a, b) => b.match.overallScore - a.match.overallScore)
      .slice(0, 3);

    res.json({
      profileSummary: {
        name: profile?.name || '',
        email: profile?.email || '',
        onboardingCompleted: Boolean(profile?.onboardingCompleted),
        skillsCount: (profile?.skills || []).length,
      },
      metrics: {
        totalCompaniesDiscovered: allCompanies.length,
        savedCompaniesCount: savedCompanies.length,
        foundersResearchedCount: uniqueFounders.size,
        draftsCreatedCount: drafts.length,
        draftsAwaitingReviewCount,
        testSendsCount,
        manualContactedCount,
        manualRepliesCount,
        followUpsDueCount: dueFollowUps.length,
        meetingsRecordedCount,
      },
      statusCounts,
      recentSaved: savedCompanies.slice(0, 5),
      recentDrafts: drafts.slice(0, 5),
      dueFollowUps: dueFollowUps.slice(0, 5),
      topMatches,
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
