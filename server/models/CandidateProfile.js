import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    technologies: [{ type: String, trim: true }],
    link: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    duration: { type: String, default: '', trim: true },
    highlights: { type: String, default: '', trim: true },
    isInternship: { type: Boolean, default: false },
  },
  { _id: false }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      unique: true,
      index: true,
    },
    name: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    university: { type: String, default: '', trim: true },
    degree: { type: String, default: '', trim: true },
    graduationYear: { type: String, default: '', trim: true },
    skills: [{ type: String, trim: true }],
    programmingLanguages: [{ type: String, trim: true }],
    frameworks: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    projects: [projectSchema],
    workExperience: [experienceSchema],
    internships: [experienceSchema],
    achievements: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    preferredRoles: [{ type: String, trim: true }],
    preferredSectors: [{ type: String, trim: true }],
    preferredLocations: [{ type: String, trim: true }],
    intro: { type: String, default: '', trim: true },
    resumeMeta: {
      fileName: { type: String, default: '' },
      fileType: { type: String, default: '' },
      extractedAt: { type: Date },
      extractionWarnings: [{ type: String }],
    },
    onboardingCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.CandidateProfile ||
  mongoose.model('CandidateProfile', candidateProfileSchema);
