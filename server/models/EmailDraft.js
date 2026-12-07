import mongoose from 'mongoose';

const emailDraftSchema = new mongoose.Schema(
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
      required: true,
    },
    targetRole: { type: String, required: true, trim: true },
    tone: {
      type: String,
      enum: ['Concise & Direct', 'Builder-to-Founder', 'Warm & Curious'],
      default: 'Builder-to-Founder',
    },
    subject: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    wordCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'reviewed', 'discarded'],
      default: 'draft',
    },
    generationMethod: {
      type: String,
      default: 'Deterministic evidence-backed composer (no external LLM)',
    },
    evidenceUsed: [{ type: String }],
    candidateFactsUsed: [{ type: String }],
    companyFactsUsed: [{ type: String }],
    lastGeneratedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

emailDraftSchema.index({ workspaceId: 1, companyId: 1, founderId: 1 });

export default mongoose.models.EmailDraft || mongoose.model('EmailDraft', emailDraftSchema);
