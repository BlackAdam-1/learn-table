import React, { useState } from 'react';
import { CalendarOff, Home, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { DAYS, isWednesdayActivitySlot, PERIODS, toSlotKey } from '../constants/schedule';
import { useAppStore } from '../store/AppContext';
import type { DayOfWeek, PeriodNumber, SlotKey, Teacher, TeacherHomeRoom } from '../types';

export const TeachersPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('');
  const [position, setPosition] = useState('');
  const [departmentId, setDepartmentId] = useState(state.departments[0]?.id || '');
  const [unavailableSlots, setUnavailableSlots] = useState<SlotKey[]>([]);
  const [enableHomeRoom, setEnableHomeRoom] = useState(false);
  const [homeRoom, setHomeRoom] = useState<TeacherHomeRoom>({
    groupId: state.studentGroups[0]?.id || '',
    day: 0,
    period: 1,
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setDegree('');
    setPosition('');
    setDepartmentId(state.departments[0]?.id || '');
    setUnavailableSlots([]);
    setEnableHomeRoom(false);
    setHomeRoom({
      groupId: state.studentGroups[0]?.id || '',
      day: 0,
      period: 1,
    });
    setIsModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setCode(t.code);
    setName(t.name);
    setDegree(t.degree);
    setPosition(t.position);
    setDepartmentId(t.departmentId);
    setUnavailableSlots([...t.unavailableSlots]);
    if (t.homeRoom) {
      setEnableHomeRoom(true);
      setHomeRoom({ ...t.homeRoom });
    } else {
      setEnableHomeRoom(false);
      setHomeRoom({
        groupId: state.studentGroups[0]?.id || '',
        day: 0,
        period: 1,
      });
    }
    setIsModalOpen(true);
  };

  const toggleUnavailable = (day: DayOfWeek, period: PeriodNumber) => {
    const key = toSlotKey(day, period);
    setUnavailableSlots((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Teacher = {
      id: editing ? editing.id : `t-${Date.now()}`,
      code: code.trim(),
      shortNumber: editing?.shortNumber,
      name: name.trim(),
      degree: degree.trim(),
      position: position.trim(),
      departmentId,
      unavailableSlots,
      homeRoom: enableHomeRoom ? homeRoom : null,
    };

    if (editing) {
      setState((prev) => ({
        ...prev,
        teachers: prev.teachers.map((t) => (t.id === editing.id ? payload : t)),
      }));
    } else {
      setState((prev) => ({
        ...prev,
        teachers: [...prev.teachers, payload],
      }));
    }
    setIsModalOpen(false);
  };

  const groupMap = new Map(state.studentGroups.map((g) => [g.id, g]));
  const filtered = state.teachers.filter(
    (t) =>
      t.code.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.position.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            ข้อมูลครู & เงื่อนไขรอง (Soft Constraints)
          </h1>
          <p className="text-sm text-slate-500">
            จัดการข้อมูลครู กำหนดเวลาไม่สะดวกสอน และกำหนดคาบ Home Room (1 คาบ/สัปดาห์)
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          เพิ่มครูผู้สอน
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหารหัสครู / ชื่อ-สกุล / ตำแหน่ง..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รหัส</th>
              <th className="px-4 py-3">ชื่อ-สกุล</th>
              <th className="px-4 py-3">วุฒิการศึกษา / ตำแหน่ง</th>
              <th className="px-4 py-3">เวลาไม่สะดวก (Soft)</th>
              <th className="px-4 py-3">Home Room (Soft)</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono">{t.code}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{t.name}</td>
                <td className="px-4 py-3">
                  <div className="text-slate-700">{t.degree}</div>
                  {t.position && (
                    <div className="text-xs text-blue-600 font-medium">{t.position}</div>
                  )}
                </td>
                <td className="px-4 py-3">
                  {t.unavailableSlots.length > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">
                      <CalendarOff className="w-3 h-3" />
                      งด {t.unavailableSlots.length} คาบ
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">สะดวกทุกคาบ</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {t.homeRoom ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                      <Home className="w-3 h-3" />
                      {groupMap.get(t.homeRoom.groupId)?.shortName || '-'} (
                      {DAYS[t.homeRoom.day]?.short} คาบ {t.homeRoom.period})
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">ไม่ได้กำหนด</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => openEdit(t)}
                    className="p-1.5 text-slate-500 hover:text-blue-600"
                    title="แก้ไขข้อมูลและตั้งค่าเงื่อนไขรอง"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`ต้องการลบข้อมูล ${t.name} หรือไม่?`)) {
                        setState((prev) => ({
                          ...prev,
                          teachers: prev.teachers.filter((x) => x.id !== t.id),
                        }));
                      }
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-4xl w-full p-6 space-y-5 shadow-xl my-8"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">
                {editing ? `แก้ไขข้อมูล: ${editing.name}` : 'เพิ่มครูผู้สอน'}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">รหัสครู *</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อ-สกุล *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">วุฒิการศึกษา</label>
                <input
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ตำแหน่งพิเศษ</label>
                <input
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="เช่น หัวหน้าแผนกวิชา..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Soft Constraint 1: Home Room */}
            <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-indigo-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableHomeRoom}
                  onChange={(e) => setEnableHomeRoom(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                กำหนดคาบ Home Room (1 คาบ/สัปดาห์ — เงื่อนไขรอง)
              </label>

              {enableHomeRoom && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      กลุ่มเรียนที่ปรึกษา
                    </label>
                    <select
                      value={homeRoom.groupId}
                      onChange={(e) => setHomeRoom({ ...homeRoom, groupId: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                    >
                      {state.studentGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.shortName} - {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">วัน</label>
                    <select
                      value={homeRoom.day}
                      onChange={(e) =>
                        setHomeRoom({ ...homeRoom, day: Number(e.target.value) as DayOfWeek })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                    >
                      {DAYS.map((d) => (
                        <option key={d.day} value={d.day}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">คาบที่</label>
                    <select
                      value={homeRoom.period}
                      onChange={(e) =>
                        setHomeRoom({
                          ...homeRoom,
                          period: Number(e.target.value) as PeriodNumber,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
                    >
                      {PERIODS.map((p) => (
                        <option
                          key={p.period}
                          value={p.period}
                          disabled={isWednesdayActivitySlot(homeRoom.day, p.period)}
                        >
                          คาบ {p.period} ({p.time})
                          {isWednesdayActivitySlot(homeRoom.day, p.period)
                            ? ' — กิจกรรม'
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Soft Constraint 2: Unavailable Slots */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-800">
                    ช่วงเวลาที่ต้องการงดสอน (Soft Constraint)
                  </div>
                  <div className="text-xs text-slate-500">
                    คลิกเลือกช่องเวลาที่ไม่สะดวกสอน (สีแดง = ไม่ต้องการสอนในคาบนั้น)
                  </div>
                </div>
                {unavailableSlots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnavailableSlots([])}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    ล้างที่เลือกทั้งหมด
                  </button>
                )}
              </div>

              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-xs text-center border-collapse">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-2 border text-left">วัน / คาบ</th>
                      {PERIODS.map((p) => (
                        <th key={p.period} className="p-1.5 border min-w-[54px]">
                          <div>คาบ {p.period}</div>
                          <div className="text-[10px] text-slate-500 font-normal">
                            {p.time}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DAYS.map((d) => (
                      <tr key={d.day}>
                        <td className="p-2 border font-medium text-left bg-slate-50 whitespace-nowrap">
                          {d.label}
                        </td>
                        {PERIODS.map((p) => {
                          const key = toSlotKey(d.day, p.period);
                          const isWedAct = isWednesdayActivitySlot(d.day, p.period);
                          const selected = unavailableSlots.includes(key);
                          return (
                            <td key={p.period} className="p-1 border">
                              {isWedAct ? (
                                <span className="block py-1 text-[10px] text-slate-400 bg-slate-100 rounded">
                                  กิจกรรม
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => toggleUnavailable(d.day, p.period)}
                                  className={`w-full py-1.5 rounded text-[11px] font-medium transition-colors ${
                                    selected
                                      ? 'bg-rose-500 text-white'
                                      : 'bg-white hover:bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {selected ? 'งด' : 'ว่าง'}
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border rounded-lg text-sm"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium"
              >
                บันทึกข้อมูลครู
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
