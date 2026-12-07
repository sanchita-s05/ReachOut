import { Router } from 'express';
import mongoose from 'mongoose';
import validator from 'validator';
import Company, { CONFIDENCE_LEVELS } from '../models/Company.js';
import Founder from '../models/Founder.js';
import CandidateProfile from '../models/CandidateProfile.js';
import SavedCompany from '../models/SavedCompany.js';
import OutreachRecord from '../models/OutreachRecord.js';
import ActivityLog from '../models/ActivityLog.js';
import { optionalWorkspace, requireWorkspace } from '../middleware/workspaceAuth.js';
import { buildWhyReachOut, calculateMatch } from '../services/matchingEngine.js';

const router = Router();

router.get('/', optionalWorkspace, async (req, res, next) => {
  try {
    const { search = '', sector = '', location = '', stage = '', tech = '', savedOnly = '', sort = 'match' } = req.query;

    const visibilityQuery = req.workspaceId
      ? { $or: [{ workspaceId: null }, { workspaceId: req.workspaceId }] }
      : { workspaceId: null };

    const filters = [visibilityQuery];

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filters.push({
        $or: [
          { name: regex },
          { shortDescription: regex },
          { products: regex },
          { techSignals: regex },
        ],
      });
    }

    if (sector && sector !== 'All') {
      filters.push({ sector });
    }
    if (location && location !== 'All') {
      filters.push({
        $or: [{ headquarters: new RegExp(location, 'i') }, { locations: new RegExp(location, 'i') }],
      });
    }
    if (stage && stage !== 'All') {
      filters.push({ fundingStage: new RegExp(stage, 'i') });
    }
    if (tech && tech !== 'All') {
      filters.push({ techSignals: new RegExp(tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') });
    }

    const companies = await Company.find({ $and: filters }).lean();
    const companyIds = companies.map((c) => c._id);

    const [founders, profile, savedList] = await Promise.all([
      Founder.find({ companyId: { $in: companyIds } }).lean(),
      req.workspaceId ? CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean() : null,
      req.workspaceId ? SavedCompany.find({ workspaceId: req.workspaceId }).lean() : [],
    ]);

    const foundersByCompany = new Map();
    for (const f of founders) {
      const key = String(f.companyId);
      if (!foundersByCompany.has(key)) foundersByCompany.set(key, []);
      foundersByCompany.get(key).push(f);
    }

    const savedSet = new Set(savedList.map((s) => String(s.companyId)));

    let enriched = companies.map((c) => {
      const match = calculateMatch(profile, c);
      const isSaved = savedSet.has(String(c._id));
      return {
        ...c,
        founders: foundersByCompany.get(String(c._id)) || [],
        isSaved,
        match,
      };
    });

    if (savedOnly === 'true') {
      enriched = enriched.filter((c) => c.isSaved);
    }

    if (sort === 'name') {
      enriched.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'founded') {
      enriched.sort((a, b) => (b.foundedYear || 0) - (a.foundedYear || 0));
    } else {
      enriched.sort((a, b) => b.match.overallScore - a.match.overallScore || a.name.localeCompare(b.name));
    }

    // Also compute distinct filter facets from all visible companies
    const allVisible = await Company.find(visibilityQuery).select('sector headquarters fundingStage techSignals').lean();
    const sectors = [...new Set(allVisible.map((c) => c.sector))].sort();
    const locations = [...new Set(allVisible.map((c) => c.headquarters))].sort();
    const stages = [...new Set(allVisible.map((c) => c.fundingStage).filter((s) => s && s !== 'Unavailable'))].sort();

    res.json({
      companies: enriched,
      total: enriched.length,
      facets: { sectors, locations, stages },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:slugOrId', optionalWorkspace, async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isObjId = mongoose.Types.ObjectId.isValid(slugOrId);
    const query = isObjId ? { _id: slugOrId } : { slug: slugOrId };

    const company = await Company.findOne(query).lean();
    if (!company) {
      return res.status(404).json({ error: 'Company not found.' });
    }
    if (company.workspaceId && String(company.workspaceId) !== String(req.workspaceId || '')) {
      return res.status(403).json({ error: 'Access denied to this custom company record.' });
    }

    const [founders, profile, savedDoc, outreachRecords] = await Promise.all([
      Founder.find({ companyId: company._id }).lean(),
      req.workspaceId ? CandidateProfile.findOne({ workspaceId: req.workspaceId }).lean() : null,
      req.workspaceId
        ? SavedCompany.findOne({ workspaceId: req.workspaceId, companyId: company._id }).lean()
        : null,
      req.workspaceId
        ? OutreachRecord.find({ workspaceId: req.workspaceId, companyId: company._id }).lean()
        : [],
    ]);

    const match = calculateMatch(profile, company);
    const whyReachOut = buildWhyReachOut(profile, company, founders[0], match);

    res.json({
      company: {
        ...company,
        isSaved: Boolean(savedDoc),
        savedNotes: savedDoc?.notes || '',
      },
      founders,
      match,
      whyReachOut,
      outreachRecords,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireWorkspace, async (req, res, next) => {
  try {
    const {
      name,
      shortDescription,
      website,
      sector,
      headquarters,
      foundedYear,
      fundingStage,
      products = [],
      techSignals = [],
      relevantRoles = [],
      sourceUrl,
      confidenceLevel = 'User-added / Needs verification',
    } = req.body || {};

    if (!name || !shortDescription || !website || !sector || !headquarters) {
      return res.status(400).json({
        error: 'Name, short description, website, sector, and headquarters are required.',
      });
    }

    if (!validator.isURL(website, { require_protocol: true })) {
      return res.status(400).json({ error: 'Website must be a valid URL starting with http:// or https://.' });
    }

    const urlObj = new URL(website);
    const slugBase = String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${slugBase}-${Date.now().toString(36)}`;

    const safeConfidence = CONFIDENCE_LEVELS.includes(confidenceLevel)
      ? confidenceLevel
      : 'Publicly listed but not independently verified';

    const company = await Company.create({
      name: String(name).trim(),
      slug,
      shortDescription: String(shortDescription).trim(),
      website: website.trim(),
      domain: urlObj.hostname.replace(/^www\./, ''),
      sector: String(sector).trim(),
      headquarters: String(headquarters).trim(),
      locations: [String(headquarters).trim()],
      foundedYear: foundedYear ? Number(foundedYear) : undefined,
      fundingStage: fundingStage ? String(fundingStage).trim() : 'Unavailable',
      products: Array.isArray(products) ? products.filter(Boolean) : [],
      techSignals: Array.isArray(techSignals) ? techSignals.filter(Boolean) : [],
      relevantRoles: Array.isArray(relevantRoles) ? relevantRoles.filter(Boolean) : [],
      sourceUrls: sourceUrl && validator.isURL(sourceUrl, { require_protocol: true })
        ? [{ label: 'Source', url: sourceUrl }]
        : [{ label: 'Company Website', url: website.trim() }],
      lastResearchedDate: new Date().toISOString().slice(0, 10),
      confidenceLevel: safeConfidence,
      confidenceNotes: 'Added manually inside your workspace.',
      isUserAdded: true,
      workspaceId: req.workspaceId,
    });

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'company_added',
      entityType: 'Company',
      entityId: String(company._id),
      summary: `Added startup record for ${company.name}.`,
    });

    res.status(201).json({ company });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/save', requireWorkspace, async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found.' });

    const saved = await SavedCompany.findOneAndUpdate(
      { workspaceId: req.workspaceId, companyId: company._id },
      { $setOnInsert: { workspaceId: req.workspaceId, companyId: company._id } },
      { upsert: true, new: true }
    );

    const primaryFounder = await Founder.findOne({ companyId: company._id }).lean();
    await OutreachRecord.findOneAndUpdate(
      {
        workspaceId: req.workspaceId,
        companyId: company._id,
        founderId: primaryFounder?._id || null,
      },
      {
        $setOnInsert: {
          workspaceId: req.workspaceId,
          companyId: company._id,
          founderId: primaryFounder?._id || null,
          status: 'Saved',
          previousStatus: 'Saved',
          recordOrigin: 'user_action',
        },
      },
      { upsert: true, new: true }
    );

    await ActivityLog.create({
      workspaceId: req.workspaceId,
      action: 'company_saved',
      entityType: 'Company',
      entityId: String(company._id),
      summary: `Saved ${company.name} to outreach shortlist.`,
    });

    res.json({ saved: true, record: saved });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/save', requireWorkspace, async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).lean();
    await SavedCompany.deleteOne({ workspaceId: req.workspaceId, companyId: req.params.id });
    if (company) {
      await ActivityLog.create({
        workspaceId: req.workspaceId,
        action: 'company_unsaved',
        entityType: 'Company',
        entityId: String(company._id),
        summary: `Removed ${company.name} from saved companies.`,
      });
    }
    res.json({ saved: false });
  } catch (err) {
    next(err);
  }
});

export default router;
