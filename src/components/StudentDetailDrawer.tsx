import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Course, Program, Student } from '../types/sis';
import { getStudentPortalPassword } from '../utils/auth';
import { formatShortDate, getInitials, STATUS_TEXT_CLASS } from '../utils/storage';

interface StudentDetailDrawerProps {
  student: Student | null;
  programs: Program[];
  courses: Course[];
  onClose: () => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onToggleCourse: (studentId: string, courseCode: string) => void;
}

export function StudentDetailDrawer({
  student,
  programs,
  courses,
  onClose,
  onEdit,
  onDelete,
  onToggleCourse,
}: StudentDetailDrawerProps) {
  const [selectedCourseToAdd, setSelectedCourseToAdd] = useState('');
  const [showPortalPass, setShowPortalPass] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setSelectedCourseToAdd('');
    setShowPortalPass(false);
    setCopiedId(false);
  }, [student?.id]);

  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [student, onClose]);

  if (!student) return null;

  const program = programs.find((p) => p.code === student.programCode);
  const enrolledCourses = courses.filter((c) => student.courseCodes.includes(c.code));
  const availableCourses = courses.filter((c) => !student.courseCodes.includes(c.code));
  const totalUnits = enrolledCourses.reduce((sum, c) => sum + c.units, 0);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Student profile for ${student.firstName} ${student.lastName}`}
    >
      <button
        type="button"
        aria-label="Close profile panel"
        onClick={onClose}
        className="fixed inset-0 bg-[#0A1D42]/35 cursor-pointer"
      />

      <div className="relative z-10 w-full max-w-lg bg-white h-full border-l border-[#DCE5F4] shadow-xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#DCE5F4] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EBF0F8] font-display text-sm font-bold text-[#102A63]">
              {getInitials(student.firstName, student.lastName)}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#0A1D42] truncate">
                {student.firstName} {student.lastName}
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] truncate">
                <span className="font-mono tabular-nums">{student.studentId}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className={`font-medium ${STATUS_TEXT_CLASS[student.status]}`}>
                  {student.status}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 text-[#64748B] hover:text-[#0A1D42] rounded-md cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Academic Summary Strip */}
          <div className="grid grid-cols-3 gap-4 pb-6 border-b border-[#DCE5F4]">
            <div>
              <p className="text-xs text-[#64748B]">Program</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0A1D42]">
                {student.programCode}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">{student.section}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Cumulative GPA</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0A1D42] tabular-nums">
                {student.gpa.toFixed(2)}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">{student.yearLevel}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Enrolled Units</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0A1D42] tabular-nums">
                {totalUnits} units
              </p>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                {enrolledCourses.length} courses
              </p>
            </div>
          </div>

          {/* Academic Details */}
          <section>
            <h3 className="font-display text-sm font-semibold text-[#0A1D42]">
              Academic Record
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748B]">Degree Program</dt>
                <dd className="text-right font-medium text-[#0A1D42]">
                  {program ? program.name : student.programCode}
                </dd>
              </div>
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
          </section>

          {/* Student Portal Access */}
          <section className="p-4 rounded-lg bg-[#FEF8DC]/60 border border-[#F5C518]/60 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-[#0A1D42]">
                <KeyRound className="h-3.5 w-3.5 text-[#8A6500]" />
                Student Portal Access
              </h3>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(student.studentId);
                    setCopiedId(true);
                    window.setTimeout(() => setCopiedId(false), 1600);
                  } catch {
                    // Clipboard unavailable
                  }
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#102A63] hover:underline cursor-pointer"
              >
                {copiedId ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#64748B]">Student ID Login</p>
                <p className="mt-0.5 font-mono font-semibold text-[#0A1D42]">
                  {student.studentId}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Portal Password</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="font-mono font-semibold text-[#0A1D42]">
                    {showPortalPass ? getStudentPortalPassword(student) : '••••••••'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPortalPass((prev) => !prev)}
                    aria-label={showPortalPass ? 'Hide password' : 'Show password'}
                    className="p-0.5 text-[#64748B] hover:text-[#0A1D42] cursor-pointer"
                  >
                    {showPortalPass ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Enrolled Courses */}
          <section className="pt-6 border-t border-[#DCE5F4]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[#0A1D42]">
                Enrolled Courses
              </h3>
              <span className="font-mono text-xs text-[#64748B] tabular-nums">
                {totalUnits} total units
              </span>
            </div>

            {enrolledCourses.length === 0 ? (
              <p className="mt-3 text-sm text-[#64748B]">
                No courses assigned for this term.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#EBF0F8]">
                {enrolledCourses.map((course) => (
                  <li key={course.code} className="py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0A1D42]">
                        <span className="font-mono text-xs font-semibold text-[#102A63] mr-2">
                          {course.code}
                        </span>
                        {course.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {course.units} units · {course.schedule} · {course.room}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleCourse(student.id, course.code)}
                      className="text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Drop
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {availableCourses.length > 0 && (
              <div className="mt-4 flex items-center gap-2">
                <select
                  value={selectedCourseToAdd}
                  onChange={(e) => setSelectedCourseToAdd(e.target.value)}
                  aria-label="Select course to enroll"
                  className="flex-1 h-9 px-3 text-xs bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                >
                  <option value="">Enroll in another course...</option>
                  {availableCourses.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.title} ({c.units}u)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!selectedCourseToAdd}
                  onClick={() => {
                    if (!selectedCourseToAdd) return;
                    onToggleCourse(student.id, selectedCourseToAdd);
                    setSelectedCourseToAdd('');
                  }}
                  className="inline-flex items-center gap-1 h-9 px-3 text-xs font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Enroll</span>
                </button>
              </div>
            )}
          </section>

          {/* Contact Information */}
          <section className="pt-6 border-t border-[#DCE5F4]">
            <h3 className="font-display text-sm font-semibold text-[#0A1D42]">
              Contact &amp; Personal Details
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#334155]">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#94A3B8] shrink-0" />
                <span className="truncate">{student.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#94A3B8] shrink-0" />
                <span className="font-mono text-xs tabular-nums">{student.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#94A3B8] shrink-0 mt-0.5" />
                <span>{student.address || 'No address on file'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-[#94A3B8] shrink-0" />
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
          </section>

          {/* Guardian */}
          <section className="pt-6 border-t border-[#DCE5F4]">
            <h3 className="font-display text-sm font-semibold text-[#0A1D42]">
              Emergency Contact
            </h3>
            <p className="mt-2 text-sm text-[#0A1D42] font-medium">
              {student.guardianName || 'Not provided'}
            </p>
            {student.guardianPhone && (
              <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                {student.guardianPhone}
              </p>
            )}
          </section>

          {/* Notes */}
          {student.notes && (
            <section className="pt-6 border-t border-[#DCE5F4]">
              <h3 className="font-display text-sm font-semibold text-[#0A1D42]">
                Registrar Notes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {student.notes}
              </p>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#DCE5F4] bg-[#F7F9FC] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onDelete(student)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B91C1C] bg-white border border-[#FECACA] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Record</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(student)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Student</span>
          </button>
        </div>
      </div>
    </div>
  );
}
