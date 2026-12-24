import { ChevronDown, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Course, Program, Student } from '../types/sis';
import { STATUS_TEXT_CLASS } from '../utils/storage';

interface CoursesViewProps {
  courses: Course[];
  programs: Program[];
  students: Student[];
  onAddCourse: (course: Course) => void;
  onDeleteCourse: (code: string) => void;
  onSelectStudent: (student: Student) => void;
}

export function CoursesView({
  courses,
  programs,
  students,
  onAddCourse,
  onDeleteCourse,
  onSelectStudent,
}: CoursesViewProps) {
  const [expandedCode, setExpandedCode] = useState<string | null>(courses[0]?.code ?? null);
  const [showAdd, setShowAdd] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [units, setUnits] = useState('3');
  const [instructor, setInstructor] = useState('');
  const [schedule, setSchedule] = useState('');
  const [room, setRoom] = useState('');
  const [programCode, setProgramCode] = useState(programs[0]?.code ?? 'BSIT');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    if (!cleanCode || !cleanTitle) {
      setError('Course code and title are required.');
      return;
    }
    if (courses.some((c) => c.code.toUpperCase() === cleanCode)) {
      setError(`Course code "${cleanCode}" already exists.`);
      return;
    }
    onAddCourse({
      code: cleanCode,
      title: cleanTitle,
      units: Math.max(1, Number.parseInt(units, 10) || 3),
      instructor: instructor.trim() || 'TBA',
      schedule: schedule.trim() || 'TBA',
      room: room.trim() || 'TBA',
      programCode,
    });
    setCode('');
    setTitle('');
    setInstructor('');
    setSchedule('');
    setRoom('');
    setError('');
    setShowAdd(false);
    setExpandedCode(cleanCode);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
            Course Catalog
          </h1>
          <p className="mt-1 text-sm text-[#64748B] tabular-nums">
            {courses.length} offered courses · click a course row to view enrolled students
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Course</span>
        </button>
      </div>

      <div className="bg-white border border-[#DCE5F4] rounded-lg divide-y divide-[#DCE5F4] overflow-hidden">
        {courses.map((course) => {
          const enrolled = students.filter((s) => s.courseCodes.includes(course.code));
          const isOpen = expandedCode === course.code;

          return (
            <div key={course.code}>
              <div
                onClick={() => setExpandedCode(isOpen ? null : course.code)}
                className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F7F9FC] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-[#64748B] shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#64748B] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-mono text-xs font-semibold text-[#102A63]">
                        {course.code}
                      </span>
                      <span className="text-sm font-semibold text-[#0A1D42]">
                        {course.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {course.instructor}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {course.schedule}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {course.room}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {course.units} units
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-4 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="font-mono text-xs text-[#0A1D42] tabular-nums whitespace-nowrap">
                    {enrolled.length} enrolled
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteCourse(course.code)}
                    title={`Delete ${course.code}`}
                    aria-label={`Delete ${course.code}`}
                    className="p-1.5 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="bg-[#F7F9FC] border-t border-[#DCE5F4] px-6 sm:px-12 py-4">
                  {enrolled.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No students are currently enrolled in {course.code}.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-[#64748B] border-b border-[#DCE5F4]">
                            <th className="py-2 pr-4 font-medium">Student ID</th>
                            <th className="py-2 pr-4 font-medium">Name</th>
                            <th className="py-2 pr-4 font-medium">Program</th>
                            <th className="py-2 pr-4 font-medium">Year</th>
                            <th className="py-2 text-right font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCE5F4]/70">
                          {enrolled.map((student) => (
                            <tr
                              key={student.id}
                              onClick={() => onSelectStudent(student)}
                              className="hover:bg-white cursor-pointer transition-colors"
                            >
                              <td className="py-2 pr-4 font-mono text-[#475569] tabular-nums">
                                {student.studentId}
                              </td>
                              <td className="py-2 pr-4 font-medium text-[#0A1D42]">
                                {student.lastName}, {student.firstName}
                              </td>
                              <td className="py-2 pr-4 font-mono text-[#475569]">
                                {student.programCode}
                              </td>
                              <td className="py-2 pr-4 text-[#475569]">{student.yearLevel}</td>
                              <td className={`py-2 text-right font-medium ${STATUS_TEXT_CLASS[student.status]}`}>
                                {student.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-course-title"
        >
          <div className="fixed inset-0 bg-[#0A1D42]/40" onClick={() => setShowAdd(false)} />
          <div className="relative z-10 w-full max-w-md bg-white border border-[#DCE5F4] rounded-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DCE5F4] flex items-center justify-between">
              <h2 id="add-course-title" className="font-display text-lg font-bold text-[#0A1D42]">
                Add Course
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 text-[#64748B] hover:text-[#0A1D42] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="px-3 py-2 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-code">
                    Code *
                  </label>
                  <input
                    id="c-code"
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="IT220"
                    className="mt-1 w-full h-9 px-3 text-sm font-mono uppercase bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-title">
                    Course Title *
                  </label>
                  <input
                    id="c-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Cloud Infrastructure"
                    className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-prog">
                    Program
                  </label>
                  <select
                    id="c-prog"
                    value={programCode}
                    onChange={(e) => setProgramCode(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  >
                    {programs.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-units">
                    Units
                  </label>
                  <input
                    id="c-units"
                    type="number"
                    min="1"
                    max="6"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-sm font-mono bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="c-inst">
                  Instructor
                </label>
                <input
                  id="c-inst"
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="Prof. Arnold Mendoza"
                  className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-sched">
                    Schedule
                  </label>
                  <input
                    id="c-sched"
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="MWF 10:00–11:00"
                    className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="c-room">
                    Room
                  </label>
                  <input
                    id="c-room"
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="Lab 304"
                    className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 text-sm font-medium text-[#334155] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] cursor-pointer"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
