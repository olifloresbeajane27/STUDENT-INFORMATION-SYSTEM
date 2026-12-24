import { ArrowRight } from 'lucide-react';
import type { Course, Program, Student, YearLevel } from '../types/sis';
import { formatShortDate, getInitials, STATUS_TEXT_CLASS } from '../utils/storage';

interface OverviewViewProps {
  students: Student[];
  programs: Program[];
  courses: Course[];
  term: string;
  onSelectStudent: (student: Student) => void;
  onNavigateStudents: (filter?: { programCode?: string; status?: Student['status'] | 'All' }) => void;
  onOpenAddStudent: () => void;
}

const YEAR_LEVELS: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export function OverviewView({
  students,
  programs,
  courses,
  term,
  onSelectStudent,
  onNavigateStudents,
  onOpenAddStudent,
}: OverviewViewProps) {
  const totalStudents = students.length;
  const enrolledCount = students.filter((s) => s.status === 'Enrolled').length;
  const onLeaveCount = students.filter((s) => s.status === 'On Leave').length;
  const graduatedCount = students.filter((s) => s.status === 'Graduated').length;
  const avgGpa =
    totalStudents > 0
      ? students.reduce((sum, s) => sum + s.gpa, 0) / totalStudents
      : 0;

  const programStats = programs
    .map((program) => {
      const members = students.filter((s) => s.programCode === program.code);
      const enrolled = members.filter((s) => s.status === 'Enrolled').length;
      const gpa =
        members.length > 0
          ? members.reduce((sum, s) => sum + s.gpa, 0) / members.length
          : 0;
      return { program, count: members.length, enrolled, gpa };
    })
    .sort((a, b) => b.count - a.count);

  const maxProgramCount = Math.max(1, ...programStats.map((item) => item.count));

  const yearStats = YEAR_LEVELS.map((year) => ({
    year,
    count: students.filter((s) => s.yearLevel === year).length,
  }));

  const maxYearCount = Math.max(1, ...yearStats.map((y) => y.count));

  const recentStudents = [...students]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
            Enrollment Overview
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            <span>{term}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{programs.length} active programs</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{courses.length} offered courses</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateStudents({ status: 'All' })}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102A63] hover:text-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <span>View full directory</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4-column flat KPI strip separated by hairlines */}
      <section
        aria-label="Key enrollment metrics"
        className="bg-white border border-[#DCE5F4] border-t-4 border-t-[#F5C518] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-[#DCE5F4] lg:divide-x"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#64748B]">Total Students</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#0A1D42] tabular-nums">
            {totalStudents}
          </p>
          <p className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {graduatedCount} graduated · {onLeaveCount} on leave
          </p>
        </div>

        <div className="p-5 sm:p-6 border-l border-[#DCE5F4] lg:border-l-0">
          <p className="text-xs font-medium text-[#64748B]">Currently Enrolled</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#102A63] tabular-nums">
            {enrolledCount}
          </p>
          <p className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {totalStudents > 0 ? Math.round((enrolledCount / totalStudents) * 100) : 0}% of total records
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#64748B]">Average GPA</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#0A1D42] tabular-nums">
            {avgGpa.toFixed(2)}
          </p>
          <p className="mt-1.5 text-xs text-[#64748B]">4.00 grading scale</p>
        </div>

        <div className="p-5 sm:p-6 border-l border-[#DCE5F4] lg:border-l-0">
          <p className="text-xs font-medium text-[#64748B]">Academic Programs</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#0A1D42] tabular-nums">
            {programs.length}
          </p>
          <p className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {courses.length} active course sections
          </p>
        </div>
      </section>

      {/* Distribution breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white border border-[#DCE5F4] rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#DCE5F4]">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0A1D42]">
                Enrollment by Program
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Select a program row to filter the student directory.
              </p>
            </div>
            <span className="font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
              {totalStudents} total
            </span>
          </div>

          <div className="mt-4 divide-y divide-[#EBF0F8] flex-1">
            {programStats.map(({ program, count, enrolled, gpa }, idx) => {
              const widthPct = (count / maxProgramCount) * 100;
              return (
                <button
                  key={program.code}
                  type="button"
                  onClick={() => onNavigateStudents({ programCode: program.code, status: 'All' })}
                  className="w-full py-3.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102A63] rounded-sm"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#102A63] mr-2">
                        {program.code}
                      </span>
                      <span className="text-sm font-medium text-[#0A1D42] group-hover:text-[#102A63] transition-colors">
                        {program.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                      <span className="hidden sm:inline">Avg {gpa.toFixed(2)}</span>
                      <span className="hidden sm:inline" aria-hidden="true">·</span>
                      <span className="font-mono font-medium text-[#0A1D42]">{count}</span>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-[#EBF0F8] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx === 0 ? 'bg-[#F5C518]' : 'bg-[#102A63]'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                    {enrolled} currently enrolled · {program.department}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DCE5F4] rounded-lg p-6 flex flex-col">
          <div className="pb-4 border-b border-[#DCE5F4]">
            <h2 className="font-display text-base font-semibold text-[#0A1D42]">
              Year Level Distribution
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Headcount across undergraduate standing levels.
            </p>
          </div>

          <div className="mt-5 space-y-4 flex-1">
            {yearStats.map(({ year, count }, idx) => {
              const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
              const barPct = (count / maxYearCount) * 100;
              return (
                <div key={year}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-[#0A1D42]">{year}</span>
                    <span className="font-mono text-xs text-[#475569] tabular-nums">
                      {count} students · {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#EBF0F8] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx % 2 === 1 ? 'bg-[#F5C518]' : 'bg-[#0A1D42]'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-[#DCE5F4] grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#64748B]">Dean&apos;s List (GPA ≥ 3.70)</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#0A1D42] tabular-nums">
                {students.filter((s) => s.gpa >= 3.7).length}
              </p>
            </div>
            <div>
              <p className="text-[#64748B]">Academic Watch (&lt; 3.00)</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#B91C1C] tabular-nums">
                {students.filter((s) => s.gpa < 3.0).length}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Recently Updated Students Table */}
      <section className="bg-white border border-[#DCE5F4] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE5F4] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0A1D42]">
              Recently Updated Records
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Click any row to inspect profile details or adjust course enrollment.
            </p>
          </div>
          {students.length === 0 && (
            <button
              type="button"
              onClick={onOpenAddStudent}
              className="px-3.5 py-2 text-xs font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Add First Student
            </button>
          )}
        </div>

        {recentStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#0A1D42]">No student records yet</p>
            <p className="mt-1 text-sm text-[#64748B]">
              Add your first student to populate enrollment metrics and summaries.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5F4] bg-[#F7F9FC] text-xs font-medium text-[#64748B]">
                  <th className="py-3 px-6 whitespace-nowrap">Student ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Name</th>
                  <th className="py-3 px-4 whitespace-nowrap">Program</th>
                  <th className="py-3 px-4 whitespace-nowrap">Standing</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">GPA</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF0F8] text-sm">
                {recentStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    className="hover:bg-[#F7F9FC] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-6 font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                      {student.studentId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF0F8] text-[11px] font-semibold text-[#102A63]">
                          {getInitials(student.firstName, student.lastName)}
                        </span>
                        <span className="font-medium text-[#0A1D42]">
                          {student.lastName}, {student.firstName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                      <span className="font-mono text-xs font-medium text-[#0A1D42]">
                        {student.programCode}
                      </span>
                      <span className="mx-1.5 text-[#C7D4EA]" aria-hidden="true">·</span>
                      <span className="text-xs text-[#64748B]">{student.section}</span>
                    </td>
                    <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                      {student.yearLevel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-medium text-[#0A1D42] tabular-nums whitespace-nowrap">
                      {student.gpa.toFixed(2)}
                    </td>
                    <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${STATUS_TEXT_CLASS[student.status]}`}>
                      {student.status}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatShortDate(student.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
