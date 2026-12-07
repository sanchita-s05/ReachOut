import mongoose from 'mongoose';

const savedCompanySchema = new mongoose.Schema(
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
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

savedCompanySchema.index({ workspaceId: 1, companyId: 1 }, { unique: true });

export default mongoose.models.SavedCompany || mongoose.model('SavedCompany', savedCompanySchema);
