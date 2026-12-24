import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  IdCard,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { PortalRole } from '../types/auth';

interface AuthPageProps {
  roleTab: PortalRole;
  studentCount: number;
  programCount: number;
  courseCount: number;
  term: string;
  onChangeRoleTab: (role: PortalRole) => void;
  onBackToLanding: () => void;
  onRegistrarSignIn: (email: string, password: string) => { ok: boolean; error?: string };
  onStudentSignIn: (studentId: string, password: string) => { ok: boolean; error?: string };
}

export function AuthPage({
  roleTab,
  studentCount,
  programCount,
  courseCount,
  term,
  onChangeRoleTab,
  onBackToLanding,
  onRegistrarSignIn,
  onStudentSignIn,
}: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchRole = (next: PortalRole) => {
    setError(null);
    setPassword('');
    setShowPassword(false);
    onChangeRoleTab(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (roleTab === 'registrar') {
      if (!email.trim() || !password) {
        setError('Please enter your email address and password.');
        return;
      }
      const res = onRegistrarSignIn(email, password);
      if (!res.ok) {
        setError(res.error ?? 'Invalid registrar credentials.');
      }
      return;
    }

    if (!studentId.trim() || !password) {
      setError('Please enter your Student ID number and password.');
      return;
    }
    const res = onStudentSignIn(studentId, password);
    if (!res.ok) {
      setError(res.error ?? 'Invalid Student ID number or password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left institutional branding panel (Navy + Yellow) */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#0A1D42] text-white flex-col justify-between p-10 xl:p-12 border-r-4 border-r-[#F5C518]">
        <div>
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#F5C518] text-[#0A1D42]">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">AcadCore</span>
          </button>

          <div className="mt-14 space-y-4 max-w-md">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C518]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5C518]" />
              {term}
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight leading-tight">
              Official Student Information System Portal.
            </h1>
            <p className="text-sm leading-relaxed text-[#DCE5F4]">
              Registrar personnel administer academic records and issue student credentials.
              Students sign in with their Student ID number to view their personal record and
              enrolled courses.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-y border-white/15 py-5 max-w-md">
            <div>
              <p className="font-mono text-2xl font-semibold text-[#F5C518] tabular-nums">
                {studentCount}
              </p>
              <p className="text-xs text-[#DCE5F4] mt-0.5">Students</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                {programCount}
              </p>
              <p className="text-xs text-[#DCE5F4] mt-0.5">Programs</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                {courseCount}
              </p>
              <p className="text-xs text-[#DCE5F4] mt-0.5">Courses</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 max-w-md text-xs text-[#DCE5F4]">
          <p className="font-semibold text-white">Authorized Access Only</p>
          <p className="leading-relaxed text-white/75">
            Public registration is disabled. All student portal accounts are created and
            maintained exclusively by the Registrar Office.
          </p>
        </div>
      </aside>

      {/* Right form panel (White) */}
      <main className="lg:col-span-7 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0A1D42] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </button>

          <div className="lg:hidden flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0A1D42] text-[#F5C518]">
              <GraduationCap className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold text-[#0A1D42]">AcadCore</span>
          </div>
        </div>

        <div className="w-full max-w-[440px] mx-auto my-8">
          <div className="bg-white border border-[#DCE5F4] border-t-4 border-t-[#0A1D42] rounded-xl p-6 sm:p-8 shadow-sm">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
                {roleTab === 'registrar' ? 'Registrar Sign In' : 'Student Sign In'}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                {roleTab === 'registrar'
                  ? 'Enter your authorized Registrar email and password.'
                  : 'Enter your Student ID number and password issued by the Registrar.'}
              </p>
            </div>

            {/* Role switcher tabs */}
            <div className="mt-6 grid grid-cols-2 p-1 bg-[#EBF0F8] rounded-md border border-[#DCE5F4]">
              <button
                type="button"
                onClick={() => switchRole('registrar')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  roleTab === 'registrar'
                    ? 'bg-[#0A1D42] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0A1D42]'
                }`}
              >
                <ShieldCheck
                  className={`h-3.5 w-3.5 ${
                    roleTab === 'registrar' ? 'text-[#F5C518]' : ''
                  }`}
                />
                <span>Registrar</span>
              </button>
              <button
                type="button"
                onClick={() => switchRole('student')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  roleTab === 'student'
                    ? 'bg-[#F5C518] text-[#0A1D42] shadow-xs'
                    : 'text-[#475569] hover:text-[#0A1D42]'
                }`}
              >
                <IdCard className="h-3.5 w-3.5" />
                <span>Student</span>
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 px-3.5 py-2.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {roleTab === 'registrar' ? (
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-xs font-medium text-[#0A1D42] mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@acadcore.edu"
                      className="w-full pl-9 pr-3 py-2 text-sm text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:border-[#102A63] focus:ring-2 focus:ring-[#102A63]/15"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="signin-student-id"
                    className="block text-xs font-medium text-[#0A1D42] mb-1.5"
                  >
                    Student ID Number
                  </label>
                  <div className="relative">
                    <IdCard className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signin-student-id"
                      type="text"
                      autoComplete="username"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. 2026-00104"
                      className="w-full pl-9 pr-3 py-2 font-mono text-sm text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:border-[#102A63] focus:ring-2 focus:ring-[#102A63]/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-medium text-[#0A1D42] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2 text-sm text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:border-[#102A63] focus:ring-2 focus:ring-[#102A63]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 text-[#64748B] hover:text-[#0A1D42] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  roleTab === 'registrar'
                    ? 'text-white bg-[#0A1D42] hover:bg-[#102A63]'
                    : 'text-[#0A1D42] bg-[#F5C518] hover:bg-[#EAB308]'
                }`}
              >
                <span>
                  {roleTab === 'registrar' ? 'Sign In as Registrar' : 'Sign In as Student'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#DCE5F4] text-center">
              <p className="text-xs text-[#64748B] leading-relaxed">
                {roleTab === 'registrar'
                  ? 'Only the Registrar can register and manage student accounts.'
                  : 'Don’t have your Student ID credentials yet? Contact the Registrar Office to have your account created.'}
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-[#64748B]">
          AcadCore Student Information System · {term}
        </p>
      </main>
    </div>
  );
}
