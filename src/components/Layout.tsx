import React from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck,
  Cloud,
  CloudOff,
  DoorOpen,
  GraduationCap,
  Layers,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
  ClipboardList,
} from 'lucide-react';
import { useAppStore } from '../store/AppContext';

export type NavKey =
  | 'dashboard'
  | 'scheduler'
  | 'timetable'
  | 'offerings'
  | 'institution'
  | 'semesters'
  | 'departments'
  | 'teachers'
  | 'groups'
  | 'rooms'
  | 'subjects';

interface LayoutProps {
  activePage: NavKey;
  onNavigate: (page: NavKey) => void;
  children: React.ReactNode;
}

const MAIN_NAV: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', label: 'ภาพรวมระบบ', icon: LayoutDashboard },
  { key: 'offerings', label: 'มอบหมายการสอน', icon: ClipboardList },
  { key: 'scheduler', label: 'จัดตารางสอนอัตโนมัติ', icon: Sparkles },
  { key: 'timetable', label: 'ดูและพิมพ์ตารางสอน', icon: CalendarCheck },
];

const MASTER_NAV: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'institution', label: 'ข้อมูลสถานศึกษา', icon: Building2 },
  { key: 'semesters', label: 'ข้อมูลภาคเรียน', icon: Calendar },
  { key: 'departments', label: 'ข้อมูลแผนกวิชา', icon: Layers },
  { key: 'teachers', label: 'ข้อมูลครู & เงื่อนไขรอง', icon: Users },
  { key: 'groups', label: 'ข้อมูลกลุ่มเรียน', icon: GraduationCap },
  { key: 'rooms', label: 'ข้อมูลห้องเรียน', icon: DoorOpen },
  { key: 'subjects', label: 'ข้อมูลรายวิชา', icon: BookOpen },
];

export const Layout: React.FC<LayoutProps> = ({ activePage, onNavigate, children }) => {
  const {
    state,
    activeSemesterId,
    setActiveSemesterId,
    firebaseStatus,
    firebaseMessage,
    isSyncing,
    syncToFirebase,
    pullFromFirebase,
    resetToSeedData,
  } = useAppStore();

  const institution = state.institutions[0];

  const handleSync = async () => {
    try {
      await syncToFirebase();
    } catch {
      // message shown via context
    }
  };

  const handlePull = async () => {
    try {
      await pullFromFirebase();
    } catch {
      // message shown via context
    }
  };

  const statusColors: Record<typeof firebaseStatus, string> = {
    connected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'not-configured': 'bg-amber-50 text-amber-700 border-amber-200',
    'permission-denied': 'bg-orange-50 text-orange-700 border-orange-200',
    offline: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="no-print w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
              LT
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 truncate text-sm">
                ระบบจัดตารางสอน
              </div>
              <div className="text-xs text-slate-500 truncate">
                {institution?.name || 'วิทยาลัยเทคนิคระยอง'}
              </div>
            </div>
          </div>
        </div>

        <nav className="p-3 flex-1 overflow-y-auto space-y-5">
          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              เมนูหลัก
            </div>
            <div className="space-y-1">
              {MAIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => onNavigate(item.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              ข้อมูลพื้นฐาน (CRUD)
            </div>
            <div className="space-y-1">
              {MASTER_NAV.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => onNavigate(item.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <button
            onClick={() => {
              if (
                window.confirm(
                  'ต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นข้อมูลตั้งต้นจากไฟล์ Excel หรือไม่?'
                )
              ) {
                resetToSeedData();
              }
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            โหลดข้อมูลตั้งต้นจาก Excel
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-slate-500">ภาคเรียนที่ใช้งาน:</label>
            <select
              value={activeSemesterId}
              onChange={(e) => setActiveSemesterId(e.target.value)}
              className="text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {state.semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  ภาคเรียน {s.term}/{s.year}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              title={firebaseMessage}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${statusColors[firebaseStatus]}`}
            >
              {firebaseStatus === 'connected' ? (
                <Cloud className="w-3.5 h-3.5" />
              ) : (
                <CloudOff className="w-3.5 h-3.5" />
              )}
              <span className="max-w-[220px] truncate">{firebaseMessage}</span>
            </div>

            <button
              onClick={handlePull}
              disabled={isSyncing}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              ดึงจาก Firebase
            </button>

            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Cloud className="w-3.5 h-3.5" />
              ซิงค์ขึ้น Firebase
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-x-auto">{children}</main>
      </div>
    </div>
  );
};
