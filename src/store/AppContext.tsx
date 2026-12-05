import React, { createContext, useContext, useEffect, useState } from 'react';
import { createSeedState } from '../data/seedData';
import {
  checkFirebaseStatus,
  loadAllFromFirestore,
  syncAllToFirestore,
  type FirebaseStatus,
} from '../lib/firebase';
import type { AppDataState } from '../types';

const STORAGE_KEY = 'learn_table_state_v1';

interface AppContextValue {
  state: AppDataState;
  setState: React.Dispatch<React.SetStateAction<AppDataState>>;
  activeSemesterId: string;
  setActiveSemesterId: (id: string) => void;
  firebaseStatus: FirebaseStatus;
  firebaseMessage: string;
  isSyncing: boolean;
  syncToFirebase: () => Promise<void>;
  pullFromFirebase: () => Promise<void>;
  resetToSeedData: () => void;
  refreshFirebaseStatus: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppDataState>;
      const seed = createSeedState();
      return {
        institutions: parsed.institutions ?? seed.institutions,
        semesters: parsed.semesters ?? seed.semesters,
        departments: parsed.departments ?? seed.departments,
        teachers: parsed.teachers ?? seed.teachers,
        studentGroups: parsed.studentGroups ?? seed.studentGroups,
        rooms: parsed.rooms ?? seed.rooms,
        subjects: parsed.subjects ?? seed.subjects,
        offerings: parsed.offerings ?? seed.offerings,
        timetables: parsed.timetables ?? seed.timetables,
        schedulerConfig: parsed.schedulerConfig ?? seed.schedulerConfig,
      };
    }
  } catch {
    // Fallback to seed data
  }
  return createSeedState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppDataState>(loadInitialState);
  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseStatus>('offline');
  const [firebaseMessage, setFirebaseMessage] = useState('กำลังตรวจสอบการเชื่อมต่อ Firebase...');
  const [isSyncing, setIsSyncing] = useState(false);

  const activeSemester =
    state.semesters.find((s) => s.isActive) || state.semesters[0] || { id: '' };
  const [activeSemesterId, setActiveSemesterIdState] = useState<string>(activeSemester.id);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setActiveSemesterId = (id: string) => {
    setActiveSemesterIdState(id);
    setState((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) => ({ ...s, isActive: s.id === id })),
    }));
  };

  const refreshFirebaseStatus = async () => {
    const res = await checkFirebaseStatus();
    setFirebaseStatus(res.status);
    setFirebaseMessage(res.message);
  };

  useEffect(() => {
    void refreshFirebaseStatus();
  }, []);

  const syncToFirebase = async () => {
    setIsSyncing(true);
    try {
      await syncAllToFirestore(state);
      setFirebaseStatus('connected');
      setFirebaseMessage('บันทึกข้อมูลทั้งหมดขึ้น Cloud Firestore สำเร็จ');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFirebaseMessage(`ซิงค์ขึ้น Firebase ไม่สำเร็จ: ${msg}`);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  };

  const pullFromFirebase = async () => {
    setIsSyncing(true);
    try {
      const remote = await loadAllFromFirestore();
      if (remote) {
        const seed = createSeedState();
        setState((prev) => ({
          institutions: remote.institutions ?? prev.institutions ?? seed.institutions,
          semesters: remote.semesters ?? prev.semesters ?? seed.semesters,
          departments: remote.departments ?? prev.departments ?? seed.departments,
          teachers: remote.teachers ?? prev.teachers ?? seed.teachers,
          studentGroups: remote.studentGroups ?? prev.studentGroups ?? seed.studentGroups,
          rooms: remote.rooms ?? prev.rooms ?? seed.rooms,
          subjects: remote.subjects ?? prev.subjects ?? seed.subjects,
          offerings: remote.offerings ?? prev.offerings ?? seed.offerings,
          timetables: remote.timetables ?? prev.timetables ?? seed.timetables,
          schedulerConfig: remote.schedulerConfig ?? prev.schedulerConfig,
        }));
        setFirebaseStatus('connected');
        setFirebaseMessage('ดึงข้อมูลล่าสุดจาก Cloud Firestore สำเร็จ');
      } else {
        setFirebaseMessage('Firestore ยังไม่มีข้อมูล (คุณสามารถกดอัปโหลดข้อมูลตั้งต้นขึ้นไปได้เลย)');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFirebaseMessage(`ดึงข้อมูลจาก Firebase ไม่สำเร็จ: ${msg}`);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  };

  const resetToSeedData = () => {
    const seed = createSeedState();
    setState(seed);
    const active = seed.semesters.find((s) => s.isActive) || seed.semesters[0];
    if (active) setActiveSemesterIdState(active.id);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        activeSemesterId: activeSemesterId || activeSemester.id,
        setActiveSemesterId,
        firebaseStatus,
        firebaseMessage,
        isSyncing,
        syncToFirebase,
        pullFromFirebase,
        resetToSeedData,
        refreshFirebaseStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppProvider');
  }
  return ctx;
}
