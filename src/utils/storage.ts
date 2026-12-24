import { INITIAL_SIS_STATE } from '../data/seedData';
import type { Program, SISState, Student } from '../types/sis';

const STORAGE_KEY = 'acadcore_sis_state_v1';

export function loadSISState(): SISState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_SIS_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<SISState>;
    if (
      !parsed ||
      !Array.isArray(parsed.students) ||
      !Array.isArray(parsed.programs) ||
      !Array.isArray(parsed.courses)
    ) {
      return INITIAL_SIS_STATE;
    }
    return {
      term: typeof parsed.term === 'string' && parsed.term ? parsed.term : INITIAL_SIS_STATE.term,
      students: parsed.students,
      programs: parsed.programs,
      courses: parsed.courses,
    };
  } catch {
    return INITIAL_SIS_STATE;
  }
}

export function saveSISState(state: SISState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateStudentId(existingStudents: Student[]): string {
  const year = new Date().getFullYear();
  const maxSeq = existingStudents.reduce((max, s) => {
    const parts = s.studentId.split('-');
    const num = Number.parseInt(parts[1] ?? '0', 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 185);
  return `${year}-${String(maxSeq + 1).padStart(5, '0')}`;
}

export function generateRecordId(): string {
  return `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function escapeCSVCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportStudentsCSV(students: Student[], filename = 'acadcore-students.csv'): void {
  const headers = [
    'Student ID',
    'Last Name',
    'First Name',
    'Email',
    'Phone',
    'Program',
    'Year Level',
    'Section',
    'GPA',
    'Status',
    'Enrolled Date',
    'Courses',
    'Guardian Name',
    'Guardian Phone',
  ];

  const rows = students.map((s) =>
    [
      s.studentId,
      s.lastName,
      s.firstName,
      s.email,
      s.phone,
      s.programCode,
      s.yearLevel,
      s.section,
      s.gpa.toFixed(2),
      s.status,
      s.enrolledDate,
      s.courseCodes.join('; '),
      s.guardianName,
      s.guardianPhone,
    ]
      .map(escapeCSVCell)
      .join(',')
  );

  triggerFileDownload(filename, [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
}

export function exportProgramSummaryCSV(programs: Program[], students: Student[]): void {
  const headers = [
    'Program Code',
    'Program Name',
    'Department',
    'Chairperson',
    'Total Students',
    'Enrolled',
    'Average GPA',
    'Total Units',
  ];

  const rows = programs.map((p) => {
    const progStudents = students.filter((s) => s.programCode === p.code);
    const enrolled = progStudents.filter((s) => s.status === 'Enrolled').length;
    const avgGpa =
      progStudents.length > 0
        ? (progStudents.reduce((sum, s) => sum + s.gpa, 0) / progStudents.length).toFixed(2)
        : '0.00';
    return [
      p.code,
      p.name,
      p.department,
      p.chairperson,
      progStudents.length,
      enrolled,
      avgGpa,
      p.totalUnits,
    ]
      .map(escapeCSVCell)
      .join(',');
  });

  triggerFileDownload(
    'acadcore-program-summary.csv',
    [headers.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8;'
  );
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || 'ST';
}

export const STATUS_TEXT_CLASS: Record<Student['status'], string> = {
  Enrolled: 'text-[#102A63]',
  'On Leave': 'text-[#475569]',
  Graduated: 'text-[#8A6500]',
  Dropped: 'text-[#B91C1C]',
};
