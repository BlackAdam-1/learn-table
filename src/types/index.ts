export type DayOfWeek = 0 | 1 | 2 | 3 | 4; // 0=จันทร์ .. 4=ศุกร์
export type PeriodNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type SlotKey = `${DayOfWeek}-${PeriodNumber}`;

export interface Signatory {
  role: string;
  name: string;
}

export interface Institution {
  id: string;
  name: string;
  subName?: string;
  signatories: Signatory[];
}

export interface Semester {
  id: string;
  term: string;
  year: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  code: string;
  name: string;
}

export interface TeacherHomeRoom {
  groupId: string;
  day: DayOfWeek;
  period: PeriodNumber;
}

export interface Teacher {
  id: string;
  code: string;
  shortNumber?: number;
  name: string;
  degree: string;
  position: string;
  departmentId: string;
  unavailableSlots: SlotKey[];
  homeRoom: TeacherHomeRoom | null;
}

export interface StudentGroup {
  id: string;
  code: string;
  name: string;
  shortName: string;
  level: 'ปวช.' | 'ปวส.';
  yearLevel: number;
  studentCount: number;
  departmentId: string;
}

export type RoomType = 'theory' | 'lab' | 'activity' | 'workplace';

export interface Room {
  id: string;
  code: string;
  name: string;
  type: RoomType;
  capacity: number;
  departmentId: string;
}

export type SubjectCategory = 'normal' | 'activity' | 'project' | 'plc';

export interface Subject {
  id: string;
  code: string;
  name: string;
  theory: number;
  practice: number;
  credit: number;
  hours: number;
  category: SubjectCategory;
  preferredRoomType: RoomType;
  departmentId: string;
}

export interface CourseOffering {
  id: string;
  semesterId: string;
  subjectId: string;
  teacherId: string;
  groupIds: string[];
  roomId: string; // '' = auto-assign suitable available room
  hoursPerWeek: number;
  preferredBlockSize?: number;
}

export type EntryKind = 'class' | 'activity' | 'homeroom';

export interface TimetableEntry {
  id: string;
  day: DayOfWeek;
  period: PeriodNumber;
  kind: EntryKind;
  offeringId?: string;
  subjectId?: string;
  subjectCode?: string;
  subjectName?: string;
  teacherId?: string;
  groupIds: string[];
  roomId?: string;
  roomCode?: string;
  label?: string;
}

export interface TeacherLoadItem {
  teacherId: string;
  teacherName: string;
  teachingHours: number;
  homeroomHours: number;
  totalHours: number;
  inRange: boolean;
}

export interface GroupLunchItem {
  groupId: string;
  groupName: string;
  missingLunchDays: DayOfWeek[];
}

export interface ConstraintReport {
  hardPassed: boolean;
  hardViolations: string[];
  softScore: number; // 0 - 100
  softSatisfied: number;
  softTotal: number;
  softMissed: string[];
  teacherLoadSummary: TeacherLoadItem[];
  groupLunchSummary: GroupLunchItem[];
}

export interface Timetable {
  id: string;
  name: string;
  semesterId: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  entries: TimetableEntry[];
  report: ConstraintReport;
}

export interface SchedulerConfig {
  minTeacherHours: number;
  maxTeacherHours: number;
  countHomeroomInTeacherLoad: boolean;
  strictTeacherHours: boolean; // Hard constraint: 18-50 periods/week
}

export interface AppDataState {
  institutions: Institution[];
  semesters: Semester[];
  departments: Department[];
  teachers: Teacher[];
  studentGroups: StudentGroup[];
  rooms: Room[];
  subjects: Subject[];
  offerings: CourseOffering[];
  timetables: Timetable[];
  schedulerConfig: SchedulerConfig;
}
