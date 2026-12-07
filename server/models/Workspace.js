import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    label: {
      type: String,
      default: 'Anonymous Workspace',
      trim: true,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Workspace || mongoose.model('Workspace', workspaceSchema);
