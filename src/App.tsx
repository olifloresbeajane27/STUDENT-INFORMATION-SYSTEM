import { Menu, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuthPage } from './components/AuthPage';
import { ConfirmModal } from './components/ConfirmModal';
import { CoursesView } from './components/CoursesView';
import { LandingPage } from './components/LandingPage';
import { OverviewView } from './components/OverviewView';
import { ProgramsView } from './components/ProgramsView';
import { ReportsView } from './components/ReportsView';
import { Sidebar } from './components/Sidebar';
import { StudentDetailDrawer } from './components/StudentDetailDrawer';
import { StudentFormModal } from './components/StudentFormModal';
import { StudentPortalView } from './components/StudentPortalView';
import { StudentsView } from './components/StudentsView';
import { INITIAL_SIS_STATE } from './data/seedData';
import type { AuthScreen, PortalRole, UserAccount } from './types/auth';
import type {
  AppView,
  Course,
  Program,
  SISState,
  SortDirection,
  SortField,
  Student,
  StudentStatus,
  YearLevel,
} from './types/sis';
import {
  clearSession,
  DEFAULT_ACCOUNT,
  getStudentPortalPassword,
  loadAccounts,
  loadSession,
  saveAccounts,
  saveRegistrarSession,
  saveStudentSession,
  type ActiveSession,
} from './utils/auth';
import {
  exportStudentsCSV,
  generateRecordId,
  loadSISState,
  saveSISState,
} from './utils/storage';

const VIEW_LABELS: Record<AppView, string> = {
  overview: 'Overview',
  students: 'Students',
  programs: 'Programs',
  courses: 'Courses',
  reports: 'Reports',
};

