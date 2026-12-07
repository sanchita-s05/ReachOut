import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

const SECTOR_OPTIONS = [
  'AI & Machine Learning',
  'Developer Tools',
  'Enterprise Software',
  'Fintech',
  'Cybersecurity',
  'Healthtech',
  'Climate Technology',
  'Consumer Technology',
];

const ROLE_SUGGESTIONS = [
  'Software Engineering Intern',
  'Full Stack Intern',
  'Backend Engineer',
  'Frontend Engineer',
  'ML Engineering Intern',
  'Product Intern',
  'Data Science Intern',
  'DevOps / Infrastructure Intern',
];

const LOCATION_SUGGESTIONS = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Chennai', 'Remote (India)'];

function TagInput({ label, hint, values = [], onChange, placeholder = 'Type and press Enter' }) {
  const [draft, setDraft] = useState('');

  const addValue = (raw) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      onChange([...values, clean]);
    }
    setDraft('');
  };

  return (
    <div>
      <label className="block text-xs font-medium text-[#2C303A]">{label}</label>
      {hint && <p className="mt-0.5 text-[11px] text-[#666A75]">{hint}</p>}
      <div className="mt-1.5 flex flex-wrap gap-1.5 rounded-lg border border-[#DCD9D0] bg-white p-2 focus-within:border-[#0D6E6E]">
        {values.map((val, idx) => (
          <span
            key={`${val}-${idx}`}
            className="inline-flex items-center gap-1 rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-xs text-[#2C303A]"
          >
            <span>{val}</span>
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== idx))}
              className="text-[#787C87] hover:text-[#141619]"
              aria-label={`Remove ${val}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addValue(draft);
            }
          }}
          onBlur={() => addValue(draft)}
          placeholder={placeholder}
          className="min-w-[140px] flex-1 bg-transparent px-1 py-0.5 text-xs text-[#141619] placeholder:text-[#989CA6] focus:outline-none"
        />
      </div>
    </div>
  );
}

export function ProfileEditor({ initialData, onSave, saving, submitLabel = 'Save profile' }) {
  const [form, setForm] = useState(() => ({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    university: initialData?.university || '',
    degree: initialData?.degree || '',
    graduationYear: initialData?.graduationYear || '',
    skills: initialData?.skills || [],
    programmingLanguages: initialData?.programmingLanguages || [],
    frameworks: initialData?.frameworks || [],
    technologies: initialData?.technologies || [],
    projects: initialData?.projects || [],
    workExperience: initialData?.workExperience || [],
    internships: initialData?.internships || [],
    achievements: initialData?.achievements || [],
    interests: initialData?.interests || [],
    preferredRoles: initialData?.preferredRoles || [],
    preferredSectors: initialData?.preferredSectors || [],
    preferredLocations: initialData?.preferredLocations || [],
    intro: initialData?.intro || '',
    resumeMeta: initialData?.resumeMeta || null,
  }));

  const toggleChip = (field, value) => {
    const current = form[field] || [];
    if (current.includes(value)) {
      setForm({ ...form, [field]: current.filter((v) => v !== value) });
    } else {
      setForm({ ...form, [field]: [...current, value] });
    }
  };

  const addProject = () => {
    setForm({
      ...form,
      projects: [...form.projects, { title: '', description: '', technologies: [], link: '' }],
    });
  };

  const addExperience = (isInternship) => {
    const field = isInternship ? 'internships' : 'workExperience';
    setForm({
      ...form,
      [field]: [
        ...form[field],
        { company: '', role: '', duration: '', highlights: '', isInternship },
      ],
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, onboardingCompleted: true });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <section className="space-y-4">
        <div className="border-b border-[#E6E4DD] pb-2">
          <h3 className="text-sm font-semibold text-[#141619]">Identity & Education</h3>
          <p className="text-xs text-[#666A75]">
            Used to personalize your outreach signature and academic context.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#2C303A]">Full name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Aarav Mehta"
              className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C303A]">
              Your email <span className="text-[#0D6E6E]">(used for demo test-sends)</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C303A]">University / College</label>
            <input
              type="text"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              placeholder="e.g. IIIT Hyderabad / BITS Pilani"
              className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#2C303A]">Degree</label>
              <input
                type="text"
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                placeholder="B.Tech CSE"
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2C303A]">Grad year</label>
              <input
                type="text"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                placeholder="2026"
                className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C303A]">Short professional introduction</label>
          <textarea
            rows={3}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
            placeholder="Briefly describe what you build, learn, or care about..."
            className="mt-1 w-full rounded-lg border border-[#DCD9D0] bg-white px-3 py-2 text-sm text-[#141619] focus:border-[#0D6E6E] focus:outline-none"
          />
        </div>
      </section>

      {/* Skills */}
      <section className="space-y-4">
        <div className="border-b border-[#E6E4DD] pb-2">
          <h3 className="text-sm font-semibold text-[#141619]">Technical Skills & Stack</h3>
          <p className="text-xs text-[#666A75]">
            Directly drives the 30% skills alignment factor in startup matching.
          </p>
        </div>

        <TagInput
          label="Core skills (all skills)"
          values={form.skills}
          onChange={(val) => setForm({ ...form, skills: val })}
          placeholder="Add React, Python, PostgreSQL..."
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <TagInput
            label="Programming languages"
            values={form.programmingLanguages}
            onChange={(val) => setForm({ ...form, programmingLanguages: val })}
            placeholder="JavaScript, Go..."
          />
          <TagInput
            label="Frameworks"
            values={form.frameworks}
            onChange={(val) => setForm({ ...form, frameworks: val })}
            placeholder="React, FastAPI..."
          />
          <TagInput
            label="Technologies / Cloud"
            values={form.technologies}
            onChange={(val) => setForm({ ...form, technologies: val })}
            placeholder="Docker, AWS..."
          />
        </div>
      </section>

      {/* Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-2">
          <div>
            <h3 className="text-sm font-semibold text-[#141619]">Projects</h3>
            <p className="text-xs text-[#666A75]">
              Concrete proof of work referenced inside match explanations and outreach drafts.
            </p>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F5F4F0]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add project</span>
          </button>
        </div>

        {form.projects.length === 0 ? (
          <p className="text-xs text-[#666A75]">No projects added yet.</p>
        ) : (
          <div className="space-y-3">
            {form.projects.map((proj, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[#E6E4DD] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="grid flex-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, projects: next });
                      }}
                      placeholder="Project title"
                      className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-sm focus:border-[#0D6E6E] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={proj.link}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...next[idx], link: e.target.value };
                        setForm({ ...form, projects: next });
                      }}
                      placeholder="GitHub or demo link (optional)"
                      className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-sm focus:border-[#0D6E6E] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, projects: form.projects.filter((_, i) => i !== idx) })
                    }
                    className="rounded-md p-1.5 text-[#787C87] hover:bg-[#FDF0ED] hover:text-[#9B3B2B]"
                    aria-label="Remove project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setForm({ ...form, projects: next });
                  }}
                  placeholder="What did you build and what measurable impact or architecture did it involve?"
                  className="w-full rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-xs focus:border-[#0D6E6E] focus:outline-none"
                />
                <TagInput
                  label="Project technologies"
                  values={proj.technologies || []}
                  onChange={(val) => {
                    const next = [...form.projects];
                    next[idx] = { ...next[idx], technologies: val };
                    setForm({ ...form, projects: next });
                  }}
                  placeholder="Add stack tags..."
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Internships & Work Experience */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E4DD] pb-2">
          <div>
            <h3 className="text-sm font-semibold text-[#141619]">Internships & Experience</h3>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addExperience(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F5F4F0]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add internship</span>
            </button>
            <button
              type="button"
              onClick={() => addExperience(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCD9D0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F5F4F0]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add work experience</span>
            </button>
          </div>
        </div>

        {[
          { key: 'internships', label: 'Internship' },
          { key: 'workExperience', label: 'Work experience' },
        ].map(({ key, label }) =>
          (form[key] || []).map((exp, idx) => (
            <div key={`${key}-${idx}`} className="space-y-2.5 rounded-xl border border-[#E6E4DD] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#0D6E6E]">
                  {label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, [key]: form[key].filter((_, i) => i !== idx) })
                  }
                  className="text-xs text-[#9B3B2B] hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => {
                    const next = [...form[key]];
                    next[idx] = { ...next[idx], role: e.target.value };
                    setForm({ ...form, [key]: next });
                  }}
                  placeholder="Role"
                  className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-sm focus:border-[#0D6E6E] focus:outline-none"
                />
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => {
                    const next = [...form[key]];
                    next[idx] = { ...next[idx], company: e.target.value };
                    setForm({ ...form, [key]: next });
                  }}
                  placeholder="Company / Organization"
                  className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-sm focus:border-[#0D6E6E] focus:outline-none"
                />
                <input
                  type="text"
                  value={exp.duration}
                  onChange={(e) => {
                    const next = [...form[key]];
                    next[idx] = { ...next[idx], duration: e.target.value };
                    setForm({ ...form, [key]: next });
                  }}
                  placeholder="e.g. May 2025 - Jul 2025"
                  className="rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-sm focus:border-[#0D6E6E] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={exp.highlights}
                onChange={(e) => {
                  const next = [...form[key]];
                  next[idx] = { ...next[idx], highlights: e.target.value };
                  setForm({ ...form, [key]: next });
                }}
                placeholder="Key technical work or achievement..."
                className="w-full rounded-lg border border-[#DCD9D0] px-3 py-1.5 text-xs focus:border-[#0D6E6E] focus:outline-none"
              />
            </div>
          ))
        )}
      </section>

      {/* Career Preferences */}
      <section className="space-y-4">
        <div className="border-b border-[#E6E4DD] pb-2">
          <h3 className="text-sm font-semibold text-[#141619]">Career Preferences</h3>
          <p className="text-xs text-[#666A75]">
            Used for role (20%), sector (15%), and location (10%) match weighting.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C303A]">Preferred roles</label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ROLE_SUGGESTIONS.map((role) => {
              const active = form.preferredRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleChip('preferredRoles', role)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                      : 'border-[#DCD9D0] bg-white text-[#4A4E59] hover:bg-[#F5F4F0]'
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C303A]">Preferred sectors</label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SECTOR_OPTIONS.map((sector) => {
              const active = form.preferredSectors.includes(sector);
              return (
                <button
                  key={sector}
                  type="button"
                  onClick={() => toggleChip('preferredSectors', sector)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                      : 'border-[#DCD9D0] bg-white text-[#4A4E59] hover:bg-[#F5F4F0]'
                  }`}
                >
                  {sector}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C303A]">Preferred locations</label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LOCATION_SUGGESTIONS.map((loc) => {
              const active = form.preferredLocations.includes(loc);
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => toggleChip('preferredLocations', loc)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#0D6E6E] bg-[#E8F3F1] text-[#0D6E6E]'
                      : 'border-[#DCD9D0] bg-white text-[#4A4E59] hover:bg-[#F5F4F0]'
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TagInput
            label="Achievements & awards"
            values={form.achievements}
            onChange={(val) => setForm({ ...form, achievements: val })}
            placeholder="Hackathon winner, Dean's list..."
          />
          <TagInput
            label="Relevant interests"
            values={form.interests}
            onChange={(val) => setForm({ ...form, interests: val })}
            placeholder="Open source, Indic LLMs, developer tools..."
          />
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 border-t border-[#E6E4DD] pt-5">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0D6E6E] px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#0A5757] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving to MongoDB...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
