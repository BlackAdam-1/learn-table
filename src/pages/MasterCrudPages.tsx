import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useAppStore } from '../store/AppContext';
import type {
  Department,
  Room,
  RoomType,
  Semester,
  StudentGroup,
  Subject,
  SubjectCategory,
} from '../types';

/* ---------------------- 1. Semesters CRUD ---------------------- */
export const SemestersPage: React.FC = () => {
  const { state, setState, activeSemesterId, setActiveSemesterId } = useAppStore();
  const [term, setTerm] = useState('1');
  const [year, setYear] = useState('2570');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !year.trim()) return;
    if (editingId) {
      setState((prev) => ({
        ...prev,
        semesters: prev.semesters.map((s) =>
          s.id === editingId ? { ...s, term: term.trim(), year: year.trim() } : s
        ),
      }));
      setEditingId(null);
    } else {
      const newSem: Semester = {
        id: `sem-${term.trim()}-${year.trim()}-${Date.now()}`,
        term: term.trim(),
        year: year.trim(),
        isActive: state.semesters.length === 0,
      };
      setState((prev) => ({ ...prev, semesters: [...prev.semesters, newSem] }));
    }
  };

  const handleDelete = (id: string) => {
    if (state.semesters.length <= 1) {
      alert('ต้องมีอย่างน้อย 1 ภาคเรียน');
      return;
    }
    if (!window.confirm('ต้องการลบภาคเรียนนี้หรือไม่?')) return;
    const next = state.semesters.filter((s) => s.id !== id);
    setState((prev) => ({ ...prev, semesters: next }));
    if (activeSemesterId === id && next[0]) setActiveSemesterId(next[0].id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ข้อมูลภาคเรียน</h1>
        <p className="text-sm text-slate-500">จัดการภาคเรียนและปีการศึกษา</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">ภาคเรียนที่</label>
          <select
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          >
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="ฤดูร้อน">ฤดูร้อน</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">ปีการศึกษา</label>
          <input
            type="text"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="เช่น 2569"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm w-32"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          {editingId ? 'บันทึกการแก้ไข' : 'เพิ่มภาคเรียน'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-600"
          >
            ยกเลิก
          </button>
        )}
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">ภาคเรียนที่</th>
              <th className="px-4 py-3">ปีการศึกษา</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.semesters.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{s.term}</td>
                <td className="px-4 py-3">{s.year}</td>
                <td className="px-4 py-3">
                  {s.id === activeSemesterId ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                      กำลังใช้งาน
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveSemesterId(s.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      ตั้งเป็นภาคเรียนปัจจุบัน
                    </button>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => {
                      setEditingId(s.id);
                      setTerm(s.term);
                      setYear(s.year);
                    }}
                    className="p-1.5 text-slate-500 hover:text-blue-600"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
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
    </div>
  );
};

