import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, FileText, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../lib/api.js';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { ProfileEditor } from '../components/ProfileEditor.jsx';

export default function OnboardingPage() {
  const { profile, updateProfile, notify } = useWorkspace();
  const navigate = useNavigate();

  const [mode, setMode] = useState(profile?.onboardingCompleted ? 'review' : 'upload');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [extractedData, setExtractedData] = useState(null);
  const [extractionMeta, setExtractionMeta] = useState(null);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setUploadError('');
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      setUploadError('Unsupported file type. Please upload a .pdf or .docx resume.');
      return;
    }

    try {
      setUploading(true);
      const res = await api.uploadResume(file);
      setExtractedData(res.extracted);
      setExtractionMeta(res.meta);
      setMode('review');
      notify(`Extracted resume details from ${file.name}. Review and edit below before saving.`);
    } catch (err) {
      setUploadError(err.message || 'Could not extract resume text.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (formData) => {
    try {
      setSaving(true);
      await updateProfile({
        ...formData,
        resumeMeta: extractionMeta || profile?.resumeMeta || null,
        onboardingCompleted: true,
      });
      setCompleted(true);
      notify('Profile saved to your workspace.');
    } catch (err) {
      notify(err.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (completed) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#C6E0DC] bg-white p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F3F1] text-[#0D6E6E]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-[#141619]">
          Your Reachout profile is saved
        </h1>
        <p className="mt-2 text-sm text-[#5A5D6A]">
          Every startup in Discover is now scored transparently against your skills, projects, and
          career preferences.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0D6E6E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A5757]"
          >
            <span>Explore matched startups</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/overview"
            className="rounded-lg border border-[#DCD9D0] bg-white px-4 py-2.5 text-sm font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
          >
            Go to Overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            Candidate Onboarding
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            Build your candidate profile
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            Upload a PDF or DOCX resume to auto-fill your background, or enter details manually.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === 'upload'
                ? 'bg-[#141619] text-white'
                : 'border border-[#DCD9D0] bg-white text-[#373B47] hover:bg-[#F3F2EE]'
            }`}
          >
            Upload resume
          </button>
          <button
            type="button"
            onClick={() => setMode('review')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === 'review'
                ? 'bg-[#141619] text-white'
                : 'border border-[#DCD9D0] bg-white text-[#373B47] hover:bg-[#F3F2EE]'
            }`}
          >
            Manual / Review editor
          </button>
        </div>
      </div>

      {mode === 'upload' && (
        <div className="mx-auto max-w-2xl space-y-5 py-4">
          <label
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
              uploading
                ? 'border-[#0D6E6E] bg-[#F1F8F7]'
                : 'border-[#D5D2C8] bg-white hover:border-[#0D6E6E] hover:bg-[#FAF9F6]'
            }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F3F1] text-[#0D6E6E]">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#141619]">
              {uploading ? 'Extracting text from resume...' : 'Drop your resume here, or click to browse'}
            </p>
            <p className="mt-1 text-xs text-[#666A75]">
              Supports PDF and DOCX up to 5 MB. Nothing is shared outside your workspace.
            </p>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>

          {uploadError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F2CFC7] bg-[#FDF0ED] p-3.5 text-xs text-[#8B2E1E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-[#E6E4DD] bg-white p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-[#5A5D6A]" />
              <div>
                <p className="text-xs font-medium text-[#141619]">Prefer typing your details directly?</p>
                <p className="text-[11px] text-[#666A75]">
                  You can skip resume parsing and enter your skills, projects, and preferences manually.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMode('review')}
              className="rounded-lg border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#141619] hover:bg-[#EFECE4]"
            >
              Fill manually
            </button>
          </div>
        </div>
      )}

      {mode === 'review' && (
        <div className="grid gap-8 lg:grid-cols-[290px_1fr]">
          {/* "What Reachout read" Transparent Summary */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-[#E6E4DD] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
                What Reachout read
              </p>
              <p className="mt-1 text-xs text-[#5A5D6A]">
                {extractionMeta
                  ? `Extracted from ${extractionMeta.fileName} (${extractionMeta.fileType}). Review & edit on the right before saving.`
                  : 'Fill or update your profile fields on the right. Every saved field powers startup matching.'}
              </p>

              {extractedData && (
                <dl className="mt-4 space-y-2.5 border-t border-[#ECEAE2] pt-3 text-xs">
                  <div>
                    <dt className="text-[#787C87]">Name</dt>
                    <dd className="font-medium text-[#141619]">{extractedData.name || 'Not detected'}</dd>
                  </div>
                  <div>
                    <dt className="text-[#787C87]">University</dt>
                    <dd className="font-medium text-[#141619]">
                      {extractedData.university || 'Not detected'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#787C87]">Detected skills</dt>
                    <dd className="font-mono text-[11px] text-[#141619]">
                      {extractedData.skills?.length || 0} matched
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#787C87]">Projects / Experience</dt>
                    <dd className="font-mono text-[11px] text-[#141619]">
                      {extractedData.projects?.length || 0} projects ·{' '}
                      {(extractedData.internships?.length || 0) +
                        (extractedData.workExperience?.length || 0)}{' '}
                      roles
                    </dd>
                  </div>
                </dl>
              )}

              {extractionMeta?.extractionWarnings?.length > 0 && (
                <div className="mt-4 rounded-lg border border-[#EAE2CF] bg-[#FCF9F2] p-3 text-[11px] text-[#6E4B10]">
                  <p className="font-semibold">Extraction notes</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4">
                    {extractionMeta.extractionWarnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>

          {/* Editable Form */}
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-6">
            <ProfileEditor
              key={extractionMeta?.extractedAt || profile?._id || 'manual'}
              initialData={extractedData || profile}
              onSave={handleSave}
              saving={saving}
              submitLabel="Save profile & compute matches"
            />
          </div>
        </div>
      )}
    </div>
  );
}
