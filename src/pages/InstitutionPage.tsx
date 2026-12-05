import React, { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useAppStore } from '../store/AppContext';
import type { Institution, Signatory } from '../types';

export const InstitutionPage: React.FC = () => {
  const { state, setState } = useAppStore();
  const [selectedId, setSelectedId] = useState<string>(state.institutions[0]?.id || '');

  const current =
    state.institutions.find((i) => i.id === selectedId) || state.institutions[0];

  const [name, setName] = useState(current?.name || '');
  const [subName, setSubName] = useState(current?.subName || '');
  const [signatories, setSignatories] = useState<Signatory[]>(
    current?.signatories || [
      { role: 'หัวหน้าแผนกวิชา', name: '' },
      { role: 'หัวหน้างานพัฒนาหลักสูตรฯ', name: '' },
      { role: 'รองผู้อำนวยการฝ่ายวิชาการ', name: '' },
      { role: 'ผู้อำนวยการ', name: '' },
    ]
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const selectInstitution = (inst: Institution) => {
    setSelectedId(inst.id);
    setName(inst.name);
    setSubName(inst.subName || '');
    setSignatories(inst.signatories);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (current) {
      setState((prev) => ({
        ...prev,
        institutions: prev.institutions.map((i) =>
          i.id === current.id
            ? { ...i, name: name.trim(), subName: subName.trim(), signatories }
            : i
        ),
      }));
    } else {
      const newInst: Institution = {
        id: `inst-${Date.now()}`,
        name: name.trim(),
        subName: subName.trim(),
        signatories,
      };
      setState((prev) => ({
        ...prev,
        institutions: [...prev.institutions, newInst],
      }));
      setSelectedId(newInst.id);
    }

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddNew = () => {
    const newInst: Institution = {
      id: `inst-${Date.now()}`,
      name: 'สถานศึกษาใหม่',
      subName: '',
      signatories: [
        { role: 'หัวหน้าแผนกวิชา', name: '' },
        { role: 'หัวหน้างานพัฒนาหลักสูตรฯ', name: '' },
        { role: 'รองผู้อำนวยการฝ่ายวิชาการ', name: '' },
        { role: 'ผู้อำนวยการ', name: '' },
      ],
    };
    setState((prev) => ({
      ...prev,
      institutions: [...prev.institutions, newInst],
    }));
    selectInstitution(newInst);
  };

  const handleDelete = (id: string) => {
    if (state.institutions.length <= 1) {
      alert('ต้องมีข้อมูลสถานศึกษาอย่างน้อย 1 รายการ');
      return;
    }
    if (!window.confirm('ต้องการลบสถานศึกษานี้หรือไม่?')) return;
    const remaining = state.institutions.filter((i) => i.id !== id);
    setState((prev) => ({ ...prev, institutions: remaining }));
    if (remaining[0]) selectInstitution(remaining[0]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ข้อมูลชื่อสถานศึกษา</h1>
          <p className="text-sm text-slate-500">
            ใช้แสดงบนหัวตารางสอนและส่วนลงนามท้ายแบบฟอร์มพิมพ์
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
        >
          <Plus className="w-4 h-4" />
          เพิ่มสถานศึกษา
        </button>
      </div>

      {state.institutions.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {state.institutions.map((inst) => (
            <div
              key={inst.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm ${
                inst.id === current?.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <button onClick={() => selectInstitution(inst)}>{inst.name}</button>
              <button
                onClick={() => handleDelete(inst.id)}
                className="text-rose-500 hover:text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ชื่อสถานศึกษา *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ชื่อภาษาอังกฤษ / คำอธิบายเพิ่มเติม
            </label>
            <input
              type="text"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              ผู้ลงนามท้ายตารางสอน (ตามแบบฟอร์มวิทยาลัยฯ)
            </h2>
            <button
              type="button"
              onClick={() =>
                setSignatories([...signatories, { role: 'ตำแหน่งใหม่', name: '' }])
              }
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              + เพิ่มตำแหน่งลงนาม
            </button>
          </div>

          <div className="space-y-2">
            {signatories.map((sig, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="ตำแหน่ง"
                  value={sig.role}
                  onChange={(e) => {
                    const next = [...signatories];
                    next[idx] = { ...sig, role: e.target.value };
                    setSignatories(next);
                  }}
                  className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="ชื่อ-สกุล"
                  value={sig.name}
                  onChange={(e) => {
                    const next = [...signatories];
                    next[idx] = { ...sig, name: e.target.value };
                    setSignatories(next);
                  }}
                  className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSignatories(signatories.filter((_, i) => i !== idx))
                  }
                  className="sm:col-span-1 p-2 text-rose-500 hover:bg-rose-50 rounded-lg justify-self-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {savedNotice && (
            <span className="text-sm text-emerald-600 font-medium">
              บันทึกข้อมูลเรียบร้อยแล้ว
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <Save className="w-4 h-4" />
            บันทึกการเปลี่ยนแปลง
          </button>
        </div>
      </form>
    </div>
  );
};
