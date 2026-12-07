import mongoose from 'mongoose';
import { CONFIDENCE_LEVELS } from './Company.js';

export const EMAIL_STATUSES = [
  'Publicly listed',
  'Domain validated',
  'Mailbox unconfirmed',
  'Unavailable',
  'User-provided',
  'Needs review',
];

const sourceLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const founderSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    role: { type: String, required: true, trim: true },
    background: { type: String, default: '', trim: true },
    publicInfo: { type: String, default: '', trim: true },
    publicProfileUrl: { type: String, default: '', trim: true },
    publicEmail: { type: String, default: '', trim: true },
    emailStatus: {
      type: String,
      enum: EMAIL_STATUSES,
      default: 'Unavailable',
    },
    emailSourceUrl: { type: String, default: '', trim: true },
    emailConfidenceNotes: {
      type: String,
      default: 'No direct founder email is publicly listed; only official website contact channels exist.',
      trim: true,
    },
    mxChecked: { type: Boolean, default: false },
    mxValid: { type: Boolean, default: false },
    mxCheckedAt: { type: Date },
    sourceUrls: [sourceLinkSchema],
    confidenceLevel: {
      type: String,
      enum: CONFIDENCE_LEVELS,
      default: 'Verified from an official source',
    },
    lastResearchedDate: { type: String, required: true },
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

export default mongoose.models.Founder || mongoose.model('Founder', founderSchema);
