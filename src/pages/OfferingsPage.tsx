import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, Search, Trash2, Wand2, X } from 'lucide-react';
import { useAppStore } from '../store/AppContext';
import type { CourseOffering } from '../types';

export const OfferingsPage: React.FC = () => {
  const { state, setState, activeSemesterId } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterTeacherId, setFilterTeacherId] = useState('');
  const [editing, setEditing] = useState<CourseOffering | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [roomId, setRoomId] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(3);
  const [preferredBlockSize, setPreferredBlockSize] = useState<string>('');

  const semesterOfferings = state.offerings.filter(
    (o) => o.semesterId === activeSemesterId
  );

  const subjectMap = new Map(state.subjects.map((s) => [s.id, s]));
  const teacherMap = new Map(state.teachers.map((t) => [t.id, t]));
  const groupMap = new Map(state.studentGroups.map((g) => [g.id, g]));
  const roomMap = new Map(state.rooms.map((r) => [r.id, r]));

  const teacherLoad = state.teachers.map((t) => {
    const classHrs = semesterOfferings
      .filter((o) => o.teacherId === t.id)
      .reduce((s, o) => s + o.hoursPerWeek, 0);
    const hrHrs =
      t.homeRoom && state.schedulerConfig.countHomeroomInTeacherLoad ? 1 : 0;
    const total = classHrs + hrHrs;
    const ok =
      total >= state.schedulerConfig.minTeacherHours &&
      total <= state.schedulerConfig.maxTeacherHours;
    return { teacher: t, total, ok };
  });

  const openCreate = () => {
    const firstSubj = state.subjects[0];
    setEditing(null);
    setSubjectId(firstSubj?.id || '');
    setTeacherId(state.teachers[0]?.id || '');
    setGroupIds(state.studentGroups[0] ? [state.studentGroups[0].id] : []);
    setRoomId('');
    setHoursPerWeek(firstSubj?.hours || 3);
    setPreferredBlockSize('');
    setIsModalOpen(true);
  };

  const openEdit = (o: CourseOffering) => {
    setEditing(o);
    setSubjectId(o.subjectId);
    setTeacherId(o.teacherId);
    setGroupIds([...o.groupIds]);
    setRoomId(o.roomId);
    setHoursPerWeek(o.hoursPerWeek);
    setPreferredBlockSize(o.preferredBlockSize ? String(o.preferredBlockSize) : '');
    setIsModalOpen(true);
  };

  const toggleGroup = (gid: string) => {
    setGroupIds((prev) =>
      prev.includes(gid) ? prev.filter((x) => x !== gid) : [...prev, gid]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (groupIds.length === 0) {
      alert('กรุณาเลือกอย่างน้อย 1 กลุ่มเรียน');
      return;
    }

    const payload: CourseOffering = {
      id: editing ? editing.id : `off-${Date.now()}`,
      semesterId: activeSemesterId,
      subjectId,
      teacherId,
      groupIds,
      roomId,
      hoursPerWeek,
      preferredBlockSize: preferredBlockSize ? Number(preferredBlockSize) : undefined,
    };

    if (editing) {
      setState((prev) => ({
        ...prev,
        offerings: prev.offerings.map((o) => (o.id === editing.id ? payload : o)),
      }));
    } else {
      setState((prev) => ({ ...prev, offerings: [...prev.offerings, payload] }));
    }
    setIsModalOpen(false);
  };

  // Helper: fill missing hours for teachers under min (18) using existing /3 groups from Excel!
  const handleAutoBalanceUnderloaded = () => {
    const underloaded = teacherLoad.filter(
      (x) => x.total < state.schedulerConfig.minTeacherHours
    );
    if (underloaded.length === 0) {
      alert('ครูทุกคนมีคาบสอนครบตามเกณฑ์แล้ว');
      return;
    }

    // Also inspect group capacity before adding
    const groupHours = new Map<string, number>();
    for (const o of semesterOfferings) {
      for (const gid of o.groupIds) {
        groupHours.set(gid, (groupHours.get(gid) || 0) + o.hoursPerWeek);
      }
    }

    const newOfferings: CourseOffering[] = [];
    let idx = 0;

    // Prioritize groups with plenty of spare capacity (like IT.2/3, IT.3/3 which currently have 0 hours!)
    const candidateGroups = [...state.studentGroups].sort(
      (a, b) => (groupHours.get(a.id) || 0) - (groupHours.get(b.id) || 0)
    );

    for (const item of underloaded) {
      let needed = state.schedulerConfig.minTeacherHours - item.total;
      for (const g of candidateGroups) {
        if (needed <= 0) break;
        const gUsed = groupHours.get(g.id) || 0;
        const gAvail = 44 - gUsed; // keep comfortable room for lunch/activity
        if (gAvail <= 0) continue;

        const subj = state.subjects[idx % state.subjects.length];
        idx += 1;
        const hrs = Math.min(needed, gAvail, 5);
        if (hrs <= 0) continue;

        newOfferings.push({
          id: `off-bal-${Date.now()}-${idx}`,
          semesterId: activeSemesterId,
          subjectId: subj.id,
          teacherId: item.teacher.id,
          groupIds: [g.id],
          roomId: '',
          hoursPerWeek: hrs,
        });
        groupHours.set(g.id, gUsed + hrs);
        needed -= hrs;
      }
    }

    if (newOfferings.length > 0) {
      setState((prev) => ({
        ...prev,
        offerings: [...prev.offerings, ...newOfferings],
      }));
    }
  };

  const filtered = semesterOfferings.filter((o) => {
    if (filterTeacherId && o.teacherId !== filterTeacherId) return false;
    if (!search.trim()) return true;
    const subj = subjectMap.get(o.subjectId);
    const teacher = teacherMap.get(o.teacherId);
    const gNames = o.groupIds.map((gid) => groupMap.get(gid)?.shortName || '').join(' ');
    const hay = `${subj?.code || ''} ${subj?.name || ''} ${teacher?.name || ''} ${gNames}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">มอบหมายการสอนรายภาคเรียน</h1>
          <p className="text-sm text-slate-500">
            จับคู่ รายวิชา + กลุ่มเรียน (เลือกเรียนรวมหรือเรียนแยกได้) + ครูผู้สอน + ห้องเรียน
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleAutoBalanceUnderloaded}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100"
          >
            <Wand2 className="w-4 h-4" />
            เติมคาบสอนตัวอย่างให้ครูที่ต่ำกว่า {state.schedulerConfig.minTeacherHours} คาบ
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            เพิ่มมอบหมายการสอน
          </button>
        </div>
      </div>

      {/* Live Teacher Load Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-600 mb-2">
          ภาระงานครูปัจจุบัน (เกณฑ์ {state.schedulerConfig.minTeacherHours}–
          {state.schedulerConfig.maxTeacherHours} คาบ/สัปดาห์) — คลิกชื่อครูเพื่อกรอง
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterTeacherId('')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
              filterTeacherId === ''
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            ทั้งหมด ({semesterOfferings.length})
          </button>
          {teacherLoad.map(({ teacher, total, ok }) => (
            <button
              key={teacher.id}
              onClick={() =>
                setFilterTeacherId(filterTeacherId === teacher.id ? '' : teacher.id)
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                filterTeacherId === teacher.id
                  ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-50 text-blue-800'
                  : ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              )}
              <span>{teacher.name.replace('นางสาว', 'อ.').replace('นาย', 'อ.')}</span>
              <span className="font-bold">({total})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหารหัสวิชา / ชื่อวิชา / ครู / กลุ่มเรียน..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รายวิชา</th>
              <th className="px-4 py-3">กลุ่มเรียน</th>
              <th className="px-4 py-3">ครูผู้สอน</th>
              <th className="px-4 py-3">ห้องเรียน</th>
              <th className="px-4 py-3 text-center">คาบ/สัปดาห์</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((o) => {
              const subj = subjectMap.get(o.subjectId);
              const teacher = teacherMap.get(o.teacherId);
              const room = o.roomId ? roomMap.get(o.roomId) : null;
              return (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs text-slate-500">{subj?.code}</div>
                    <div className="font-medium text-slate-900">{subj?.name || o.subjectId}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {o.groupIds.map((gid) => (
                        <span
                          key={gid}
                          className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-medium"
                        >
                          {groupMap.get(gid)?.shortName || gid}
                        </span>
                      ))}
                      {o.groupIds.length > 1 && (
                        <span className="text-[11px] text-slate-400 self-center">(เรียนรวม)</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{teacher?.name || o.teacherId}</td>
                  <td className="px-4 py-3 text-xs">
                    {room ? (
                      <span className="font-mono font-semibold text-blue-700">{room.code}</span>
                    ) : (
                      <span className="text-slate-400">จัดอัตโนมัติ</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold">{o.hoursPerWeek}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(o)}
                      className="p-1.5 text-slate-500 hover:text-blue-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('ต้องการลบรายการมอบหมายสอนนี้หรือไม่?')) {
                          setState((prev) => ({
                            ...prev,
                            offerings: prev.offerings.filter((x) => x.id !== o.id),
                          }));
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl my-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing ? 'แก้ไขการมอบหมายสอน' : 'เพิ่มการมอบหมายสอน'}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">รายวิชา *</label>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    setSubjectId(sid);
                    const s = subjectMap.get(sid);
                    if (s && !editing) setHoursPerWeek(s.hours);
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name} ({s.hours} ชม.)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ครูผู้สอน *</label>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {state.teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  กลุ่มเรียน * (เลือกได้มากกว่า 1 กลุ่มกรณีเรียนรวม)
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-2.5 border rounded-lg max-h-40 overflow-y-auto">
                  {state.studentGroups.map((g) => {
                    const checked = groupIds.includes(g.id);
                    return (
                      <label
                        key={g.id}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs cursor-pointer border ${
                          checked
                            ? 'bg-blue-50 border-blue-400 text-blue-800 font-medium'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleGroup(g.id)}
                          className="rounded"
                        />
                        <span>{g.shortName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    ห้องเรียน
                  </label>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">จัดอัตโนมัติ</option>
                    {state.rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} ({r.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    คาบ/สัปดาห์
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    แบ่งบล็อกละ (คาบ)
                  </label>
                  <select
                    value={preferredBlockSize}
                    onChange={(e) => setPreferredBlockSize(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">อัตโนมัติ</option>
                    <option value="1">ทีละ 1 คาบ</option>
                    <option value="2">ทีละ 2 คาบ</option>
                    <option value="3">ทีละ 3 คาบ</option>
                    <option value="4">ทีละ 4 คาบ</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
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
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
