import mongoose from 'mongoose';

export const OUTREACH_STATUSES = [
  'Saved',
  'Researching',
  'Drafting',
  'Draft ready',
  'Reviewed',
  'Test sent',
  'Contacted',
  'Replied',
  'Follow-up due',
  'Meeting scheduled',
  'Not interested',
  'Archived',
];

const outreachRecordSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    founderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Founder',
      default: null,
    },
    draftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmailDraft',
      default: null,
    },
    status: {
      type: String,
      enum: OUTREACH_STATUSES,
      default: 'Saved',
    },
    previousStatus: {
      type: String,
      enum: OUTREACH_STATUSES,
      default: 'Saved',
    },
    notes: { type: String, default: '', trim: true },
    followUpDate: { type: Date, default: null },
    testSentCount: { type: Number, default: 0 },
    lastTestSentAt: { type: Date, default: null },
    lastTestSentTo: { type: String, default: '', trim: true },
    recordOrigin: {
      type: String,
      enum: ['user_action', 'test_handoff'],
      default: 'user_action',
    },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

outreachRecordSchema.index({ workspaceId: 1, companyId: 1, founderId: 1 }, { unique: true });

export default mongoose.models.OutreachRecord ||
  mongoose.model('OutreachRecord', outreachRecordSchema);
