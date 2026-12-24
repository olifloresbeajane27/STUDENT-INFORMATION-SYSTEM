import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  GraduationCap,
  IdCard,
  LayoutGrid,
  Menu,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { PortalRole } from '../types/auth';
import type { Course, Program, Student, YearLevel } from '../types/sis';

interface LandingPageProps {
  term: string;
  students: Student[];
  programs: Program[];
  courses: Course[];
  onGoSignIn: (role: PortalRole) => void;
}

const YEAR_LEVELS: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const FEATURES = [
  {
    icon: LayoutGrid,
    title: 'Enrollment Overview',
    description:
      'Live headcounts, enrollment percentages, average GPA, program bars, and year-level breakdowns at a glance.',
  },
  {
    icon: Users,
    title: 'Registrar-Managed Directory',
    description:
      'Only the Registrar can add, edit, or remove student records with full validation, filters, and multi-column sorting.',
  },
  {
    icon: IdCard,
    title: 'Student ID Portal Access',
    description:
      'Each student added by the Registrar receives a Student ID login to inspect their own profile, GPA, and course load.',
  },
  {
    icon: GraduationCap,
    title: 'Academic Programs',
    description:
      'Organize degree programs by department, track per-program enrollment counts and GPA, and filter rosters instantly.',
  },
  {
    icon: BookOpen,
    title: 'Course Catalog',
    description:
      'Manage offered subjects, unit loads, schedules, and instructors with expandable enrolled student lists.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Reports & Backups',
    description:
      'Print clean academic term summaries, export filtered CSV spreadsheets, and save or restore JSON backups.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Registrar adds student records',
    description:
      'Authorized Registrar staff create student profiles, assign programs and courses, and set each student’s portal password.',
  },
  {
    step: '02',
    title: 'Students sign in by ID number',
    description:
      'Students access their personal read-only portal using the Student ID number and password issued by the Registrar.',
  },
  {
    step: '03',
    title: 'Track analytics & export reports',
    description:
      'Review live program distributions, export CSV rosters, print formatted term summaries, and keep JSON backups ready.',
  },
];