/* ---------------------- 2. Departments CRUD ---------------------- */
export const DepartmentsPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    if (editingId) {
      setState((prev) => ({
        ...prev,
        departments: prev.departments.map((d) =>
          d.id === editingId ? { ...d, code: code.trim(), name: name.trim() } : d
        ),
      }));
      setEditingId(null);
    } else {
      const dept: Department = {
        id: `dept-${Date.now()}`,
        code: code.trim(),
        name: name.trim(),
      };
      setState((prev) => ({ ...prev, departments: [...prev.departments, dept] }));
    }
    setCode('');
    setName('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">ข้อมูลแผนกวิชา</h1>
        <p className="text-sm text-slate-500">จัดการรหัสและชื่อแผนกวิชา</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">รหัสแผนก *</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="เช่น 901"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm w-32"
          />
        </div>
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อแผนกวิชา *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="เช่น เทคโนโลยีสารสนเทศและการสื่อสาร"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          {editingId ? 'บันทึก' : 'เพิ่มแผนก'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setCode('');
              setName('');
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          >
            ยกเลิก
          </button>
        )}
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รหัสแผนกวิชา</th>
              <th className="px-4 py-3">ชื่อแผนกวิชา</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.departments.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono font-medium">{d.code}</td>
                <td className="px-4 py-3">{d.name}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => {
                      setEditingId(d.id);
                      setCode(d.code);
                      setName(d.name);
                    }}
                    className="p-1.5 text-slate-500 hover:text-blue-600"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (state.departments.length <= 1) return alert('ต้องมีอย่างน้อย 1 แผนก');
                      if (window.confirm('ต้องการลบแผนกนี้หรือไม่?')) {
                        setState((prev) => ({
                          ...prev,
                          departments: prev.departments.filter((x) => x.id !== d.id),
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
    </div>
  );
};

/* ---------------------- 3. Student Groups CRUD ---------------------- */
export const GroupsPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<StudentGroup | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState<Omit<StudentGroup, 'id'>>({
    code: '',
    name: '',
    shortName: '',
    level: 'ปวช.',
    yearLevel: 1,
    studentCount: 25,
    departmentId: state.departments[0]?.id || '',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      name: '',
      shortName: '',
      level: 'ปวช.',
      yearLevel: 1,
      studentCount: 25,
      departmentId: state.departments[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (g: StudentGroup) => {
    setEditing(g);
    setForm({
      code: g.code,
      name: g.name,
      shortName: g.shortName,
      level: g.level,
      yearLevel: g.yearLevel,
      studentCount: g.studentCount,
      departmentId: g.departmentId,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      setState((prev) => ({
        ...prev,
        studentGroups: prev.studentGroups.map((g) =>
          g.id === editing.id ? { ...form, id: editing.id } : g
        ),
      }));
    } else {
      const next: StudentGroup = { ...form, id: `g-${Date.now()}` };
      setState((prev) => ({ ...prev, studentGroups: [...prev.studentGroups, next] }));
    }
    setIsModalOpen(false);
  };

  const filtered = state.studentGroups.filter(
    (g) =>
      g.code.toLowerCase().includes(search.toLowerCase()) ||
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.shortName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ข้อมูลกลุ่มเรียน</h1>
          <p className="text-sm text-slate-500">ทั้งหมด {state.studentGroups.length} กลุ่มเรียน</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          เพิ่มกลุ่มเรียน
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหารหัสกลุ่ม / ชื่อกลุ่ม / ชื่อย่อ..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รหัสกลุ่มเรียน</th>
              <th className="px-4 py-3">ชื่อย่อ</th>
              <th className="px-4 py-3">ชื่อกลุ่มเรียน</th>
              <th className="px-4 py-3">ระดับ / ชั้นปี</th>
              <th className="px-4 py-3 text-center">จำนวน นศ.</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((g) => (
              <tr key={g.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono">{g.code}</td>
                <td className="px-4 py-3 font-semibold text-blue-700">{g.shortName}</td>
                <td className="px-4 py-3">{g.name}</td>
                <td className="px-4 py-3">
                  {g.level} ปี {g.yearLevel}
                </td>
                <td className="px-4 py-3 text-center">{g.studentCount}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(g)} className="p-1.5 text-slate-500 hover:text-blue-600">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`ต้องการลบกลุ่ม ${g.shortName} หรือไม่?`)) {
                        setState((prev) => ({
                          ...prev,
                          studentGroups: prev.studentGroups.filter((x) => x.id !== g.id),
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
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing ? 'แก้ไขกลุ่มเรียน' : 'เพิ่มกลุ่มเรียน'}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">รหัสกลุ่มเรียน *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อย่อกลุ่ม *</label>
                <input
                  required
                  value={form.shortName}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                  placeholder="เช่น IT.1/1"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อกลุ่มเรียน *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ระดับ</label>
                <select
                  value={form.level}
                  onChange={(e) =>
                    setForm({ ...form, level: e.target.value as 'ปวช.' | 'ปวส.' })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="ปวช.">ปวช.</option>
                  <option value="ปวส.">ปวส.</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ชั้นปี</label>
                <input
                  type="number"
                  min={1}
                  max={3}
                  value={form.yearLevel}
                  onChange={(e) => setForm({ ...form, yearLevel: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">จำนวนนักศึกษา</label>
                <input
                  type="number"
                  min={1}
                  value={form.studentCount}
                  onChange={(e) => setForm({ ...form, studentCount: Number(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">แผนกวิชา</label>
                <select
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {state.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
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

/* ---------------------- 4. Rooms CRUD ---------------------- */
const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  lab: 'ห้องปฏิบัติการคอมพิวเตอร์',
  theory: 'ห้องเรียนทฤษฎี',
  activity: 'ลาน/ห้องกิจกรรม',
  workplace: 'สถานประกอบการ',
};

export const RoomsPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [editing, setEditing] = useState<Room | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<Room, 'id'>>({
    code: '',
    name: '',
    type: 'lab',
    capacity: 45,
    departmentId: state.departments[0]?.id || '',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      name: '',
      type: 'lab',
      capacity: 45,
      departmentId: state.departments[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (r: Room) => {
    setEditing(r);
    setForm({
      code: r.code,
      name: r.name,
      type: r.type,
      capacity: r.capacity,
      departmentId: r.departmentId,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)),
      }));
    } else {
      setState((prev) => ({
        ...prev,
        rooms: [...prev.rooms, { ...form, id: `r-${Date.now()}` }],
      }));
    }
    setIsModalOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ข้อมูลห้องเรียน</h1>
          <p className="text-sm text-slate-500">ทั้งหมด {state.rooms.length} ห้อง</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          เพิ่มห้องเรียน
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รหัสห้อง</th>
              <th className="px-4 py-3">ชื่อห้องเรียน</th>
              <th className="px-4 py-3">ประเภท</th>
              <th className="px-4 py-3 text-center">ความจุ (คน)</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.rooms.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono font-semibold text-blue-700">{r.code}</td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3">{ROOM_TYPE_LABELS[r.type]}</td>
                <td className="px-4 py-3 text-center">{r.capacity}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(r)} className="p-1.5 text-slate-500 hover:text-blue-600">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`ต้องการลบห้อง ${r.code} หรือไม่?`)) {
                        setState((prev) => ({
                          ...prev,
                          rooms: prev.rooms.filter((x) => x.id !== r.id),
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
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing ? 'แก้ไขห้องเรียน' : 'เพิ่มห้องเรียน'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">รหัสห้อง *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="เช่น IT4"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อห้องเรียน *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ประเภทห้อง</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as RoomType })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ความจุ</label>
                  <input
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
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

/* ---------------------- 5. Subjects CRUD ---------------------- */
export const SubjectsPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Subject | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState<Omit<Subject, 'id'>>({
    code: '',
    name: '',
    theory: 1,
    practice: 2,
    credit: 2,
    hours: 3,
    category: 'normal',
    preferredRoomType: 'lab',
    departmentId: state.departments[0]?.id || '',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      name: '',
      theory: 1,
      practice: 2,
      credit: 2,
      hours: 3,
      category: 'normal',
      preferredRoomType: 'lab',
      departmentId: state.departments[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (s: Subject) => {
    setEditing(s);
    setForm({
      code: s.code,
      name: s.name,
      theory: s.theory,
      practice: s.practice,
      credit: s.credit,
      hours: s.hours,
      category: s.category,
      preferredRoomType: s.preferredRoomType,
      departmentId: s.departmentId,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === editing.id ? { ...form, id: editing.id } : s
        ),
      }));
    } else {
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { ...form, id: `s-${Date.now()}` }],
      }));
    }
    setIsModalOpen(false);
  };

  const filtered = state.subjects.filter(
    (s) =>
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ข้อมูลรายวิชา</h1>
          <p className="text-sm text-slate-500">ทั้งหมด {state.subjects.length} รายวิชา</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          เพิ่มรายวิชา
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหารหัสวิชา หรือ ชื่อรายวิชา..."
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3">รหัสวิชา</th>
              <th className="px-4 py-3">ชื่อรายวิชา</th>
              <th className="px-4 py-3 text-center">ท.</th>
              <th className="px-4 py-3 text-center">ป.</th>
              <th className="px-4 py-3 text-center">น.</th>
              <th className="px-4 py-3 text-center">ชม./สัปดาห์</th>
              <th className="px-4 py-3">ห้องที่เหมาะ</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono font-medium">{s.code}</td>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3 text-center">{s.theory}</td>
                <td className="px-4 py-3 text-center">{s.practice}</td>
                <td className="px-4 py-3 text-center">{s.credit}</td>
                <td className="px-4 py-3 text-center font-semibold text-blue-700">{s.hours}</td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {ROOM_TYPE_LABELS[s.preferredRoomType]}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(s)} className="p-1.5 text-slate-500 hover:text-blue-600">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`ต้องการลบวิชา ${s.code} ${s.name} หรือไม่?`)) {
                        setState((prev) => ({
                          ...prev,
                          subjects: prev.subjects.filter((x) => x.id !== s.id),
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
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editing ? 'แก้ไขรายวิชา' : 'เพิ่มรายวิชา'}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">รหัสวิชา *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">ประเภทวิชา</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as SubjectCategory })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="normal">วิชาปกติ</option>
                  <option value="project">โครงงาน</option>
                  <option value="activity">กิจกรรม</option>
                  <option value="plc">PLC</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อรายวิชา *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="col-span-2 grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ท.</label>
                  <input
                    type="number"
                    min={0}
                    value={form.theory}
                    onChange={(e) => {
                      const t = Number(e.target.value);
                      setForm({ ...form, theory: t, hours: t + form.practice });
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ป.</label>
                  <input
                    type="number"
                    min={0}
                    value={form.practice}
                    onChange={(e) => {
                      const p = Number(e.target.value);
                      setForm({ ...form, practice: p, hours: form.theory + p });
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">น.</label>
                  <input
                    type="number"
                    min={0}
                    value={form.credit}
                    onChange={(e) => setForm({ ...form, credit: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ชม./สัปดาห์</label>
                  <input
                    type="number"
                    min={1}
                    value={form.hours}
                    onChange={(e) => setForm({ ...form, hours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">ห้องเรียนที่เหมาะสม</label>
                <select
                  value={form.preferredRoomType}
                  onChange={(e) =>
                    setForm({ ...form, preferredRoomType: e.target.value as RoomType })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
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
