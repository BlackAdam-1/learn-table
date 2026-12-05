import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  DoorOpen,
  GraduationCap,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store/AppContext';
import type { NavKey } from '../components/Layout';

interface DashboardPageProps {
  onNavigate: (page: NavKey) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { state, activeSemesterId, firebaseStatus } = useAppStore();
  const semesterOfferings = state.offerings.filter(
    (o) => o.semesterId === activeSemesterId
  );
  const semesterTimetables = state.timetables.filter(
    (t) => t.semesterId === activeSemesterId
  );
  const latestTimetable = semesterTimetables[0];

  const teacherStats = state.teachers.map((t) => {
    const offHours = semesterOfferings
      .filter((o) => o.teacherId === t.id)
      .reduce((s, o) => s + o.hoursPerWeek, 0);
    const hrBonus =
      t.homeRoom && state.schedulerConfig.countHomeroomInTeacherLoad ? 1 : 0;
    const total = offHours + hrBonus;
    const inRange =
      total >= state.schedulerConfig.minTeacherHours &&
      total <= state.schedulerConfig.maxTeacherHours;
    return { teacher: t, total, inRange };
  });

  const teachersReadyCount = teacherStats.filter((x) => x.inRange).length;

  const cards = [
    {
      label: 'ครูผู้สอน',
      value: state.teachers.length,
      sub: `ผ่านเกณฑ์ 18-50 ชม.: ${teachersReadyCount}/${state.teachers.length}`,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
      nav: 'teachers' as NavKey,
    },
    {
      label: 'กลุ่มเรียน',
      value: state.studentGroups.length,
      sub: 'ปวช. และ ปวส.',
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-600',
      nav: 'groups' as NavKey,
    },
    {
      label: 'ห้องเรียน',
      value: state.rooms.length,
      sub: 'ทฤษฎี / ปฏิบัติ / สถานประกอบการ',
      icon: DoorOpen,
      color: 'bg-teal-50 text-teal-600',
      nav: 'rooms' as NavKey,
    },
    {
      label: 'รายวิชา',
      value: state.subjects.length,
      sub: `มอบหมายแล้ว ${semesterOfferings.length} รายการ`,
      icon: BookOpen,
      color: 'bg-amber-50 text-amber-600',
      nav: 'subjects' as NavKey,
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ภาพรวมระบบจัดตารางสอน</h1>
          <p className="text-sm text-slate-500">
            {state.institutions[0]?.name} — แผนกวิชา{' '}
            {state.departments[0]?.name}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('offerings')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ClipboardList className="w-4 h-4" />
            จัดการมอบหมายสอน
          </button>
          <button
            onClick={() => onNavigate('scheduler')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Sparkles className="w-4 h-4" />
            จัดตารางสอนอัตโนมัติ
          </button>
        </div>
      </div>

      {firebaseStatus === 'not-configured' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            <div className="font-semibold">
              ยังไม่ได้เปิดฐานข้อมูล Cloud Firestore ในโปรเจกต์ learn-table-72c22
            </div>
            <p className="text-amber-800 mt-0.5">
              ตอนนี้ระบบบันทึกข้อมูลทั้งหมดไว้ในเครื่อง (LocalStorage) อัตโนมัติเพื่อให้ใช้งานได้ทันที
              เมื่อเปิดใช้ Firestore ใน Firebase Console แล้ว สามารถกดปุ่ม{' '}
              <strong>&ldquo;ซิงค์ขึ้น Firebase&rdquo;</strong> ที่แถบด้านบนเพื่ออัปโหลดข้อมูลทั้งหมดขึ้น Cloud ได้เลย
            </p>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={() => onNavigate(c.nav)}
              className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{c.label}</span>
                <div className={`p-2 rounded-lg ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{c.value}</div>
              <div className="mt-1 text-xs text-slate-500">{c.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Constraints & Latest Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            เงื่อนไขการจัดตารางสอนที่บังคับใช้
          </h2>
          <div className="space-y-2 text-sm">
            <div className="font-semibold text-slate-700">เงื่อนไขหลัก (Hard Constraints):</div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>วันจันทร์ – ศุกร์, คาบละ 1 ชม. จำนวน 11 คาบ (08:30 – 19:30 น.)</li>
              <li>ทุกกลุ่มเรียนต้องได้พักกลางวัน 1 คาบ (คาบ 4 หรือ คาบ 5) ทุกวัน</li>
              <li>ครูแต่ละคนมีคาบสอน 18 – 50 คาบ/สัปดาห์</li>
              <li>วันพุธ คาบ 8 – 9 (15:30 – 17:30 น.) สงวนเป็นคาบกิจกรรม</li>
              <li>ครู / กลุ่มเรียน / ห้องเรียน ต้องไม่ชนกันในเวลาเดียวกัน</li>
            </ul>
            <div className="font-semibold text-slate-700 pt-2">
              เงื่อนไขรอง (Soft Constraints):
            </div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>กำหนดวัน/คาบที่ครูไม่สะดวกสอนเป็นรายบุคคล</li>
              <li>กำหนดคาบ Home Room 1 คาบต่อสัปดาห์ของครูที่ปรึกษา</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-blue-600" />
            สถานะตารางสอนล่าสุด
          </h2>
          {latestTimetable ? (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900">{latestTimetable.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  อัปเดตเมื่อ {new Date(latestTimetable.updatedAt).toLocaleString('th-TH')}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      latestTimetable.report.hardPassed
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    Hard: {latestTimetable.report.hardPassed ? 'ผ่านทั้งหมด' : 'มีข้อขัดแย้ง'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    Soft Score: {latestTimetable.report.softScore}%
                  </span>
                </div>
              </div>
              <button
                onClick={() => onNavigate('timetable')}
                className="w-full py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
              >
                เปิดดู / ปรับแก้ / พิมพ์ตารางสอน
              </button>
            </div>
          ) : (
            <div className="text-sm text-slate-500 py-6 text-center space-y-3">
              <p>ยังไม่มีตารางสอนที่สร้างในภาคเรียนนี้</p>
              <button
                onClick={() => onNavigate('scheduler')}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                ไปหน้าจัดตารางสอนอัตโนมัติ
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Teacher Load Monitor */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            สรุปภาระงานสอนรายครู (เกณฑ์ {state.schedulerConfig.minTeacherHours}–
            {state.schedulerConfig.maxTeacherHours} คาบ/สัปดาห์)
          </h2>
          <button
            onClick={() => onNavigate('offerings')}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            แก้ไขภาระสอน →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {teacherStats.map(({ teacher, total, inRange }) => {
            const pct = Math.min(100, Math.round((total / 50) * 100));
            return (
              <div
                key={teacher.id}
                className="p-3 rounded-lg border border-slate-200 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 truncate">{teacher.name}</span>
                  <span
                    className={`font-semibold text-xs px-2 py-0.5 rounded-full ${
                      inRange
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {total} คาบ/สัปดาห์
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      inRange ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