export function LandingPage({
  term,
  students,
  programs,
  courses,
  onGoSignIn,
}: LandingPageProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const enrolledCount = students.filter((s) => s.status === 'Enrolled').length;
  const avgGpa =
    students.length > 0
      ? students.reduce((sum, s) => sum + s.gpa, 0) / students.length
      : 0;

  const topPrograms = programs
    .map((p) => ({
      code: p.code,
      name: p.name,
      count: students.filter((s) => s.programCode === p.code).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const maxProgCount = Math.max(1, ...topPrograms.map((p) => p.count));

  const yearStats = YEAR_LEVELS.map((year) => ({
    year,
    count: students.filter((s) => s.yearLevel === year).length,
  }));
  const maxYearCount = Math.max(1, ...yearStats.map((y) => y.count));

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0A1D42] flex flex-col">
      {/* Subtle sun-yellow institutional accent strip */}
      <div className="h-1 w-full bg-[#F5C518]" aria-hidden="true" />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#DCE5F4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0A1D42] text-[#F5C518]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#0A1D42]">
              AcadCore
            </span>
          </a>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
          >
            <a href="#features" className="hover:text-[#0A1D42] transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-[#0A1D42] transition-colors">
              How it works
            </a>
            <a href="#portal-access" className="hover:text-[#0A1D42] transition-colors">
              Portal Access
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onGoSignIn('student')}
              className="px-4 py-2 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#EBF0F8] transition-colors cursor-pointer whitespace-nowrap"
            >
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => onGoSignIn('registrar')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 text-[#F5C518]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden p-2 -mr-2 text-[#475569] hover:text-[#0A1D42] rounded-md cursor-pointer"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#DCE5F4] bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-[#475569]">
              <a
                href="#features"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 hover:text-[#0A1D42]"
              >
                Features
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 hover:text-[#0A1D42]"
              >
                How it works
              </a>
              <a
                href="#portal-access"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 hover:text-[#0A1D42]"
              >
                Portal Access
              </a>
            </div>
            <div className="pt-3 border-t border-[#DCE5F4] flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onGoSignIn('student');
                }}
                className="w-full px-4 py-2 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#EBF0F8] cursor-pointer"
              >
                Student Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onGoSignIn('registrar');
                }}
                className="w-full px-4 py-2 text-sm font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] cursor-pointer"
              >
                Registrar Sign In
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#DCE5F4] bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF8DC] border border-[#F5C518]/60 text-xs font-semibold text-[#8A6500]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308]" />
                <span>Student Information System</span>
                <span className="text-[#EAB308]" aria-hidden="true">·</span>
                <span>{term}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-[44px] font-bold tracking-tight leading-[1.12] text-[#0A1D42]">
                Academic clarity built on stability, integrity, and excellence.
              </h1>

              <p className="text-base leading-relaxed text-[#475569] max-w-xl">
                AcadCore gives the Registrar Office one authoritative workspace to manage
                student records, degree programs, and course loads—while giving students
                direct access to their own records through their Student ID number.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onGoSignIn('registrar')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0A1D42] rounded-md hover:bg-[#102A63] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="h-4 w-4 text-[#F5C518]" />
                  <span>Registrar Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoSignIn('student')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0A1D42] bg-[#F5C518] rounded-md hover:bg-[#EAB308] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Student Sign In</span>
                </button>
              </div>

              <p className="text-xs text-[#64748B]">
                Student accounts are created and managed exclusively by the Registrar Office.
              </p>
            </div>

            {/* Live Analytics Preview Card (Charts only — no individual student names) */}
            <div className="lg:col-span-6">
              <div className="bg-[#F7F9FC] border border-[#DCE5F4] rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="bg-white border border-[#DCE5F4] rounded-lg overflow-hidden">
                  {/* Mock window bar */}
                  <div className="px-4 py-3 border-b border-[#DCE5F4] flex items-center justify-between gap-3 bg-[#0A1D42] text-white">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F5C518]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                      <span className="ml-2 text-xs font-medium text-white/90">
                        AcadCore / Enrollment Analytics
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#F5C518] font-medium">
                      Live summary
                    </span>
                  </div>

                  {/* Mini KPI strip */}
                  <div className="grid grid-cols-3 divide-x divide-[#DCE5F4] border-b border-[#DCE5F4]">
                    <div className="p-3.5 sm:p-4">
                      <p className="text-[11px] text-[#64748B]">Students</p>
                      <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#0A1D42] tabular-nums">
                        {students.length}
                      </p>
                    </div>
                    <div className="p-3.5 sm:p-4">
                      <p className="text-[11px] text-[#64748B]">Enrolled</p>
                      <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#102A63] tabular-nums">
                        {enrolledCount}
                      </p>
                    </div>
                    <div className="p-3.5 sm:p-4 bg-[#FEF8DC]/45">
                      <p className="text-[11px] text-[#8A6500]">Avg GPA</p>
                      <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#0A1D42] tabular-nums">
                        {avgGpa.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Program distribution chart */}
                  <div className="p-4 border-b border-[#DCE5F4] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1D42]">Program Distribution</span>
                      <span className="font-mono text-[#64748B]">{programs.length} programs</span>
                    </div>
                    <div className="space-y-2.5">
                      {topPrograms.map((item, idx) => (
                        <div key={item.code} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="truncate pr-2 text-[#475569]">
                              <span className="font-mono font-semibold text-[#102A63] mr-1.5">
                                {item.code}
                              </span>
                              {item.name}
                            </span>
                            <span className="font-mono font-medium text-[#0A1D42] tabular-nums shrink-0">
                              {item.count}
                            </span>
                          </div>
                          <div className="h-2 w-full bg-[#EBF0F8] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                idx === 0 ? 'bg-[#F5C518]' : 'bg-[#102A63]'
                              }`}
                              style={{ width: `${(item.count / maxProgCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Year Level Breakdown chart */}
                  <div className="p-4 space-y-3 bg-[#F7F9FC]/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0A1D42]">Year Level Standing</span>
                      <span className="font-mono text-[#64748B] tabular-nums">
                        {courses.length} active courses
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-3 items-end pt-1">
                      {yearStats.map(({ year, count }, idx) => {
                        const heightPct = Math.max(18, Math.round((count / maxYearCount) * 100));
                        return (
                          <div key={year} className="flex flex-col items-center gap-1.5">
                            <span className="font-mono text-[11px] font-semibold text-[#0A1D42] tabular-nums">
                              {count}
                            </span>
                            <div className="w-full h-14 bg-[#EBF0F8] rounded-t-md flex items-end overflow-hidden">
                              <div
                                className={`w-full rounded-t-md ${
                                  idx % 2 === 1 ? 'bg-[#F5C518]' : 'bg-[#0A1D42]'
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-medium text-[#64748B] whitespace-nowrap">
                              {year}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Flat Metrics Strip */}
        <section aria-label="Workspace snapshot" className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-10">
          <div className="bg-white border border-[#DCE5F4] border-t-4 border-t-[#F5C518] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-[#DCE5F4] lg:divide-x">
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#64748B]">Registered Students</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0A1D42] tabular-nums">
                {students.length}
              </p>
            </div>
            <div className="p-5 sm:p-6 border-l border-[#DCE5F4] lg:border-l-0">
              <p className="text-xs font-medium text-[#64748B]">Academic Programs</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0A1D42] tabular-nums">
                {programs.length}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-[#64748B]">Offered Courses</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0A1D42] tabular-nums">
                {courses.length}
              </p>
            </div>
            <div className="p-5 sm:p-6 border-l border-[#DCE5F4] lg:border-l-0">
              <p className="text-xs font-medium text-[#64748B]">Account Control</p>
              <p className="mt-1.5 font-display text-lg font-bold text-[#102A63]">
                Registrar Only
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6500]">
              Capabilities
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A1D42]">
              Built for Registrar authority and Student clarity.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569]">
              Every module is designed for reliable academic recordkeeping, structured access
              control, and smooth everyday operation.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-white border border-[#DCE5F4] rounded-lg p-6 hover:border-[#102A63]/40 transition-colors"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#0A1D42] text-[#F5C518]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#0A1D42]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="border-y border-[#DCE5F4] bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6500]">
                  How it works
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0A1D42]">
                  Structured access from enrollment to graduation.
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                <BarChart3 className="h-4 w-4 text-[#102A63]" />
                <span>Saved automatically in this browser</span>
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="border border-[#DCE5F4] border-t-2 border-t-[#102A63] rounded-lg p-6 bg-[#F7F9FC]"
                >
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#FEF8DC] border border-[#F5C518]/60 font-mono text-xs font-semibold text-[#8A6500]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-[#0A1D42]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Portal Access Banner */}
        <section id="portal-access" className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16">
          <div className="bg-[#0A1D42] text-white rounded-xl p-8 sm:p-12 border-b-4 border-b-[#F5C518] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F5C518]">
                Portal Access
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Sign in with your assigned role.
              </h2>
              <p className="text-sm leading-relaxed text-[#DCE5F4] max-w-xl">
                Registrar staff manage records, programs, and student credentials. Students
                sign in using their issued Student ID number to view their personal profile
                and enrolled courses.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={() => onGoSignIn('registrar')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0A1D42] bg-[#F5C518] rounded-md hover:bg-[#EAB308] transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Sign In as Registrar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onGoSignIn('student')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 border border-white/25 rounded-md hover:bg-white/20 transition-colors cursor-pointer"
              >
                <IdCard className="h-4 w-4 text-[#F5C518]" />
                <span>Sign In as Student (ID Number)</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DCE5F4] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-[#0A1D42]">AcadCore</span>
            <span aria-hidden="true">·</span>
            <span>Student Information System</span>
            <span aria-hidden="true">·</span>
            <span>{term}</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onGoSignIn('registrar')}
              className="hover:text-[#0A1D42] font-medium cursor-pointer"
            >
              Registrar Sign In
            </button>
            <button
              type="button"
              onClick={() => onGoSignIn('student')}
              className="hover:text-[#0A1D42] font-medium cursor-pointer"
            >
              Student Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
