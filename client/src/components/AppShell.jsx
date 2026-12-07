import { useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Bookmark,
  PenLine,
  Kanban,
  UserCircle,
  Settings,
  ShieldAlert,
  Menu,
  X,
  Upload,
} from 'lucide-react';
import { ReachoutLogo } from './BrandMark.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { ToastContainer } from './ToastContainer.jsx';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/saved', label: 'Saved', icon: Bookmark },
  { to: '/compose', label: 'Composer', icon: PenLine },
  { to: '/outreach', label: 'Outreach', icon: Kanban },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, ready, error, retryBootstrap } = useWorkspace();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141619]">
      {/* Demo safety mode banner */}
      <div className="border-b border-[#E7DAB8] bg-[#FCF9F2] px-4 py-2 text-center text-xs text-[#6E4B10]">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B45309]" />
          <span className="font-medium">
            Demo safety mode: Emails can only be test-sent to your own address. Founder outreach is disabled.
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E6E4DD] lg:bg-white lg:min-h-[calc(100vh-33px)]">
          <div className="flex h-14 items-center justify-between border-b border-[#E6E4DD] px-5">
            <Link to="/" className="focus:outline-none">
              <ReachoutLogo />
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EBF4F3] text-[#0D6E6E]'
                      : 'text-[#4A4E59] hover:bg-[#F5F4F0] hover:text-[#141619]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-[#E6E4DD] p-4">
            <div className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] p-3">
              <p className="text-xs font-medium text-[#141619]">
                {profile?.name ? profile.name : 'Workspace Profile'}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#666A75]">
                {profile?.skills?.length
                  ? `${profile.skills.length} skills · ${profile.university || 'Ready for matching'}`
                  : 'Upload resume to sharpen matches'}
              </p>
              <Link
                to="/onboarding"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#DCD9D0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
              >
                <Upload className="h-3 w-3" />
                <span>{profile?.onboardingCompleted ? 'Re-upload resume' : 'Start onboarding'}</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile Header */}
          <header className="flex h-14 items-center justify-between border-b border-[#E6E4DD] bg-white px-4 lg:hidden">
            <Link to="/">
              <ReachoutLogo />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg border border-[#E6E4DD] p-2 text-[#373B47] hover:bg-[#F5F4F0]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </header>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="border-b border-[#E6E4DD] bg-white px-4 py-3 lg:hidden">
              <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                        isActive
                          ? 'bg-[#EBF4F3] text-[#0D6E6E]'
                          : 'text-[#4A4E59] hover:bg-[#F5F4F0]'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          )}

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            {!ready ? (
              <div className="mx-auto max-w-5xl space-y-4 py-8">
                <div className="h-7 w-56 animate-pulse rounded-md bg-[#EAE8E0]" />
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="h-24 animate-pulse rounded-xl bg-[#EAE8E0]" />
                  <div className="h-24 animate-pulse rounded-xl bg-[#EAE8E0]" />
                  <div className="h-24 animate-pulse rounded-xl bg-[#EAE8E0]" />
                </div>
              </div>
            ) : error ? (
              <div className="mx-auto max-w-xl rounded-xl border border-[#F2CFC7] bg-white p-6 text-center">
                <p className="text-sm font-semibold text-[#9B3B2B]">Workspace connection error</p>
                <p className="mt-1.5 text-xs text-[#5A5D6A]">{error}</p>
                <button
                  type="button"
                  onClick={retryBootstrap}
                  className="mt-4 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
                >
                  Retry connection
                </button>
              </div>
            ) : (
              <div className="mx-auto max-w-6xl" key={location.pathname}>
                <Outlet />
              </div>
            )}
          </main>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}
