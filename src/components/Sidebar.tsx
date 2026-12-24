import {
  BarChart3,
  BookOpen,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Users,
  X,
} from 'lucide-react';
import type { UserAccount } from '../types/auth';
import type { AppView } from '../types/sis';
import { getAccountInitials } from '../utils/auth';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  term: string;
  studentCount: number;
  currentUser: UserAccount;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'programs', label: 'Programs', icon: GraduationCap },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export function Sidebar({
  activeView,
  onSelectView,
  term,
  studentCount,
  currentUser,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#DCE5F4]">
      <div className="flex h-16 items-center justify-between px-6 border-b border-[#DCE5F4]">
        <button
          type="button"
          onClick={() => {
            onSelectView('overview');
            onCloseMobile();
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#0A1D42] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0A1D42] text-[#F5C518]">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span>AcadCore</span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-[#64748B] hover:text-[#0A1D42] rounded-md cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#0A1D42] text-white border-l-4 border-l-[#F5C518]'
                  : 'text-[#475569] hover:bg-[#EBF0F8] hover:text-[#0A1D42]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#F5C518]' : 'text-[#64748B]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'students' && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-[#F5C518]' : 'text-[#64748B]'
                  }`}
                >
                  {studentCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-[#DCE5F4] space-y-3">
        <div className="flex items-center gap-2.5 px-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5C518] text-xs font-bold text-[#0A1D42]">
            {getAccountInitials(currentUser.fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#0A1D42] truncate">
              {currentUser.fullName}
            </p>
            <p className="text-[11px] text-[#64748B] truncate">{currentUser.role}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-2">
          <p className="text-[11px] text-[#64748B] truncate">{term}</p>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onSignOut();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#475569] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-[248px]">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#0A1D42]/35 backdrop-blur-[1px] cursor-pointer"
          />
          <div className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
