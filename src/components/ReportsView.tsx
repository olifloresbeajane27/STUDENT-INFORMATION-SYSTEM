import { Download, Printer, RotateCcw, Upload } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import type { Course, Program, SISState, Student } from '../types/sis';
import {
  exportProgramSummaryCSV,
  exportStudentsCSV,
  triggerFileDownload,
} from '../utils/storage';

interface ReportsViewProps {
  term: string;
  students: Student[];
  programs: Program[];
  courses: Course[];
  onTermChange: (term: string) => void;
  onImportState: (state: SISState) => void;
  onRequestReset: () => void;
  onNotify: (message: string) => void;
}

export function ReportsView({
  term,
  students,
  programs,
  courses,
  onTermChange,
  onImportState,
  onRequestReset,
  onNotify,
}: ReportsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const enrolledStudents = students.filter((s) => s.status === 'Enrolled');
  const deansList = students.filter((s) => s.gpa >= 3.7 && s.status !== 'Dropped');
  const academicWatch = students.filter((s) => s.gpa < 3.0 && s.status === 'Enrolled');

  const handleExportBackup = () => {
    const payload: SISState = { term, students, programs, courses };
    triggerFileDownload(
      'acadcore-backup.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    onNotify('Backup JSON downloaded.');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SISState>;
      if (
        !Array.isArray(parsed.students) ||
        !Array.isArray(parsed.programs) ||
        !Array.isArray(parsed.courses)
      ) {
        onNotify('Invalid backup file format.');
        return;
      }
      onImportState({
        term: typeof parsed.term === 'string' ? parsed.term : term,
        students: parsed.students,
        programs: parsed.programs,
        courses: parsed.courses,
      });
    } catch {
      onNotify('Could not read backup JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
            Reports &amp; Records
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Export enrollment summaries, print official rosters, or manage local backups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#102A63] rounded-md hover:bg-[#1A3D8A] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print Summary</span>
        </button>
      </div>

      {/* Printable Term Summary */}
      <section className="bg-white border border-[#DCE5F4] rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCE5F4]">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0A1D42]">
              Academic Term Summary
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">{term}</p>
          </div>
          <div className="no-print flex items-center gap-2">
            <label htmlFor="term-input" className="text-xs text-[#64748B] whitespace-nowrap">
              Active Term
            </label>
            <input
              id="term-input"
              type="text"
              value={term}
              onChange={(e) => onTermChange(e.target.value)}
              className="h-8 px-2.5 text-xs bg-white border border-[#C7D4EA] rounded-md text-[#0A1D42] w-56 focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
            />
          </div>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DCE5F4] text-xs font-medium text-[#64748B]">
                <th className="py-2.5 pr-4">Program</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-4 text-right">Enrolled</th>
                <th className="py-2.5 px-4 text-right">On Leave</th>
                <th className="py-2.5 px-4 text-right">Graduated</th>
                <th className="py-2.5 px-4 text-right">Dropped</th>
                <th className="py-2.5 pl-4 text-right">Average GPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF0F8]">
              {programs.map((p) => {
                const list = students.filter((s) => s.programCode === p.code);
                const avg =
                  list.length > 0
                    ? (list.reduce((sum, s) => sum + s.gpa, 0) / list.length).toFixed(2)
                    : '—';
                return (
                  <tr key={p.code}>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-[#102A63] mr-2">
                        {p.code}
                      </span>
                      <span className="text-[#0A1D42]">{p.name}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {list.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#15803D] tabular-nums">
                      {list.filter((s) => s.status === 'Enrolled').length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#B45309] tabular-nums">
                      {list.filter((s) => s.status === 'On Leave').length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#102A63] tabular-nums">
                      {list.filter((s) => s.status === 'Graduated').length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#B91C1C] tabular-nums">
                      {list.filter((s) => s.status === 'Dropped').length}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono text-xs font-semibold tabular-nums">
                      {avg}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-4 border-t border-[#DCE5F4] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#64748B]">Dean&apos;s List Candidates (GPA ≥ 3.70)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#0A1D42] tabular-nums">
              {deansList.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Currently Active Enrolled</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#15803D] tabular-nums">
              {enrolledStudents.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Enrolled Academic Watch (&lt; 3.00)</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#B91C1C] tabular-nums">
              {academicWatch.length}
            </p>
          </div>
        </div>
      </section>

      {/* Exports & Data Management */}
      <div className="no-print grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DCE5F4] rounded-lg p-6 space-y-4">
          <div className="pb-3 border-b border-[#DCE5F4]">
            <h2 className="font-display text-base font-semibold text-[#0A1D42]">
              CSV Exports
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Download spreadsheets compatible with Excel and Google Sheets.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                exportStudentsCSV(students, 'acadcore-full-roster.csv');
                onNotify('Full student roster CSV exported.');
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span>Full Student Roster ({students.length} records)</span>
              <Download className="h-4 w-4 text-[#64748B]" />
            </button>

            <button
              type="button"
              onClick={() => {
                exportStudentsCSV(enrolledStudents, 'acadcore-enrolled-students.csv');
                onNotify('Active enrolled roster CSV exported.');
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span>Active Enrolled Students ({enrolledStudents.length} records)</span>
              <Download className="h-4 w-4 text-[#64748B]" />
            </button>

            <button
              type="button"
              onClick={() => {
                exportProgramSummaryCSV(programs, students);
                onNotify('Program summary CSV exported.');
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span>Program Summary Report ({programs.length} programs)</span>
              <Download className="h-4 w-4 text-[#64748B]" />
            </button>
          </div>
        </section>

        <section className="bg-white border border-[#DCE5F4] rounded-lg p-6 space-y-4">
          <div className="pb-3 border-b border-[#DCE5F4]">
            <h2 className="font-display text-base font-semibold text-[#0A1D42]">
              Backup &amp; Restore
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Records are saved locally in this browser. Export a JSON copy anytime.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span>Download JSON Backup</span>
              <Download className="h-4 w-4 text-[#64748B]" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#0A1D42] bg-white border border-[#C7D4EA] rounded-md hover:bg-[#F7F9FC] transition-colors cursor-pointer"
            >
              <span>Restore from JSON Backup</span>
              <Upload className="h-4 w-4 text-[#64748B]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={onRequestReset}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#B91C1C] bg-white border border-[#FECACA] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer"
            >
              <span>Reset to Sample Data</span>
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
