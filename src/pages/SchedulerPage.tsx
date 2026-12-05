import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { generateTimetable, preValidateScheduleInputs, type SchedulerResult } from '../engine/scheduler';
import { useAppStore } from '../store/AppContext';
import type { NavKey } from '../components/Layout';
import type { Timetable } from '../types';

interface SchedulerPageProps {
  onNavigate: (page: NavKey) => void;
}

export const SchedulerPage: React.FC<SchedulerPageProps> = ({ onNavigate }) => {
  const { state, setState, activeSemesterId } = useAppStore();
  const activeSem = state.semesters.find((s) => s.id === activeSemesterId);
  const [name, setName] = useState(
    `ตารางสอน ภาคเรียน ${activeSem?.term || '2'}/${activeSem?.year || '2569'}`
  );
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<SchedulerResult | null>(null);

  const preValidation = useMemo(
    () =>
      preValidateScheduleInputs({
        semesterId: activeSemesterId,
        teachers: state.teachers,
        groups: state.studentGroups,
        rooms: state.rooms,
        subjects: state.subjects,
        offerings: state.offerings,
        config: state.schedulerConfig,
      }),
    [state, activeSemesterId]
  );

  const handleRun = () => {
    setIsRunning(true);
    setTimeout(() => {
      const res = generateTimetable({
        semesterId: activeSemesterId,
        teachers: state.teachers,
        groups: state.studentGroups,
        rooms: state.rooms,
        subjects: state.subjects,
        offerings: state.offerings,
        config: state.schedulerConfig,
      });

      const now = new Date().toISOString();
      const newTimetable: Timetable = {
        id: `tt-${Date.now()}`,
        name: name.trim() || `ตารางสอน ${now.slice(0, 10)}`,
        semesterId: activeSemesterId,
        status: 'draft',
        createdAt: now,
        updatedAt: now,
        entries: res.entries,
        report: res.report,
      };

      setState((prev) => ({
        ...prev,
        timetables: [newTimetable, ...prev.timetables],
      }));
      setLastResult(res);
      setIsRunning(false);
    }, 30);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">จัดตารางสอนอัตโนมัติ</h1>
        <p className="text-sm text-slate-500">
          คำนวณจัดตารางสอนอัตโนมัติภายใต้ Hard Constraints และปรับแต่ง Soft Constraints ให้เหมาะสมที่สุด
        </p>
      </div>

      {/* Config & Run Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              ชื่อชุดตารางสอน
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={state.schedulerConfig.strictTeacherHours}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    schedulerConfig: {
                      ...prev.schedulerConfig,
                      strictTeacherHours: e.target.checked,
                    },
                  }))
                }
                className="rounded text-blue-600"
              />
              บังคับเกณฑ์ครู {state.schedulerConfig.minTeacherHours}–
              {state.schedulerConfig.maxTeacherHours} คาบ/สัปดาห์
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={state.schedulerConfig.countHomeroomInTeacherLoad}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    schedulerConfig: {
                      ...prev.schedulerConfig,
                      countHomeroomInTeacherLoad: e.target.checked,
                    },
                  }))
                }
                className="rounded text-blue-600"
              />
              นับ Home Room รวมในภาระสอน
            </label>
          </div>
        </div>

        {/* Pre-validation box */}
        {preValidation.errors.length > 0 && (
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              พบข้อจำกัดที่ไม่สามารถจัดตารางได้:
            </div>
            <ul className="list-disc pl-5">
              {preValidation.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {preValidation.warnings.length > 0 && (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              แจ้งเตือนก่อนจัดตาราง (ครูที่ภาระสอนไม่อยู่ในช่วง 18–50 คาบ/สัปดาห์):
            </div>
            <ul className="list-disc pl-5 text-xs space-y-0.5 max-h-36 overflow-y-auto">
              {preValidation.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
            <div className="pt-1">
              <button
                onClick={() => onNavigate('offerings')}
                className="text-xs font-semibold text-amber-800 underline"
              >
                ไปหน้ามอบหมายการสอนเพื่อปรับคาบ หรือกดปุ่มเติมคาบสอนตัวอย่าง →
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={handleRun}
            disabled={isRunning || !preValidation.canAttempt}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {isRunning ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {isRunning ? 'กำลังจัดตาราง...' : 'เริ่มจัดตารางสอนอัตโนมัติ'}
          </button>
        </div>
      </div>

      {/* Generation Result */}
      {lastResult && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">ผลลัพธ์การจัดตารางสอน</h2>
              <p className="text-xs text-slate-500">
                ใช้เวลาคำนวณ {lastResult.durationMs} มิลลิวินาที • บันทึกเป็นฉบับร่างแล้ว
              </p>
            </div>
            <button
              onClick={() => onNavigate('timetable')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
            >
              เปิดดู / แก้ไข / พิมพ์ตารางสอน
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-xl border ${
                lastResult.report.hardPassed
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {lastResult.report.hardPassed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-900">Hard Constraints: ผ่าน 100%</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-5 h-5 text-rose-600" />
                    <span className="text-rose-900">
                      Hard Constraints: พบ {lastResult.report.hardViolations.length} จุด
                    </span>
                  </>
                )}
              </div>
              {lastResult.report.hardViolations.length > 0 && (
                <ul className="mt-2 list-disc pl-5 text-xs text-rose-800 space-y-1 max-h-40 overflow-y-auto">
                  {lastResult.report.hardViolations.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-4 rounded-xl border bg-blue-50 border-blue-200">
              <div className="font-bold text-sm text-blue-900">
                Soft Constraints: {lastResult.report.softScore}% ({lastResult.report.softSatisfied}/
                {lastResult.report.softTotal} เงื่อนไข)
              </div>
              {lastResult.report.softMissed.length > 0 ? (
                <ul className="mt-2 list-disc pl-5 text-xs text-blue-800 space-y-1 max-h-40 overflow-y-auto">
                  {lastResult.report.softMissed.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-blue-800">
                  ตอบสนองเงื่อนไขรองทั้งหมด (เวลาไม่สะดวก + Home Room) ได้ครบถ้วน
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-2">สรุปคาบสอนรายครู</h3>
            <div className="overflow-x-auto border rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b text-slate-600">
                  <tr>
                    <th className="px-3 py-2">ชื่อครูผู้สอน</th>
                    <th className="px-3 py-2 text-center">คาบสอน</th>
                    <th className="px-3 py-2 text-center">Home Room</th>
                    <th className="px-3 py-2 text-center">รวม</th>
                    <th className="px-3 py-2 text-center">สถานะ (18–50)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {lastResult.report.teacherLoadSummary.map((item) => (
                    <tr key={item.teacherId}>
                      <td className="px-3 py-2 font-medium">{item.teacherName}</td>
                      <td className="px-3 py-2 text-center">{item.teachingHours}</td>
                      <td className="px-3 py-2 text-center">{item.homeroomHours}</td>
                      <td className="px-3 py-2 text-center font-bold">{item.totalHours}</td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium ${
                            item.inRange
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {item.inRange ? 'ผ่านเกณฑ์' : 'ไม่เข้าเกณฑ์'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
