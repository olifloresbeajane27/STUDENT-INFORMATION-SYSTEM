import {
  BookOpen,
  GraduationCap,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Printer,
  User,
} from 'lucide-react';
import type { Course, Program, Student } from '../types/sis';
import { formatShortDate, getInitials } from '../utils/storage';

interface StudentPortalViewProps {
  student: Student;
  program: Program | undefined;
  courses: Course[];
  term: string;
  onSignOut: () => void;
}

export function StudentPortalView({
  student,
  program,
  courses,
  term,
  onSignOut,
}: StudentPortalViewProps) {
  const enrolledCourses = courses.filter((c) => student.courseCodes.includes(c.code));
  const totalUnits = enrolledCourses.reduce((sum, c) => sum + c.units, 0);

  const academicStanding =
    student.gpa >= 3.7
      ? { label: "Dean's List", className: 'text-[#8A6500] bg-[#FEF8DC] border-[#F5C518]/60' }
      : student.gpa >= 3.0
        ? { label: 'Good Standing', className: 'text-[#102A63] bg-[#EBF0F8] border-[#C7D4EA]' }
        : { label: 'Academic Watch', className: 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]' };

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0A1D42] flex flex-col">
      <div className="no-print h-1 w-full bg-[#F5C518]" aria-hidden="true" />

      {/* Header */}
      <header className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#DCE5F4]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0A1D42] text-[#F5C518] shrink-0">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-lg font-bold tracking-tight text-[#0A1D42] whitespace-nowrap">
                AcadCore
              </span>
              <span className="text-[#C7D4EA]" aria-hidden="true">/</span>
              <span className="text-sm font-medium text-[#475569] truncate">
                Student Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#EBF0F8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Summary</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0A1D42] rounded-md hover:bg-[#102A63] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 text-[#F5C518]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="print-full flex-1 max-w-[1100px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Student Identity Hero Card */}
        <section className="bg-[#0A1D42] text-white rounded-xl p-6 sm:p-8 border-b-4 border-b-[#F5C518]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5C518] font-display text-lg font-bold text-[#0A1D42]">
                {getInitials(student.firstName, student.lastName)}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-medium text-[#F5C518] tracking-wide">
                  ID: {student.studentId}
                </p>
                <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight truncate">
                  {student.firstName} {student.lastName}
                </h1>
                <p className="mt-1 text-sm text-[#DCE5F4] truncate">
                  {program ? `${program.code} — ${program.name}` : student.programCode}
                  <span className="mx-2 text-white/40" aria-hidden="true">·</span>
                  {student.yearLevel}
                  <span className="mx-2 text-white/40" aria-hidden="true">·</span>
                  {student.section}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white">
                {student.status}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F5C518] text-xs font-semibold text-[#0A1D42]">
                {term}
              </span>
            </div>
          </div>
        </section>

        {/* KPI Strip */}
        <section
          aria-label="Academic metrics"
          className="bg-white border border-[#DCE5F4] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-[#DCE5F4] lg:divide-x"
        >
          <div className="p-5">
            <p className="text-xs font-medium text-[#64748B]">Cumulative GPA</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0A1D42] tabular-nums">
              {student.gpa.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">4.00 scale</p>
          </div>
          <div className="p-5 border-l border-[#DCE5F4] lg:border-l-0">
            <p className="text-xs font-medium text-[#64748B]">Enrolled Units</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-[#102A63] tabular-nums">
              {totalUnits}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">Current term load</p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#64748B]">Courses Taken</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-[#0A1D42] tabular-nums">
              {enrolledCourses.length}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">Assigned subjects</p>
          </div>
          <div className="p-5 border-l border-[#DCE5F4] lg:border-l-0">
            <p className="text-xs font-medium text-[#64748B]">Academic Standing</p>
            <span
              className={`mt-2 inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-md border ${academicStanding.className}`}
            >
              {academicStanding.label}
            </span>
          </div>
        </section>

        {/* Enrolled Courses */}
        <section className="bg-white border border-[#DCE5F4] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#DCE5F4] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#EBF0F8] text-[#102A63]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#0A1D42]">
                  My Enrolled Courses
                </h2>
                <p className="text-xs text-[#64748B]">{term}</p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0A1D42] tabular-nums">
              {totalUnits} total units
            </span>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#64748B]">
              No courses are currently assigned to your record. Please contact the Registrar
              Office for course enrollment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE5F4] bg-[#F7F9FC] text-xs font-medium text-[#64748B]">
                    <th className="py-3 px-6 whitespace-nowrap">Code</th>
                    <th className="py-3 px-4 whitespace-nowrap">Course Title</th>
                    <th className="py-3 px-4 whitespace-nowrap">Instructor</th>
                    <th className="py-3 px-4 whitespace-nowrap">Schedule</th>
                    <th className="py-3 px-4 whitespace-nowrap">Room</th>
                    <th className="py-3 px-6 text-right whitespace-nowrap">Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF0F8] text-sm">
                  {enrolledCourses.map((course) => (
                    <tr key={course.code}>
                      <td className="py-3 px-6 font-mono text-xs font-semibold text-[#102A63] whitespace-nowrap">
                        {course.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#0A1D42] whitespace-nowrap">
                        {course.title}
                      </td>
                      <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                        {course.instructor}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#475569] whitespace-nowrap">
                        {course.schedule}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                        {course.room}
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs font-semibold text-[#0A1D42] tabular-nums whitespace-nowrap">
                        {course.units}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#FEF8DC]/50 border-t border-[#DCE5F4] text-xs font-semibold text-[#0A1D42]">
                    <td colSpan={5} className="py-3 px-6 text-right">
                      Total Enrolled Units
                    </td>
                    <td className="py-3 px-6 text-right font-mono tabular-nums">
                      {totalUnits}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>

        {/* Personal & Program Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#DCE5F4] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0A1D42] pb-3 border-b border-[#DCE5F4]">
              Personal &amp; Contact Information
            </h2>
            <ul className="space-y-3 text-sm text-[#334155]">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#102A63] shrink-0" />
                <span className="truncate">{student.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#102A63] shrink-0" />
                <span className="font-mono text-xs tabular-nums">
                  {student.phone || 'Not provided'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#102A63] shrink-0 mt-0.5" />
                <span>{student.address || 'No address on file'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-[#102A63] shrink-0" />
                <span>
                  {student.gender}
                  {student.dateOfBirth ? (
                    <>
                      <span className="mx-1.5 text-[#C7D4EA]" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-[#64748B] tabular-nums">
                        Born {formatShortDate(student.dateOfBirth)}
                      </span>
                    </>
                  ) : null}
                </span>
              </li>
            </ul>

            <div className="pt-4 border-t border-[#DCE5F4]">
              <p className="text-xs font-medium text-[#64748B]">Emergency Contact</p>
              <p className="mt-1 text-sm font-medium text-[#0A1D42]">
                {student.guardianName || 'Not provided'}
              </p>
              {student.guardianPhone && (
                <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                  {student.guardianPhone}
                </p>
              )}
            </div>
          </section>

          <section className="bg-white border border-[#DCE5F4] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0A1D42] pb-3 border-b border-[#DCE5F4]">
              Program &amp; Enrollment Details
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B]">Degree Program</dt>
                <dd className="text-right font-medium text-[#0A1D42]">
                  {program ? program.name : student.programCode}
                </dd>
              </div>
              {program && (
                <>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#64748B]">Department</dt>
                    <dd className="text-right text-[#0A1D42]">{program.department}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#64748B]">Program Chair</dt>
                    <dd className="text-right text-[#0A1D42]">{program.chairperson}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#64748B]">Curriculum Units</dt>
                    <dd className="text-right font-mono text-xs text-[#0A1D42] tabular-nums">
                      {program.totalUnits} units ({program.durationYears} yrs)
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B]">Date Enrolled</dt>
                <dd className="text-right font-mono text-xs text-[#0A1D42] tabular-nums">
                  {formatShortDate(student.enrolledDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B]">Last Updated</dt>
                <dd className="text-right font-mono text-xs text-[#0A1D42] tabular-nums">
                  {formatShortDate(student.updatedAt)}
                </dd>
              </div>
            </dl>

            {student.notes && (
              <div className="pt-4 border-t border-[#DCE5F4]">
                <p className="text-xs font-medium text-[#64748B]">Registrar Notes</p>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  {student.notes}
                </p>
              </div>
            )}
          </section>
        </div>

        <p className="no-print text-center text-xs text-[#64748B]">
          This is a read-only student record. To update personal details, reset your password,
          or change enrolled courses, please contact the Registrar Office.
        </p>
      </main>
    </div>
  );
}
