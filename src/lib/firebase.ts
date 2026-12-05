import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import type { AppDataState } from '../types';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

export const app: FirebaseApp | null = isFirebaseConfigured
  ? initializeApp(firebaseConfig)
  : null;
export const db: Firestore | null = app ? getFirestore(app) : null;
export const auth: Auth | null = app ? getAuth(app) : null;

export type FirebaseStatus =
  | 'connected'
  | 'not-configured'
  | 'permission-denied'
  | 'offline';

const COLLECTIONS = [
  'institutions',
  'semesters',
  'departments',
  'teachers',
  'studentGroups',
  'rooms',
  'subjects',
  'offerings',
  'timetables',
] as const;

export async function checkFirebaseStatus(): Promise<{
  status: FirebaseStatus;
  message: string;
}> {
  if (!db) {
    return {
      status: 'not-configured',
      message: 'ยังไม่ได้ตั้งค่า Firebase ในไฟล์ .env (กำลังใช้ข้อมูลในเครื่อง)',
    };
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const snap = await getDoc(doc(db, 'settings', 'schedulerConfig'));
    clearTimeout(timer);
    void snap;
    return { status: 'connected', message: 'เชื่อมต่อ Cloud Firestore สำเร็จ' };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED')) {
      return {
        status: 'permission-denied',
        message: 'Firestore เปิดใช้งานแล้ว แต่ต้องล็อกอินหรือปรับ Security Rules',
      };
    }
    if (
      msg.includes('NOT_FOUND') ||
      msg.includes('not-found') ||
      msg.includes('does not exist')
    ) {
      return {
        status: 'not-configured',
        message: 'ยังไม่ได้สร้างฐานข้อมูล Firestore ใน Firebase Console (กำลังใช้ข้อมูลในเครื่อง)',
      };
    }
    return {
      status: 'offline',
      message: 'ไม่สามารถเชื่อมต่อ Firebase ได้ในขณะนี้ (กำลังใช้โหมดออฟไลน์/LocalStorage)',
    };
  }
}

export async function loadAllFromFirestore(): Promise<Partial<AppDataState> | null> {
  if (!db) throw new Error('ยังไม่ได้ตั้งค่า Firebase ในไฟล์ .env');
  const result: Partial<AppDataState> = {};
  let hasAny = false;

  for (const colName of COLLECTIONS) {
    const snap = await getDocs(collection(db, colName));
    if (!snap.empty) {
      hasAny = true;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (result as any)[colName] = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
  }

  const configSnap = await getDoc(doc(db, 'settings', 'schedulerConfig'));
  if (configSnap.exists()) {
    hasAny = true;
    result.schedulerConfig = configSnap.data() as AppDataState['schedulerConfig'];
  }

  return hasAny ? result : null;
}

export async function syncAllToFirestore(state: AppDataState): Promise<void> {
  if (!db) throw new Error('ยังไม่ได้ตั้งค่า Firebase ในไฟล์ .env');
  for (const colName of COLLECTIONS) {
    const existingSnap = await getDocs(collection(db, colName));
    const items = state[colName];
    const nextIds = new Set(items.map((item) => item.id));

    const batch = writeBatch(db);
    existingSnap.docs.forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });

    items.forEach((item) => {
      batch.set(doc(db, colName, item.id), item);
    });

    await batch.commit();
  }

  await setDoc(doc(db, 'settings', 'schedulerConfig'), state.schedulerConfig);
}
