export type StudentStatus = 'Enrolled' | 'On Leave' | 'Graduated' | 'Dropped';

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export type AppView = 'overview' | 'students' | 'programs' | 'courses' | 'reports';

export interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
  address: string;
  programCode: string;
  yearLevel: YearLevel;
  section: string;
  gpa: number;
  status: StudentStatus;
  enrolledDate: string;
  guardianName: string;
  guardianPhone: string;
  courseCodes: string[];
  notes: string;
  portalPassword?: string;
  updatedAt: string;
}

export interface Program {
  code: string;
  name: string;
  department: string;
  durationYears: number;
  totalUnits: number;
  chairperson: string;
}

export interface Course {
  code: string;
  title: string;
  units: number;
  instructor: string;
  schedule: string;
  room: string;
  programCode: string;
}

export interface SISState {
  term: string;
  students: Student[];
  programs: Program[];
  courses: Course[];
}

export type SortField =
  | 'studentId'
  | 'name'
  | 'programCode'
  | 'yearLevel'
  | 'gpa'
  | 'status'
  | 'enrolledDate';

export type SortDirection = 'asc' | 'desc';
