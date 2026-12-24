import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Course, Program, Student, StudentStatus, YearLevel } from '../types/sis';
import { DEFAULT_STUDENT_PASSWORD } from '../utils/auth';
import { generateStudentId } from '../utils/storage';

interface StudentFormModalProps {
  open: boolean;
  editingStudent: Student | null;
  existingStudents: Student[];
  programs: Program[];
  courses: Course[];
  onClose: () => void;
  onSave: (data: Omit<Student, 'id' | 'updatedAt'>, existingId?: string) => void;
}

const YEAR_LEVELS: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const STATUSES: StudentStatus[] = ['Enrolled', 'On Leave', 'Graduated', 'Dropped'];
const GENDERS: Student['gender'][] = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

export function StudentFormModal({
  open,
  editingStudent,
  existingStudents,
  programs,
  courses,
  onClose,
  onSave,
}: StudentFormModalProps) {
  const [studentId, setStudentId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2005-01-15');
  const [gender, setGender] = useState<Student['gender']>('Female');
  const [address, setAddress] = useState('');
  const [programCode, setProgramCode] = useState(programs[0]?.code ?? 'BSIT');
  const [yearLevel, setYearLevel] = useState<YearLevel>('1st Year');
  const [section, setSection] = useState('BSIT-1A');
  const [gpa, setGpa] = useState('3.50');
  const [status, setStatus] = useState<StudentStatus>('Enrolled');
  const [enrolledDate, setEnrolledDate] = useState(new Date().toISOString().slice(0, 10));
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [courseCodes, setCourseCodes] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [portalPassword, setPortalPassword] = useState(DEFAULT_STUDENT_PASSWORD);
  const [showPortalPassword, setShowPortalPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingStudent) {
      setStudentId(editingStudent.studentId);
      setFirstName(editingStudent.firstName);
      setLastName(editingStudent.lastName);
      setEmail(editingStudent.email);
      setPhone(editingStudent.phone);
      setDateOfBirth(editingStudent.dateOfBirth);
      setGender(editingStudent.gender);
      setAddress(editingStudent.address);
      setProgramCode(editingStudent.programCode);
      setYearLevel(editingStudent.yearLevel);
      setSection(editingStudent.section);
      setGpa(editingStudent.gpa.toFixed(2));
      setStatus(editingStudent.status);
      setEnrolledDate(editingStudent.enrolledDate);
      setGuardianName(editingStudent.guardianName);
      setGuardianPhone(editingStudent.guardianPhone);
      setCourseCodes(editingStudent.courseCodes);
      setNotes(editingStudent.notes);
      setPortalPassword(editingStudent.portalPassword || DEFAULT_STUDENT_PASSWORD);
      setShowPortalPassword(false);
    } else {
      const defaultProg = programs[0]?.code ?? 'BSIT';
      setStudentId(generateStudentId(existingStudents));
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('+63 ');
      setDateOfBirth('2005-06-15');
      setGender('Female');
      setAddress('');
      setProgramCode(defaultProg);
      setYearLevel('1st Year');
      setSection(`${defaultProg}-1A`);
      setGpa('3.50');
      setStatus('Enrolled');
      setEnrolledDate(new Date().toISOString().slice(0, 10));
      setGuardianName('');
      setGuardianPhone('');
      setCourseCodes(courses.slice(0, 2).map((c) => c.code));
      setNotes('');
      setPortalPassword(DEFAULT_STUDENT_PASSWORD);
      setShowPortalPassword(false);
    }
  }, [open, editingStudent, existingStudents, programs, courses]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleCourse = (code: string) => {
    setCourseCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = studentId.trim();
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();
    const parsedGpa = Number.parseFloat(gpa);

    if (!trimmedId || !trimmedFirst || !trimmedLast || !trimmedEmail) {
      setError('Please complete Student ID, First Name, Last Name, and Email.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const duplicateId = existingStudents.some(
      (s) => s.studentId.toLowerCase() === trimmedId.toLowerCase() && s.id !== editingStudent?.id
    );
    if (duplicateId) {
      setError(`Student ID "${trimmedId}" is already assigned to another record.`);
      return;
    }

    if (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
      setError('GPA must be between 0.00 and 4.00.');
      return;
    }

    const trimmedPassword = portalPassword.trim();
    if (trimmedPassword.length < 4) {
      setError('Student portal password must be at least 4 characters.');
      return;
    }

    onSave(
      {
        studentId: trimmedId,
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: trimmedEmail,
        phone: phone.trim(),
        dateOfBirth,
        gender,
        address: address.trim(),
        programCode,
        yearLevel,
        section: section.trim() || `${programCode}-${yearLevel.charAt(0)}A`,
        gpa: Number(parsedGpa.toFixed(2)),
        status,
        enrolledDate,
        guardianName: guardianName.trim(),
        guardianPhone: guardianPhone.trim(),
        courseCodes,
        notes: notes.trim(),
        portalPassword: trimmedPassword,
      },
      editingStudent?.id
    );
  };

  const inputClass =
    'mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
    >
      <div className="fixed inset-0 bg-[#0A1D42]/40" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white border border-[#DCE5F4] rounded-lg shadow-xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE5F4] flex items-center justify-between gap-4">
          <h2
            id="student-form-title"
            className="font-display text-lg font-bold text-[#0A1D42]"
          >
            {editingStudent ? 'Edit Student Record' : 'Add New Student'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="p-1 text-[#64748B] hover:text-[#0A1D42] rounded-md cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {error && (
              <div
                role="alert"
                className="px-4 py-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-student-id">
                  Student ID *
                </label>
                <input
                  id="f-student-id"
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-first-name">
                  First Name *
                </label>
                <input
                  id="f-first-name"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Andrea"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-last-name">
                  Last Name *
                </label>
                <input
                  id="f-last-name"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Navarro"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-email">
                  Email Address *
                </label>
                <input
                  id="f-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@acadcore.edu"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-phone">
                  Phone Number
                </label>
                <input
                  id="f-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-program">
                  Program
                </label>
                <select
                  id="f-program"
                  value={programCode}
                  onChange={(e) => setProgramCode(e.target.value)}
                  className={inputClass}
                >
                  {programs.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-year">
                  Year Level
                </label>
                <select
                  id="f-year"
                  value={yearLevel}
                  onChange={(e) => setYearLevel(e.target.value as YearLevel)}
                  className={inputClass}
                >
                  {YEAR_LEVELS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-section">
                  Section
                </label>
                <input
                  id="f-section"
                  type="text"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder="BSIT-2A"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-gpa">
                  GPA (0.00–4.00)
                </label>
                <input
                  id="f-gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={gpa}
                  onChange={(e) => setGpa(e.target.value)}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-status">
                  Enrollment Status
                </label>
                <select
                  id="f-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StudentStatus)}
                  className={inputClass}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-enrolled-date">
                  Enrolled Date
                </label>
                <input
                  id="f-enrolled-date"
                  type="date"
                  value={enrolledDate}
                  onChange={(e) => setEnrolledDate(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-dob">
                  Date of Birth
                </label>
                <input
                  id="f-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-gender">
                  Gender
                </label>
                <select
                  id="f-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Student['gender'])}
                  className={inputClass}
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155]" htmlFor="f-address">
                Residential Address
              </label>
              <input
                id="f-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, City"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-guardian">
                  Emergency Contact Name
                </label>
                <input
                  id="f-guardian"
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="f-guardian-phone">
                  Emergency Contact Phone
                </label>
                <input
                  id="f-guardian-phone"
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#334155] mb-2">
                Assigned Courses ({courseCodes.length} selected)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 border border-[#DCE5F4] rounded-md bg-[#F7F9FC]">
                {courses.map((course) => {
                  const checked = courseCodes.includes(course.code);
                  return (
                    <label
                      key={course.code}
                      className="flex items-start gap-2 text-xs text-[#334155] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCourse(course.code)}
                        className="mt-0.5 rounded border-[#C7D4EA] text-[#102A63] focus:ring-[#102A63]"
                      />
                      <span>
                        <span className="font-mono font-semibold text-[#0A1D42]">
                          {course.code}
                        </span>{' '}
                        {course.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Student Portal Account (created/managed exclusively by Registrar) */}
            <div className="p-4 rounded-lg bg-[#FEF8DC]/60 border border-[#F5C518]/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1D42]">
                  <KeyRound className="h-3.5 w-3.5 text-[#8A6500]" />
                  Student Portal Account
                </p>
                <span className="text-[11px] font-medium text-[#8A6500]">
                  Managed by Registrar
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#0A1D42]">
                    Sign-In Student ID
                  </label>
                  <div className="mt-1 h-9 px-3 flex items-center text-sm font-mono text-[#0A1D42] bg-white/80 border border-[#DCE5F4] rounded-md">
                    {studentId || '—'}
                  </div>
                </div>
                <div>
                  <label
                    className="block text-xs font-medium text-[#0A1D42]"
                    htmlFor="f-portal-password"
                  >
                    Portal Password *
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="f-portal-password"
                      type={showPortalPassword ? 'text' : 'password'}
                      required
                      value={portalPassword}
                      onChange={(e) => setPortalPassword(e.target.value)}
                      placeholder="Set student password"
                      className="w-full h-9 pl-3 pr-9 text-sm font-mono bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPortalPassword((prev) => !prev)}
                      aria-label={showPortalPassword ? 'Hide password' : 'Show password'}
                      className="p-1 text-[#64748B] hover:text-[#0A1D42] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      {showPortalPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#475569]">
                The student uses their Student ID number and this password to sign in to the
                Student Portal.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#334155]" htmlFor="f-notes">
                Registrar Notes
              </label>
              <textarea
                id="f-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Scholarships, transfer credits, advisories..."
                className="mt-1 w-full px-3 py-2 text-sm bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
              />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-[#DCE5F4] bg-[#F7F9FC] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#334155] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer"
            >
              {editingStudent ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
