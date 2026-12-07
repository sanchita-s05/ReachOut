import mongoose from 'mongoose';

export const CONFIDENCE_LEVELS = [
  'Verified from an official source',
  'Supported by a credible secondary source',
  'Publicly listed but not independently verified',
  'Inferred from available evidence',
  'Unavailable',
  'Needs review',
];

const sourceLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    shortDescription: { type: String, required: true, trim: true },
    website: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true },
    sector: { type: String, required: true, trim: true, index: true },
    headquarters: { type: String, required: true, trim: true, index: true },
    locations: [{ type: String, trim: true }],
    foundedYear: { type: Number },
    fundingStage: { type: String, default: 'Unavailable', trim: true },
    products: [{ type: String, trim: true }],
    techSignals: [{ type: String, trim: true }],
    relevantRoles: [{ type: String, trim: true }],
    hiringSignals: { type: String, default: 'No verified active hiring signal recorded.', trim: true },
    hiringVerified: { type: Boolean, default: false },
    careersUrl: { type: String, default: '', trim: true },
    sourceUrls: [sourceLinkSchema],
    lastResearchedDate: { type: String, required: true },
    confidenceLevel: {
      type: String,
      enum: CONFIDENCE_LEVELS,
      default: 'Verified from an official source',
    },
    confidenceNotes: { type: String, default: '', trim: true },
    isUserAdded: { type: Boolean, default: false },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

companySchema.index({ name: 'text', shortDescription: 'text', sector: 'text', headquarters: 'text' });

export default mongoose.models.Company || mongoose.model('Company', companySchema);
