import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Pencil,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo } from 'react';
import type {
  Program,
  SortDirection,
  SortField,
  Student,
  StudentStatus,
  YearLevel,
} from '../types/sis';
import { formatShortDate, getInitials, STATUS_TEXT_CLASS } from '../utils/storage';

interface StudentsViewProps {
  students: Student[];
  programs: Program[];
  searchQuery: string;
  statusFilter: StudentStatus | 'All';
  programFilter: string;
  yearFilter: YearLevel | 'All';
  sortField: SortField;
  sortDirection: SortDirection;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: StudentStatus | 'All') => void;
  onProgramFilterChange: (programCode: string) => void;
  onYearFilterChange: (year: YearLevel | 'All') => void;
  onSortChange: (field: SortField) => void;
  onResetFilters: () => void;
  onSelectStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (student: Student) => void;
  onExportFiltered: (filtered: Student[]) => void;
  onOpenAddStudent: () => void;
}

const STATUS_TABS: (StudentStatus | 'All')[] = [
  'All',
  'Enrolled',
  'On Leave',
  'Graduated',
  'Dropped',
];

const YEAR_OPTIONS: (YearLevel | 'All')[] = [
  'All',
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
];

const YEAR_RANK: Record<YearLevel, number> = {
  '1st Year': 1,
  '2nd Year': 2,
  '3rd Year': 3,
  '4th Year': 4,
};

