import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileText } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { ProfileEditor } from '../components/ProfileEditor.jsx';

export default function ProfilePage() {
  const { profile, updateProfile, notify } = useWorkspace();
  const [saving, setSaving] = useState(false);

  const handleSave = async (formData) => {
    try {
      setSaving(true);
      await updateProfile(formData);
      notify('Candidate profile updated in MongoDB.');
    } catch (err) {
      notify(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
            Candidate Profile
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141619]">
            My Profile & Preferences
          </h1>
          <p className="mt-1 text-sm text-[#5A5D6A]">
            Changes immediately update startup match scores and personalized email drafts.
          </p>
        </div>

        <Link
          to="/onboarding"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload new resume</span>
        </Link>
      </div>

      {profile?.resumeMeta?.fileName && (
        <div className="flex items-center gap-3 rounded-xl border border-[#D4E6E3] bg-[#F4FAF9] px-4 py-3 text-xs text-[#1F3A3A]">
          <FileText className="h-4 w-4 text-[#0D6E6E]" />
          <span>
            Last parsed resume: <strong>{profile.resumeMeta.fileName}</strong> (
            {profile.resumeMeta.fileType})
            {profile.resumeMeta.extractedAt
              ? ` on ${new Date(profile.resumeMeta.extractedAt).toLocaleDateString()}`
              : ''}
          </span>
        </div>
      )}

      <div className="rounded-xl border border-[#E6E4DD] bg-white p-6">
        <ProfileEditor
          key={profile?._id || 'profile'}
          initialData={profile}
          onSave={handleSave}
          saving={saving}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