export default function App() {
  const [accounts] = useState<UserAccount[]>(() => loadAccounts());
  const [sis, setSis] = useState<SISState>(() => loadSISState());
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(() =>
    loadSession(loadAccounts(), loadSISState().students)
  );
  const [authScreen, setAuthScreen] = useState<AuthScreen>('landing');
  const [authRoleTab, setAuthRoleTab] = useState<PortalRole>('registrar');

  const [activeView, setActiveView] = useState<AppView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Student directory filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | 'All'>('All');
  const [programFilter, setProgramFilter] = useState<string>('All');
  const [yearFilter, setYearFilter] = useState<YearLevel | 'All'>('All');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Modals & drawers
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Toast message
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveSISState(sis);
  }, [sis]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedStudent =
    selectedStudentId ? sis.students.find((s) => s.id === selectedStudentId) ?? null : null;

  const notify = (message: string) => setToast(message);

  const activeRegistrar =
    activeSession?.role === 'registrar'
      ? accounts.find((a) => a.id === activeSession.accountId) ?? DEFAULT_ACCOUNT
      : null;

  const activeStudent =
    activeSession?.role === 'student'
      ? sis.students.find((s) => s.id === activeSession.studentRecordId) ?? null
      : null;

  const navigateToSignIn = (role: PortalRole) => {
    setAuthRoleTab(role);
    setAuthScreen('signin');
    window.scrollTo({ top: 0 });
  };

  const navigateToLanding = () => {
    setAuthScreen('landing');
    window.scrollTo({ top: 0 });
  };

  const handleRegistrarSignIn = (
    email: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const normalized = email.trim().toLowerCase();
    const matched = accounts.find((acct) => acct.email.toLowerCase() === normalized);
    if (!matched || matched.password !== password) {
      return {
        ok: false,
        error: 'Incorrect Registrar email or password.',
      };
    }
    setActiveSession({ role: 'registrar', accountId: matched.id });
    saveRegistrarSession(matched.id);
    setActiveView('overview');
    window.scrollTo({ top: 0 });
    notify(`Welcome back, ${matched.fullName}.`);
    return { ok: true };
  };

  const handleStudentSignIn = (
    studentIdInput: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const normalized = studentIdInput.trim().toLowerCase();
    const matched = sis.students.find((s) => s.studentId.toLowerCase() === normalized);
    if (!matched || getStudentPortalPassword(matched) !== password) {
      return {
        ok: false,
        error: 'Invalid Student ID number or password.',
      };
    }
    setActiveSession({ role: 'student', studentRecordId: matched.id });
    saveStudentSession(matched.id);
    window.scrollTo({ top: 0 });
    notify(`Welcome, ${matched.firstName} ${matched.lastName}.`);
    return { ok: true };
  };

  const handleSignOut = () => {
    clearSession();
    setActiveSession(null);
    setSelectedStudentId(null);
    setFormOpen(false);
    setEditingStudent(null);
    setDeleteTarget(null);
    setResetConfirmOpen(false);
    setMobileMenuOpen(false);
    setAuthScreen('landing');
    window.scrollTo({ top: 0 });
    notify('Signed out of AcadCore.');
  };

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'gpa' ? 'desc' : 'asc');
    }
  };

  const handleNavigateStudents = (filter?: {
    programCode?: string;
    status?: StudentStatus | 'All';
  }) => {
    if (filter?.programCode) setProgramFilter(filter.programCode);
    else setProgramFilter('All');
    if (filter?.status) setStatusFilter(filter.status);
    setYearFilter('All');
    setSearchQuery('');
    setActiveView('students');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setProgramFilter('All');
    setYearFilter('All');
  };

  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    setFormOpen(true);
  };

  const handleOpenEditStudent = (student: Student) => {
    setEditingStudent(student);
    setFormOpen(true);
  };

  const handleSaveStudent = (
    data: Omit<Student, 'id' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setSis((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === existingId ? { ...data, id: existingId, updatedAt: now } : s
        ),
      }));
      notify(`Updated record for ${data.firstName} ${data.lastName}.`);
    } else {
      const newStudent: Student = {
        ...data,
        id: generateRecordId(),
        updatedAt: now,
      };
      setSis((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students],
      }));
      notify(`Added ${data.firstName} ${data.lastName} (${data.studentId}).`);
    }
    setFormOpen(false);
    setEditingStudent(null);
  };

  const handleConfirmDeleteStudent = () => {
    if (!deleteTarget) return;
    setSis((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== deleteTarget.id),
    }));
    if (selectedStudentId === deleteTarget.id) {
      setSelectedStudentId(null);
    }
    notify(`Deleted record for ${deleteTarget.firstName} ${deleteTarget.lastName}.`);
    setDeleteTarget(null);
  };

  const handleToggleStudentCourse = (studentId: string, courseCode: string) => {
    const now = new Date().toISOString();
    setSis((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const exists = s.courseCodes.includes(courseCode);
        const nextCodes = exists
          ? s.courseCodes.filter((c) => c !== courseCode)
          : [...s.courseCodes, courseCode];
        notify(
          exists
            ? `Dropped ${courseCode} from ${s.firstName}'s load.`
            : `Enrolled ${s.firstName} in ${courseCode}.`
        );
        return { ...s, courseCodes: nextCodes, updatedAt: now };
      }),
    }));
  };

  const handleAddProgram = (program: Program) => {
    setSis((prev) => ({
      ...prev,
      programs: [...prev.programs, program],
    }));
    notify(`Added program ${program.code}.`);
  };

  const handleDeleteProgram = (code: string) => {
    setSis((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.code !== code),
    }));
    if (programFilter === code) setProgramFilter('All');
    notify(`Removed program ${code}.`);
  };

  const handleAddCourse = (course: Course) => {
    setSis((prev) => ({
      ...prev,
      courses: [...prev.courses, course],
    }));
    notify(`Added course ${course.code}.`);
  };

  const handleDeleteCourse = (code: string) => {
    setSis((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.code !== code),
      students: prev.students.map((s) => ({
        ...s,
        courseCodes: s.courseCodes.filter((c) => c !== code),
      })),
    }));
    notify(`Removed course ${code}.`);
  };

  const handleExportFiltered = (filtered: Student[]) => {
    exportStudentsCSV(filtered, 'acadcore-students-filtered.csv');
    notify(`Exported ${filtered.length} student records to CSV.`);
  };

  const handleImportState = (nextState: SISState) => {
    setSis(nextState);
    setSelectedStudentId(null);
    notify(`Restored ${nextState.students.length} student records from backup.`);
  };

  const handleConfirmReset = () => {
    setSis(INITIAL_SIS_STATE);
    setSelectedStudentId(null);
    handleResetFilters();
    setResetConfirmOpen(false);
    notify('Sample registrar data restored.');
  };

  // Signed-out state: Landing Page or Role-based Sign In
  if (!activeSession || (activeSession.role === 'student' && !activeStudent)) {
    return (
      <>
        {authScreen === 'landing' ? (
          <LandingPage
            term={sis.term}
            students={sis.students}
            programs={sis.programs}
            courses={sis.courses}
            onGoSignIn={navigateToSignIn}
          />
        ) : (
          <AuthPage
            roleTab={authRoleTab}
            term={sis.term}
            studentCount={sis.students.length}
            programCount={sis.programs.length}
            courseCount={sis.courses.length}
            onChangeRoleTab={setAuthRoleTab}
            onBackToLanding={navigateToLanding}
            onRegistrarSignIn={handleRegistrarSignIn}
            onStudentSignIn={handleStudentSignIn}
          />
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#0A1D42] border border-[#F5C518]/50 rounded-md shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Student Portal view (read-only access to own record)
  if (activeSession.role === 'student' && activeStudent) {
    const studentProgram = sis.programs.find((p) => p.code === activeStudent.programCode);
    return (
      <>
        <StudentPortalView
          student={activeStudent}
          program={studentProgram}
          courses={sis.courses}
          term={sis.term}
          onSignOut={handleSignOut}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#0A1D42] border border-[#F5C518]/50 rounded-md shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Registrar Workspace (full management access)
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0A1D42]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        term={sis.term}
        studentCount={sis.students.length}
        currentUser={activeRegistrar ?? DEFAULT_ACCOUNT}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-[248px] flex min-h-screen flex-col">
        {/* Top Bar Contract: Breadcrumb on left, single primary CTA on right */}
        <header className="no-print sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-sm border-b-2 border-b-[#F5C518] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#475569] hover:text-[#0A1D42] rounded-md cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#64748B] whitespace-nowrap">AcadCore</span>
              <span className="text-[#C7D4EA]" aria-hidden="true">/</span>
              <span className="font-medium text-[#0A1D42] truncate">
                {VIEW_LABELS[activeView]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleOpenAddStudent}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A1D42] bg-[#F5C518] rounded-md hover:bg-[#EAB308] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Student</span>
          </button>
        </header>

        {/* Main Content Canvas */}
        <main className="print-full flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto">
          {activeView === 'overview' && (
            <OverviewView
              students={sis.students}
              programs={sis.programs}
              courses={sis.courses}
              term={sis.term}
              onSelectStudent={(student) => setSelectedStudentId(student.id)}
              onNavigateStudents={handleNavigateStudents}
              onOpenAddStudent={handleOpenAddStudent}
            />
          )}

          {activeView === 'students' && (
            <StudentsView
              students={sis.students}
              programs={sis.programs}
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              programFilter={programFilter}
              yearFilter={yearFilter}
              sortField={sortField}
              sortDirection={sortDirection}
              onSearchChange={setSearchQuery}
              onStatusFilterChange={setStatusFilter}
              onProgramFilterChange={setProgramFilter}
              onYearFilterChange={setYearFilter}
              onSortChange={handleSortChange}
              onResetFilters={handleResetFilters}
              onSelectStudent={(student) => setSelectedStudentId(student.id)}
              onEditStudent={handleOpenEditStudent}
              onDeleteStudent={(student) => setDeleteTarget(student)}
              onExportFiltered={handleExportFiltered}
              onOpenAddStudent={handleOpenAddStudent}
            />
          )}

          {activeView === 'programs' && (
            <ProgramsView
              programs={sis.programs}
              students={sis.students}
              onAddProgram={handleAddProgram}
              onDeleteProgram={handleDeleteProgram}
              onViewProgramStudents={(programCode) =>
                handleNavigateStudents({ programCode, status: 'All' })
              }
            />
          )}

          {activeView === 'courses' && (
            <CoursesView
              courses={sis.courses}
              programs={sis.programs}
              students={sis.students}
              onAddCourse={handleAddCourse}
              onDeleteCourse={handleDeleteCourse}
              onSelectStudent={(student) => setSelectedStudentId(student.id)}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView
              term={sis.term}
              students={sis.students}
              programs={sis.programs}
              courses={sis.courses}
              onTermChange={(term) => setSis((prev) => ({ ...prev, term }))}
              onImportState={handleImportState}
              onRequestReset={() => setResetConfirmOpen(true)}
              onNotify={notify}
            />
          )}
        </main>

        <footer className="no-print border-t border-[#DCE5F4] px-4 sm:px-8 py-4 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 max-w-[1280px] w-full mx-auto">
          <span>AcadCore Student Information System</span>
          <span>{sis.term}</span>
        </footer>
      </div>

      {/* Drawers & Modals */}
      <StudentDetailDrawer
        student={selectedStudent}
        programs={sis.programs}
        courses={sis.courses}
        onClose={() => setSelectedStudentId(null)}
        onEdit={handleOpenEditStudent}
        onDelete={(student) => setDeleteTarget(student)}
        onToggleCourse={handleToggleStudentCourse}
      />

      <StudentFormModal
        open={formOpen}
        editingStudent={editingStudent}
        existingStudents={sis.students}
        programs={sis.programs}
        courses={sis.courses}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete student record?"
        description={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.firstName} ${deleteTarget.lastName} (${deleteTarget.studentId}) from the directory.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDeleteStudent}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset to sample data?"
        description="This will replace all current student, program, and course records stored in this browser with the default sample dataset."
        confirmLabel="Reset Data"
        destructive
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />

      {/* Action Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#0A1D42] rounded-md shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
