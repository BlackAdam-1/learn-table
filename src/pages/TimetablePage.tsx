import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  DAYS,
  isWednesdayActivitySlot,
  PERIODS,
} from '../constants/schedule';
import { validateTimetable } from '../engine/validator';
import { useAppStore } from '../store/AppContext';
import type { DayOfWeek, PeriodNumber, TimetableEntry } from '../types';

type ViewMode = 'teacher' | 'group' | 'room';

export const TimetablePage: React.FC = () => {
  const { state, setState, activeSemesterId } = useAppStore();
  const semesterTimetables = state.timetables.filter(
    (t) => t.semesterId === activeSemesterId
  );

  const [selectedTtId, setSelectedTtId] = useState<string>(
    semesterTimetables[0]?.id || ''
  );
  const currentTt =
    semesterTimetables.find((t) => t.id === selectedTtId) || semesterTimetables[0];

  const [viewMode, setViewMode] = useState<ViewMode>('teacher');
  const [selectedEntityId, setSelectedEntityId] = useState<string>(
    state.teachers[0]?.id || ''
  );
  const [selectedEntry, setSelectedEntry] = useState<TimetableEntry | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);

  const teacherMap = useMemo(
    () => new Map(state.teachers.map((t) => [t.id, t])),
    [state.teachers]
  );
  const groupMap = useMemo(
    () => new Map(state.studentGroups.map((g) => [g.id, g])),
    [state.studentGroups]
  );
  const subjectMap = useMemo(
    () => new Map(state.subjects.map((s) => [s.id, s])),
    [state.subjects]
  );

  const entityOptions = useMemo(() => {
    if (viewMode === 'teacher') {
      return state.teachers.map((t) => ({ id: t.id, label: t.name }));
    }
    if (viewMode === 'group') {
      return state.studentGroups.map((g) => ({
        id: g.id,
        label: `${g.shortName} - ${g.name}`,
      }));
    }
    return state.rooms.map((r) => ({ id: r.id, label: `${r.code} - ${r.name}` }));
  }, [viewMode, state.teachers, state.studentGroups, state.rooms]);

  const effectiveEntityId =
    entityOptions.find((e) => e.id === selectedEntityId)?.id ||
    entityOptions[0]?.id ||
    '';

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    setSelectedEntry(null);
    setSwapError(null);
    if (mode === 'teacher') setSelectedEntityId(state.teachers[0]?.id || '');
    else if (mode === 'group') setSelectedEntityId(state.studentGroups[0]?.id || '');
    else setSelectedEntityId(state.rooms[0]?.id || '');
  };

  // Filter entries visible for current view & entity
  const visibleEntries = useMemo(() => {
    if (!currentTt) return [];
    return currentTt.entries.filter((e) => {
      if (viewMode === 'teacher') {
        return e.teacherId === effectiveEntityId || e.kind === 'activity';
      }
      if (viewMode === 'group') {
        return e.groupIds.includes(effectiveEntityId);
      }
      return e.roomId === effectiveEntityId;
    });
  }, [currentTt, viewMode, effectiveEntityId]);

  const slotMap = useMemo(() => {
    const map = new Map<string, TimetableEntry>();
    for (const e of visibleEntries) {
      map.set(`${e.day}-${e.period}`, e);
    }
    return map;
  }, [visibleEntries]);

  // Subject summary for top table (matching ตัวอย่างตารางสอน)
  const subjectSummaryRows = useMemo(() => {
    const map = new Map<
      string,
      { code: string; name: string; theory: number; practice: number; credit: number; hours: number }
    >();

    for (const e of visibleEntries) {
      if (e.kind === 'activity') {
        const key = 'ACT-WED';
        const existing = map.get(key) || {
          code: 'กิจกรรม',
          name: 'กิจกรรมเสริมหลักสูตร (วันพุธ คาบ 8-9)',
          theory: 0,
          practice: 2,
          credit: 0,
          hours: 0,
        };
        existing.hours += 1;
        map.set(key, existing);
        continue;
      }
      if (e.kind === 'homeroom') {
        const key = 'HOMEROOM';
        const existing = map.get(key) || {
          code: 'Home Room',
          name: 'กิจกรรมโฮมรูม',
          theory: 0,
          practice: 0,
          credit: 0,
          hours: 0,
        };
        existing.hours += 1;
        map.set(key, existing);
        continue;
      }
      if (e.subjectId) {
        const subj = subjectMap.get(e.subjectId);
        const key = e.subjectId;
        const existing = map.get(key) || {
          code: subj?.code || e.subjectCode || '',
          name: subj?.name || e.subjectName || '',
          theory: subj?.theory || 0,
          practice: subj?.practice || 0,
          credit: subj?.credit || 0,
          hours: 0,
        };
        existing.hours += 1;
        map.set(key, existing);
      }
    }
    return Array.from(map.values());
  }, [visibleEntries, subjectMap]);

  // Manual move/swap handler with Hard Constraint guard
  const handleCellClick = (day: DayOfWeek, period: PeriodNumber, cellEntry?: TimetableEntry) => {
    if (!currentTt) return;
    setSwapError(null);

    if (isWednesdayActivitySlot(day, period)) {
      setSwapError('วันพุธ คาบ 8–9 ถูกสงวนไว้สำหรับคาบกิจกรรม ไม่สามารถย้าย/วางทับได้');
      setSelectedEntry(null);
      return;
    }

    if (!selectedEntry) {
      if (cellEntry && cellEntry.kind !== 'activity') {
        setSelectedEntry(cellEntry);
      }
      return;
    }

    // Clicked same entry -> deselect
    if (cellEntry && cellEntry.id === selectedEntry.id) {
      setSelectedEntry(null);
      return;
    }

    if (cellEntry && cellEntry.kind === 'activity') {
      setSwapError('ไม่สามารถสลับกับคาบกิจกรรมวันพุธได้');
      setSelectedEntry(null);
      return;
    }

    // Attempt move or swap
    const nextEntries = currentTt.entries.map((e) => {
      if (e.id === selectedEntry.id) {
        return { ...e, day, period };
      }
      if (cellEntry && e.id === cellEntry.id) {
        return { ...e, day: selectedEntry.day, period: selectedEntry.period };
      }
      return e;
    });

    const semesterOfferings = state.offerings.filter(
      (o) => o.semesterId === activeSemesterId
    );
    const nextReport = validateTimetable({
      entries: nextEntries,
      offerings: semesterOfferings,
      teachers: state.teachers,
      groups: state.studentGroups,
      rooms: state.rooms,
      config: state.schedulerConfig,
    });

    // Block moves that introduce new clash, missing lunch, or Wed activity violation
    const blockingErrors = nextReport.hardViolations.filter(
      (v) =>
        v.includes('ชนกัน') ||
        v.includes('พักกลางวัน') ||
        v.includes('สงวนไว้')
    );

    if (blockingErrors.length > 0) {
      setSwapError(`ย้าย/สลับคาบไม่ได้: ${blockingErrors[0]}`);
      return;
    }

    const updatedTt = {
      ...currentTt,
      updatedAt: new Date().toISOString(),
      entries: nextEntries,
      report: nextReport,
    };

    setState((prev) => ({
      ...prev,
      timetables: prev.timetables.map((t) => (t.id === currentTt.id ? updatedTt : t)),
    }));
    setSelectedEntry(null);
  };

  if (!currentTt) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <h1 className="text-xl font-bold text-slate-900">ยังไม่มีตารางสอนในภาคเรียนนี้</h1>
        <p className="text-sm text-slate-500">
          กรุณาไปที่เมนู &ldquo;จัดตารางสอนอัตโนมัติ&rdquo; เพื่อสร้างตารางสอนก่อน
        </p>
      </div>
    );
  }

  const institution = state.institutions[0];
  const activeSem = state.semesters.find((s) => s.id === activeSemesterId);
  const dept = state.departments[0];
  const currentTeacher =
    viewMode === 'teacher' ? teacherMap.get(effectiveEntityId) : undefined;
  const currentGroup =
    viewMode === 'group' ? groupMap.get(effectiveEntityId) : undefined;

  const totalT = subjectSummaryRows.reduce((s, r) => s + r.theory, 0);
  const totalP = subjectSummaryRows.reduce((s, r) => s + r.practice, 0);
  const totalC = subjectSummaryRows.reduce((s, r) => s + r.credit, 0);
  const totalH = subjectSummaryRows.reduce((s, r) => s + r.hours, 0);

  return (
    <div className="max-w-[1400px] mx-auto space-y-4">
      {/* Control Toolbar (Hidden on Print) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentTt.id}
              onChange={(e) => setSelectedTtId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
            >
              {semesterTimetables.map((tt) => (
                <option key={tt.id} value={tt.id}>
                  {tt.name} ({tt.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'})
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                const nextStatus = currentTt.status === 'published' ? 'draft' : 'published';
                setState((prev) => ({
                  ...prev,
                  timetables: prev.timetables.map((t) =>
                    t.id === currentTt.id ? { ...t, status: nextStatus } : t
                  ),
                }));
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                currentTt.status === 'published'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-slate-50 border-slate-300 text-slate-700'
              }`}
            >
              {currentTt.status === 'published' ? '✓ เผยแพร่แล้ว' : 'ตั้งเป็นฉบับเผยแพร่'}
            </button>

            <button
              onClick={() => {
                if (!window.confirm('ต้องการลบชุดตารางสอนนี้หรือไม่?')) return;
                setState((prev) => ({
                  ...prev,
                  timetables: prev.timetables.filter((t) => t.id !== currentTt.id),
                }));
              }}
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
              title="ลบตารางสอนชุดนี้"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-xs font-medium">
              <button
                onClick={() => handleViewModeChange('teacher')}
                className={`px-3 py-1.5 ${
                  viewMode === 'teacher' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
                }`}
              >
                รายครู
              </button>
              <button
                onClick={() => handleViewModeChange('group')}
                className={`px-3 py-1.5 border-l ${
                  viewMode === 'group' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
                }`}
              >
                รายกลุ่มเรียน
              </button>
              <button
                onClick={() => handleViewModeChange('room')}
                className={`px-3 py-1.5 border-l ${
                  viewMode === 'room' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
                }`}
              >
                รายห้องเรียน
              </button>
            </div>

            <select
              value={effectiveEntityId}
              onChange={(e) => {
                setSelectedEntityId(e.target.value);
                setSelectedEntry(null);
                setSwapError(null);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-medium min-w-[220px]"
            >
              {entityOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ / PDF
            </button>
          </div>
        </div>

        {/* Status & Manual Swap Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                currentTt.report.hardPassed ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {currentTt.report.hardPassed ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              Hard: {currentTt.report.hardPassed ? 'ผ่านทั้งหมด' : `ไม่ผ่าน (${currentTt.report.hardViolations.length})`}
            </span>
            <span className="text-blue-700 font-semibold">
              Soft Score: {currentTt.report.softScore}%
            </span>
          </div>

          <div className="text-slate-500 flex items-center gap-1">
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {selectedEntry
              ? `เลือก "${selectedEntry.subjectCode}" (${DAYS[selectedEntry.day]?.short} คาบ ${selectedEntry.period}) — คลิกช่องเป้าหมายเพื่อย้ายหรือสลับคาบ`
              : 'คลิกที่คาบเรียนเพื่อย้าย/สลับเวลาแบบ Manual (ระบบตรวจ Hard Constraint อัตโนมัติ)'}
          </div>
        </div>

        {swapError && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {swapError}
          </div>
        )}
      </div>

      {/* Official Printable Sheet (Matches ตัวอย่างตารางสอน) */}
      <div className="bg-white border border-slate-300 rounded-xl p-4 lg:p-6 shadow-sm print:border-0 print:shadow-none print:p-0 space-y-4">
        {/* Top Header: Institution Info + Subject Summary Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 space-y-1 text-xs leading-relaxed border border-slate-300 p-3 rounded">
            <div className="text-base font-bold text-slate-900">
              {institution?.name || 'วิทยาลัยเทคนิคระยอง'}
            </div>
            <div>
              ภาคเรียนที่{' '}
              <span className="font-semibold">
                {activeSem?.term}/{activeSem?.year}
              </span>
            </div>
            {viewMode === 'teacher' && currentTeacher && (
              <>
                <div>
                  ผู้สอน <span className="font-bold">{currentTeacher.name}</span>
                </div>
                <div>วุฒิการศึกษา {currentTeacher.degree || '-'}</div>
                <div>แผนกวิชา {dept?.name || '-'}</div>
                <div>หน้าที่พิเศษ {currentTeacher.position || '-'}</div>
              </>
            )}
            {viewMode === 'group' && currentGroup && (
              <>
                <div>
                  กลุ่มเรียน{' '}
                  <span className="font-bold">
                    {currentGroup.shortName} ({currentGroup.name})
                  </span>
                </div>
                <div>
                  ระดับชั้น {currentGroup.level} ปีที่ {currentGroup.yearLevel} (จำนวน{' '}
                  {currentGroup.studentCount} คน)
                </div>
                <div>แผนกวิชา {dept?.name || '-'}</div>
              </>
            )}
            {viewMode === 'room' && (
              <>
                <div>
                  ห้องเรียน{' '}
                  <span className="font-bold">
                    {entityOptions.find((o) => o.id === effectiveEntityId)?.label}
                  </span>
                </div>
                <div>แผนกวิชา {dept?.name || '-'}</div>
              </>
            )}
          </div>

          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 px-2 py-1 text-left">รหัสวิชา</th>
                  <th className="border border-slate-400 px-2 py-1 text-left">ชื่อรายวิชา</th>
                  <th className="border border-slate-400 px-1.5 py-1 text-center w-8">ท.</th>
                  <th className="border border-slate-400 px-1.5 py-1 text-center w-8">ป.</th>
                  <th className="border border-slate-400 px-1.5 py-1 text-center w-8">น.</th>
                  <th className="border border-slate-400 px-1.5 py-1 text-center w-8">ช.</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummaryRows.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-slate-400 px-2 py-0.5 font-mono">{row.code}</td>
                    <td className="border border-slate-400 px-2 py-0.5">{row.name}</td>
                    <td className="border border-slate-400 px-1.5 py-0.5 text-center">{row.theory}</td>
                    <td className="border border-slate-400 px-1.5 py-0.5 text-center">{row.practice}</td>
                    <td className="border border-slate-400 px-1.5 py-0.5 text-center">{row.credit}</td>
                    <td className="border border-slate-400 px-1.5 py-0.5 text-center font-semibold">
                      {row.hours}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold">
                  <td colSpan={2} className="border border-slate-400 px-2 py-1 text-right">
                    รวม
                  </td>
                  <td className="border border-slate-400 px-1.5 py-1 text-center">{totalT}</td>
                  <td className="border border-slate-400 px-1.5 py-1 text-center">{totalP}</td>
                  <td className="border border-slate-400 px-1.5 py-1 text-center">{totalC}</td>
                  <td className="border border-slate-400 px-1.5 py-1 text-center">{totalH}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Weekly Grid (Mon-Fri, Flag 08:00-08:30, Periods 1-11 08:30-19:30) */}
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse border border-slate-500 table-fixed min-w-[960px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-500 p-1.5 w-20">เวลา</th>
                <th className="border border-slate-500 p-1 w-16 text-[10px]">08:00-08:30</th>
                {PERIODS.map((p) => (
                  <th key={p.period} className="border border-slate-500 p-1 text-[10px]">
                    {p.time}
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-50">
                <th className="border border-slate-500 p-1">วัน / คาบ</th>
                <th className="border border-slate-500 p-1 text-[10px]">หน้าเสาธง</th>
                {PERIODS.map((p) => (
                  <th key={p.period} className="border border-slate-500 p-1">
                    {p.period}
                    {p.isLunchOption ? '*' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((d, dayIdx) => (
                <tr key={d.day} className="h-16">
                  <td className="border border-slate-500 p-1.5 font-bold text-center bg-slate-50">
                    {d.label}
                  </td>

                  {dayIdx === 0 && (
                    <td
                      rowSpan={5}
                      className="border border-slate-500 p-1 text-center align-middle bg-slate-50 text-[10px] text-slate-600"
                    >
                      <div className="font-medium">กิจกรรม</div>
                      <div>หน้าเสาธง</div>
                    </td>
                  )}

                  {PERIODS.map((p) => {
                    const entry = slotMap.get(`${d.day}-${p.period}`);
                    const isWedAct = isWednesdayActivitySlot(d.day, p.period);
                    const isSelected = selectedEntry && entry?.id === selectedEntry.id;

                    const groupLabels = entry
                      ? entry.groupIds
                          .map((gid) => groupMap.get(gid)?.shortName || gid)
                          .join(', ')
                      : '';
                    const teacherLabel = entry?.teacherId
                      ? teacherMap.get(entry.teacherId)?.name
                      : '';

                    let cellBg = 'bg-white hover:bg-blue-50/40';
                    if (isWedAct || entry?.kind === 'activity') {
                      cellBg = 'bg-amber-50 text-amber-900';
                    } else if (entry?.kind === 'homeroom') {
                      cellBg = 'bg-indigo-50 text-indigo-900';
                    } else if (entry?.kind === 'class') {
                      cellBg = 'bg-sky-50 text-slate-900';
                    }

                    if (isSelected) {
                      cellBg = 'bg-blue-600 text-white ring-2 ring-blue-400';
                    }

                    return (
                      <td
                        key={p.period}
                        onClick={() => handleCellClick(d.day, p.period, entry)}
                        className={`border border-slate-500 p-1 text-center align-middle cursor-pointer transition-colors ${cellBg}`}
                      >
                        {entry ? (
                          <div className="space-y-0.5 leading-tight break-words">
                            <div className="font-bold text-[10px]">
                              {entry.kind === 'activity'
                                ? 'กิจกรรม'
                                : entry.kind === 'homeroom'
                                ? 'Home Room'
                                : entry.subjectCode}
                            </div>
                            {entry.kind === 'class' && (
                              <>
                                {entry.roomCode && (
                                  <div className="text-[10px] font-medium">
                                    {entry.roomCode}
                                  </div>
                                )}
                                <div className="text-[10px]">{groupLabels}</div>
                                {viewMode !== 'teacher' && teacherLabel && (
                                  <div className="text-[9px] opacity-80 truncate">
                                    {teacherLabel}
                                  </div>
                                )}
                              </>
                            )}
                            {entry.kind === 'homeroom' && (
                              <div className="text-[10px]">{groupLabels}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-300 no-print">
                            {p.isLunchOption ? 'พัก/ว่าง' : 'ว่าง'}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-[10px] text-slate-500">
          * คาบที่ 4 (11:30-12:30) หรือ คาบที่ 5 (12:30-13:30) กำหนดให้กลุ่มเรียนได้พักกลางวันอย่างน้อย 1 คาบต่อวัน • วันพุธ คาบ 8-9 สงวนไว้สำหรับคาบกิจกรรม
        </div>

        {/* 4-Column Signatories Footer */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 text-center text-xs">
          {(institution?.signatories || []).map((sig, idx) => (
            <div key={idx} className="space-y-1">
              <div className="pt-4">ลงชื่อ..................................................</div>
              <div className="font-medium">({sig.name || '........................................'})</div>
              <div className="text-slate-600">{sig.role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
