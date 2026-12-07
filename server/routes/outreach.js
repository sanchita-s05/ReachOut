import { Router } from 'express';
import OutreachRecord, { OUTREACH_STATUSES } from '../models/OutreachRecord.js';
import Company from '../models/Company.js';
import Founder from '../models/Founder.js';
import ActivityLog from '../models/ActivityLog.js';
import { requireWorkspace } from '../middleware/workspaceAuth.js';

const router = Router();

router.get('/', requireWorkspace, async (req, res, next) => {
  try {
    const { status = 'All', archived = 'false', search = '', sort = 'updated' } = req.query;

    const query = { workspaceId: req.workspaceId };
    if (archived === 'true') {
      query.isArchived = true;
    } else if (archived === 'false') {
      query.isArchived = false;
    }

    if (status && status !== 'All' && OUTREACH_STATUSES.includes(status)) {
      query.status = status;
    }

    let records = await OutreachRecord.find(query)
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .populate('draftId', 'subject status wordCount updatedAt')
      .sort(sort === 'followUp' ? { followUpDate: 1, updatedAt: -1 } : { updatedAt: -1 })
      .lean();

    if (search.trim()) {
      const needle = search.trim().toLowerCase();
      records = records.filter(
        (r) =>
          r.companyId?.name?.toLowerCase().includes(needle) ||
          r.founderId?.name?.toLowerCase().includes(needle) ||
          r.notes?.toLowerCase().includes(needle)
      );
    }

    if (sort === 'company') {
      records.sort((a, b) => (a.companyId?.name || '').localeCompare(b.companyId?.name || ''));
    }

    res.json({ records, statuses: OUTREACH_STATUSES });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireWorkspace, async (req, res, next) => {
  try {
    const { companyId, founderId = null, status = 'Researching', notes = '', followUpDate = null } = req.body || {};
    if (!companyId) return res.status(400).json({ error: 'companyId is required.' });

    const company = await Company.findById(companyId).lean();
    if (!company) return res.status(404).json({ error: 'Company not found.' });

    let resolvedFounderId = founderId;
    if (!resolvedFounderId) {
      const firstFounder = await Founder.findOne({ companyId }).lean();
      resolvedFounderId = firstFounder?._id || null;
    }

    const safeStatus = OUTREACH_STATUSES.includes(status) ? status : 'Researching';

    const record = await OutreachRecord.findOneAndUpdate(
      { workspaceId: req.workspaceId, companyId, founderId: resolvedFounderId },
      {
        $set: {
          status: safeStatus,
          notes: String(notes).trim(),
          followUpDate: followUpDate ? new Date(followUpDate) : null,
          isArchived: safeStatus === 'Archived',
          recordOrigin: 'user_action',
        },
        $setOnInsert: {
          workspaceId: req.workspaceId,
          companyId,
          founderId: resolvedFounderId,
          previousStatus: safeStatus,
        },
      },
      { upsert: true, new: true }
    )
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .populate('draftId', 'subject status wordCount updatedAt')
      .lean();

    res.status(201).json({ record });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireWorkspace, async (req, res, next) => {
  try {
    const record = await OutreachRecord.findOne({
      _id: req.params.id,
      workspaceId: req.workspaceId,
    });
    if (!record) return res.status(404).json({ error: 'Outreach record not found.' });

    const { status, notes, followUpDate, isArchived, restore } = req.body || {};

    if (restore === true) {
      record.isArchived = false;
      record.status =
        record.previousStatus && record.previousStatus !== 'Archived'
          ? record.previousStatus
          : 'Saved';
    } else {
      if (status && OUTREACH_STATUSES.includes(status)) {
        if (status === 'Archived') {
          if (record.status !== 'Archived') record.previousStatus = record.status;
          record.status = 'Archived';
          record.isArchived = true;
        } else {
          record.previousStatus = record.status;
          record.status = status;
          record.isArchived = false;
        }
      }
      if (typeof isArchived === 'boolean') {
        if (isArchived) {
          if (record.status !== 'Archived') record.previousStatus = record.status;
          record.status = 'Archived';
          record.isArchived = true;
        } else {
          record.isArchived = false;
          if (record.status === 'Archived') {
            record.status = record.previousStatus || 'Saved';
          }
        }
      }
    }

    if (notes !== undefined) record.notes = String(notes).trim();
    if (followUpDate !== undefined) {
      record.followUpDate = followUpDate ? new Date(followUpDate) : null;
    }

    await record.save();

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'outreach_updated',
      entityType: 'OutreachRecord',
      entityId: String(record._id),
      summary: `Updated outreach pipeline status to "${record.status}".`,
    });

    const populated = await OutreachRecord.findById(record._id)
      .populate('companyId', 'name slug sector headquarters website')
      .populate('founderId', 'name role publicEmail emailStatus')
      .populate('draftId', 'subject status wordCount updatedAt')
      .lean();

    res.json({ record: populated });
  } catch (err) {
    next(err);
  }
});

export default router;
