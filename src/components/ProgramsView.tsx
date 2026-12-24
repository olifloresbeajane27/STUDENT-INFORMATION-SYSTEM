import { ArrowRight, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Program, Student } from '../types/sis';

interface ProgramsViewProps {
  programs: Program[];
  students: Student[];
  onAddProgram: (program: Program) => void;
  onDeleteProgram: (code: string) => void;
  onViewProgramStudents: (programCode: string) => void;
}

export function ProgramsView({
  programs,
  students,
  onAddProgram,
  onDeleteProgram,
  onViewProgramStudents,
}: ProgramsViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('College of Computing');
  const [chairperson, setChairperson] = useState('');
  const [totalUnits, setTotalUnits] = useState('148');
  const [durationYears, setDurationYears] = useState('4');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (!cleanCode || !cleanName) {
      setError('Program code and name are required.');
      return;
    }
    if (programs.some((p) => p.code.toUpperCase() === cleanCode)) {
      setError(`Program code "${cleanCode}" already exists.`);
      return;
    }
    onAddProgram({
      code: cleanCode,
      name: cleanName,
      department: department.trim() || 'College of Computing',
      chairperson: chairperson.trim() || 'TBA',
      durationYears: Math.max(1, Number.parseInt(durationYears, 10) || 4),
      totalUnits: Math.max(30, Number.parseInt(totalUnits, 10) || 144),
    });
    setCode('');
    setName('');
    setChairperson('');
    setError('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A1D42]">
            Academic Programs
          </h1>
          <p className="mt-1 text-sm text-[#64748B] tabular-nums">
            {programs.length} degree programs offered across departments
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
          <span>Add Program</span>
        </button>
      </div>

      <div className="bg-white border border-[#DCE5F4] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5F4] bg-[#F7F9FC] text-xs font-medium text-[#64748B]">
                <th className="py-3 pl-6 pr-4 whitespace-nowrap">Code</th>
                <th className="py-3 px-4 whitespace-nowrap">Program Title</th>
                <th className="py-3 px-4 whitespace-nowrap">Department</th>
                <th className="py-3 px-4 whitespace-nowrap hidden md:table-cell">Chairperson</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Units</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Students</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Avg GPA</th>
                <th className="py-3 pl-4 pr-6 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF0F8] text-sm">
              {programs.map((program) => {
                const members = students.filter((s) => s.programCode === program.code);
                const enrolled = members.filter((s) => s.status === 'Enrolled').length;
                const avgGpa =
                  members.length > 0
                    ? (members.reduce((sum, s) => sum + s.gpa, 0) / members.length).toFixed(2)
                    : '—';
                const canDelete = members.length === 0;

                return (
                  <tr key={program.code} className="hover:bg-[#F7F9FC] transition-colors">
                    <td className="py-3.5 pl-6 pr-4 font-mono text-xs font-semibold text-[#102A63] whitespace-nowrap">
                      {program.code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0A1D42] whitespace-nowrap">
                      {program.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">
                      {program.department}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap hidden md:table-cell">
                      {program.chairperson}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                      {program.totalUnits}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#0A1D42] tabular-nums whitespace-nowrap">
                      <span className="font-semibold">{members.length}</span>
                      <span className="text-[#64748B] ml-1.5">({enrolled} active)</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-medium text-[#0A1D42] tabular-nums whitespace-nowrap">
                      {avgGpa}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewProgramStudents(program.code)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#102A63] hover:underline cursor-pointer"
                        >
                          <span>Roster</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={!canDelete}
                          onClick={() => onDeleteProgram(program.code)}
                          title={
                            canDelete
                              ? `Remove ${program.code}`
                              : 'Cannot remove a program with assigned students'
                          }
                          aria-label={`Remove ${program.code}`}
                          className="p-1.5 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-program-title"
        >
          <div className="fixed inset-0 bg-[#0A1D42]/40" onClick={() => setShowAdd(false)} />
          <div className="relative z-10 w-full max-w-md bg-white border border-[#DCE5F4] rounded-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DCE5F4] flex items-center justify-between">
              <h2 id="add-program-title" className="font-display text-lg font-bold text-[#0A1D42]">
                Add Academic Program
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
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="p-code">
                    Code *
                  </label>
                  <input
                    id="p-code"
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="BSAI"
                    className="mt-1 w-full h-9 px-3 text-sm font-mono uppercase bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="p-name">
                    Program Name *
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="BS Artificial Intelligence"
                    className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="p-dept">
                  Department
                </label>
                <input
                  id="p-dept"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155]" htmlFor="p-chair">
                  Chairperson
                </label>
                <input
                  id="p-chair"
                  type="text"
                  value={chairperson}
                  onChange={(e) => setChairperson(e.target.value)}
                  placeholder="Dr. Maria Santos"
                  className="mt-1 w-full h-9 px-3 text-sm bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="p-units">
                    Total Units
                  </label>
                  <input
                    id="p-units"
                    type="number"
                    min="30"
                    max="250"
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-sm font-mono bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155]" htmlFor="p-years">
                    Years
                  </label>
                  <input
                    id="p-years"
                    type="number"
                    min="1"
                    max="6"
                    value={durationYears}
                    onChange={(e) => setDurationYears(e.target.value)}
                    className="mt-1 w-full h-9 px-3 text-sm font-mono bg-white border border-[#C7D4EA] rounded-md focus:outline-none focus:ring-2 focus:ring-[#102A63]/20 focus:border-[#102A63]"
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
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