export function StudentsView({
  students,
  programs,
  searchQuery,
  statusFilter,
  programFilter,
  yearFilter,
  sortField,
  sortDirection,
  onSearchChange,
  onStatusFilterChange,
  onProgramFilterChange,
  onYearFilterChange,
  onSortChange,
  onResetFilters,
  onSelectStudent,
  onEditStudent,
  onDeleteStudent,
  onExportFiltered,
  onOpenAddStudent,
}: StudentsViewProps) {
  const statusCounts = useMemo(() => {
    const counts: Record<StudentStatus | 'All', number> = {
      All: students.length,
      Enrolled: 0,
      'On Leave': 0,
      Graduated: 0,
      Dropped: 0,
    };
    for (const s of students) {
      counts[s.status] += 1;
    }
    return counts;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = students.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (programFilter !== 'All' && s.programCode !== programFilter) return false;
      if (yearFilter !== 'All' && s.yearLevel !== yearFilter) return false;
      if (!q) return true;
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      const reverseName = `${s.lastName}, ${s.firstName}`.toLowerCase();
      return (
        s.studentId.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        reverseName.includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.programCode.toLowerCase().includes(q) ||
        s.section.toLowerCase().includes(q)
      );
    });

    return list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'studentId':
          cmp = a.studentId.localeCompare(b.studentId);
          break;
        case 'name':
          cmp = `${a.lastName}, ${a.firstName}`.localeCompare(`${b.lastName}, ${b.firstName}`);
          break;
        case 'programCode':
          cmp = a.programCode.localeCompare(b.programCode);
          break;
        case 'yearLevel':
          cmp = YEAR_RANK[a.yearLevel] - YEAR_RANK[b.yearLevel];
          break;
        case 'gpa':
          cmp = a.gpa - b.gpa;
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'enrolledDate':
          cmp = a.enrolledDate.localeCompare(b.enrolledDate);
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [students, searchQuery, statusFilter, programFilter, yearFilter, sortField, sortDirection]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    programFilter !== 'All' ||
    yearFilter !== 'All';

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#94A3B8]" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#102A63]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#102A63]" />
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
            Student Directory
          </h1>
          <p className="mt-1 text-sm text-[#64748B] tabular-nums">
            Showing {filteredStudents.length} of {students.length} records
          </p>
        </div>

        <div className="no-print flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onExportFiltered(filteredStudents)}
            disabled={filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="no-print bg-white border border-[#DCE5F4] rounded-lg p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Interactive status filter segmented buttons */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EBF0F8] rounded-md"
            role="tablist"
            aria-label="Filter students by status"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onStatusFilterChange(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0A1D42] shadow-sm'
                      : 'text-[#475569] hover:text-[#0A1D42]'
                  }`}
                >
                  {tab}{' '}
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums ml-1">
                    {statusCounts[tab]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search ID, name, or email..."
                aria-label="Search students"
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
              />
            </div>

            <select
              value={programFilter}
              onChange={(e) => onProgramFilterChange(e.target.value)}
              aria-label="Filter by program"
              className="h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
            >
              <option value="All">All Programs</option>
              {programs.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.code}
                </option>
              ))}
            </select>

            <select
              value={yearFilter}
              onChange={(e) => onYearFilterChange(e.target.value as YearLevel | 'All')}
              aria-label="Filter by year level"
              className="h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === 'All' ? 'All Year Levels' : yr}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center justify-center gap-1 h-9 px-3 text-xs font-medium text-[#475569] hover:text-[#0A1D42] border border-transparent hover:border-[#C7D4EA] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white border border-[#DCE5F4] rounded-lg overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-base font-semibold text-[#0A1D42]">
              {students.length === 0 ? 'No student records found' : 'No matching students'}
            </p>
            <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
              {students.length === 0
                ? 'Start building your registrar directory by adding the first student record.'
                : 'Try adjusting your search query or clearing the active program, year, or status filters.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="px-4 py-2 text-sm font-medium text-[#334155] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] cursor-pointer"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAddStudent}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] cursor-pointer"
                >
                  Add Student
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5F4] bg-[#F7F9FC] text-xs font-medium text-[#64748B]">
                  <th className="py-3 pl-6 pr-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('studentId')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Student ID</span>
                      {renderSortIcon('studentId')}
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('name')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Student Name</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('programCode')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Program</span>
                      {renderSortIcon('programCode')}
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('yearLevel')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Year Level</span>
                      {renderSortIcon('yearLevel')}
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('gpa')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer ml-auto"
                    >
                      <span>GPA</span>
                      {renderSortIcon('gpa')}
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSortChange('status')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Status</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap hidden xl:table-cell">
                    <button
                      type="button"
                      onClick={() => onSortChange('enrolledDate')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0A1D42] cursor-pointer"
                    >
                      <span>Enrolled</span>
                      {renderSortIcon('enrolledDate')}
                    </button>
                  </th>
                  <th className="no-print py-3 pl-3 pr-6 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF0F8] text-sm">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    onClick={() => onSelectStudent(student)}
                    className="hover:bg-[#F7F9FC] transition-colors cursor-pointer group"
                  >
                    <td className="py-3 pl-6 pr-3 font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                      {student.studentId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF0F8] text-xs font-semibold text-[#102A63]">
                          {getInitials(student.firstName, student.lastName)}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-[#0A1D42] group-hover:text-[#102A63] transition-colors">
                            {student.lastName}, {student.firstName}
                          </p>
                          <p className="text-xs text-[#64748B] truncate max-w-[220px]">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-medium text-[#0A1D42]">
                        {student.programCode}
                      </span>
                      <span className="mx-1.5 text-[#C7D4EA]" aria-hidden="true">·</span>
                      <span className="text-xs text-[#64748B]">{student.section}</span>
                    </td>
                    <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                      {student.yearLevel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#0A1D42] tabular-nums whitespace-nowrap">
                      {student.gpa.toFixed(2)}
                    </td>
                    <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${STATUS_TEXT_CLASS[student.status]}`}>
                      {student.status}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap hidden xl:table-cell">
                      {formatShortDate(student.enrolledDate)}
                    </td>
                    <td
                      className="no-print py-3 pl-3 pr-6 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditStudent(student)}
                          title={`Edit ${student.firstName} ${student.lastName}`}
                          aria-label={`Edit ${student.firstName} ${student.lastName}`}
                          className="p-1.5 text-[#64748B] hover:text-[#102A63] hover:bg-[#EBF0F8] rounded-md transition-colors cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(student)}
                          title={`Delete ${student.firstName} ${student.lastName}`}
                          aria-label={`Delete ${student.firstName} ${student.lastName}`}
                          className="p-1.5 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
