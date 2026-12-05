import {
  DAYS,
  isWednesdayActivitySlot,
  toSlotKey,
  WEDNESDAY_ACTIVITY_PERIODS,
  WEDNESDAY_DAY,
} from '../constants/schedule';
import type {
  ConstraintReport,
  CourseOffering,
  DayOfWeek,
  PeriodNumber,
  Room,
  SchedulerConfig,
  StudentGroup,
  Subject,
  Teacher,
  TimetableEntry,
} from '../types';
import { validateTimetable } from './validator';

export interface SchedulerInput {
  semesterId: string;
  teachers: Teacher[];
  groups: StudentGroup[];
  rooms: Room[];
  subjects: Subject[];
  offerings: CourseOffering[];
  config: SchedulerConfig;
}

export interface PreValidationResult {
  canAttempt: boolean;
  errors: string[];
  warnings: string[];
}

export interface SchedulerResult {
  success: boolean;
  entries: TimetableEntry[];
  report: ConstraintReport;
  preValidation: PreValidationResult;
  durationMs: number;
}

interface BlockTask {
  id: string;
  offering: CourseOffering;
  subject: Subject;
  teacher: Teacher;
  blockSize: number;
  maxStudents: number;
}

interface CandidatePlacement {
  day: DayOfWeek;
  startPeriod: PeriodNumber;
  room: Room | null;
  penalty: number;
}

export function splitHoursIntoBlocks(hours: number, preferred?: number): number[] {
  if (hours <= 0) return [];
  if (preferred && preferred >= 1 && preferred <= hours) {
    const blocks: number[] = [];
    let rem = hours;
    while (rem > 0) {
      const take = Math.min(preferred, rem);
      blocks.push(take);
      rem -= take;
    }
    return blocks;
  }
  switch (hours) {
    case 1:
      return [1];
    case 2:
      return [2];
    case 3:
      return [3];
    case 4:
      return [2, 2];
    case 5:
      return [3, 2];
    default: {
      const blocks: number[] = [];
      let rem = hours;
      while (rem > 0) {
        const take = rem >= 3 ? 3 : rem;
        blocks.push(take);
        rem -= take;
      }
      return blocks;
    }
  }
}

export function preValidateScheduleInputs(input: SchedulerInput): PreValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const offerings = input.offerings.filter((o) => o.semesterId === input.semesterId);

  if (offerings.length === 0) {
    errors.push('ยังไม่มีรายการมอบหมายการสอนในภาคเรียนที่เลือก');
  }

  // Group capacity check (max 48 periods/week)
  const groupHours = new Map<string, number>();
  for (const off of offerings) {
    for (const gid of off.groupIds) {
      groupHours.set(gid, (groupHours.get(gid) || 0) + off.hoursPerWeek);
    }
  }
  for (const g of input.groups) {
    const hrs = groupHours.get(g.id) || 0;
    if (hrs > 48) {
      errors.push(
        `กลุ่ม ${g.shortName} มีคาบเรียนรวม ${hrs} คาบ/สัปดาห์ เกินขีดจำกัดสูงสุด 48 คาบ (55 คาบ - พัก 5 - กิจกรรม 2)`
      );
    }
  }

  // Teacher load check (18-50 periods/week)
  const teacherHours = new Map<string, number>();
  for (const off of offerings) {
    teacherHours.set(off.teacherId, (teacherHours.get(off.teacherId) || 0) + off.hoursPerWeek);
  }
  for (const t of input.teachers) {
    const hrBonus = t.homeRoom && input.config.countHomeroomInTeacherLoad ? 1 : 0;
    const total = (teacherHours.get(t.id) || 0) + hrBonus;
    if (total < input.config.minTeacherHours || total > input.config.maxTeacherHours) {
      const msg = `${t.name} มีคาบสอนมอบหมาย ${total} คาบ/สัปดาห์ (เกณฑ์ ${input.config.minTeacherHours}-${input.config.maxTeacherHours} คาบ)`;
      if (input.config.strictTeacherHours) {
        warnings.push(msg);
      } else {
        warnings.push(msg);
      }
    }
  }

  return {
    canAttempt: errors.length === 0,
    errors,
    warnings,
  };
}

function createMulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateTimetable(input: SchedulerInput): SchedulerResult {
  const startTime = Date.now();
  const preValidation = preValidateScheduleInputs(input);

  const semesterOfferings = input.offerings.filter(
    (o) => o.semesterId === input.semesterId
  );
  const subjectMap = new Map(input.subjects.map((s) => [s.id, s]));
  const teacherMap = new Map(input.teachers.map((t) => [t.id, t]));
  const groupMap = new Map(input.groups.map((g) => [g.id, g]));
  const roomMap = new Map(input.rooms.map((r) => [r.id, r]));

  // Build fixed Wednesday activity entries for all groups
  const baseEntries: TimetableEntry[] = [];
  for (const p of WEDNESDAY_ACTIVITY_PERIODS) {
    baseEntries.push({
      id: `act-wed-${p}`,
      day: WEDNESDAY_DAY,
      period: p,
      kind: 'activity',
      subjectCode: 'กิจกรรม',
      subjectName: 'คาบกิจกรรม (สงวนวันพุธ คาบ 8-9)',
      groupIds: input.groups.map((g) => g.id),
      label: 'กิจกรรม',
    });
  }

  // Build tasks from offerings
  const createTasks = (splitSingleIfNeeded: boolean): BlockTask[] => {
    const tasks: BlockTask[] = [];
    for (const off of semesterOfferings) {
      const subject = subjectMap.get(off.subjectId);
      const teacher = teacherMap.get(off.teacherId);
      if (!subject || !teacher) continue;

      const blocks = splitSingleIfNeeded
        ? Array(off.hoursPerWeek).fill(1)
        : splitHoursIntoBlocks(off.hoursPerWeek, off.preferredBlockSize);

      const maxStudents = off.groupIds.reduce((sum, gid) => {
        return sum + (groupMap.get(gid)?.studentCount || 25);
      }, 0);

      blocks.forEach((size, idx) => {
        tasks.push({
          id: `${off.id}-b${idx}`,
          offering: off,
          subject,
          teacher,
          blockSize: size,
          maxStudents,
        });
      });
    }

    // Sort hardest-first (MRV)
    tasks.sort((a, b) => {
      if (b.offering.groupIds.length !== a.offering.groupIds.length) {
        return b.offering.groupIds.length - a.offering.groupIds.length;
      }
      const aFixedRoom = a.offering.roomId ? 1 : 0;
      const bFixedRoom = b.offering.roomId ? 1 : 0;
      if (bFixedRoom !== aFixedRoom) return bFixedRoom - aFixedRoom;
      if (b.blockSize !== a.blockSize) return b.blockSize - a.blockSize;
      return b.teacher.unavailableSlots.length - a.teacher.unavailableSlots.length;
    });

    return tasks;
  };

  const runAttempt = (
    tasks: BlockTask[],
    seed: number
  ): {
    placedAll: boolean;
    entries: TimetableEntry[];
    report: ConstraintReport;
    softPenalty: number;
  } => {
    const rng = createMulberry32(seed);
    const teacherBusy = new Set<string>();
    const groupBusy = new Set<string>();
    const roomBusy = new Set<string>();
    const groupDaySubjects = new Map<string, number>();

    const entries: TimetableEntry[] = [...baseEntries];
    for (const e of baseEntries) {
      for (const gid of e.groupIds) {
        groupBusy.add(`${gid}|${e.day}|${e.period}`);
      }
    }

    const canPlaceBlock = (
      task: BlockTask,
      day: DayOfWeek,
      startPeriod: PeriodNumber,
      room: Room | null
    ): boolean => {
      if (startPeriod + task.blockSize - 1 > 11) return false;

      // Check periods in block
      for (let offset = 0; offset < task.blockSize; offset++) {
        const p = (startPeriod + offset) as PeriodNumber;
        if (isWednesdayActivitySlot(day, p)) return false;
        if (teacherBusy.has(`${task.teacher.id}|${day}|${p}`)) return false;
        for (const gid of task.offering.groupIds) {
          if (groupBusy.has(`${gid}|${day}|${p}`)) return false;
        }
        if (room && room.type !== 'workplace') {
          if (roomBusy.has(`${room.id}|${day}|${p}`)) return false;
        }
      }

      // Check Lunch Hard Constraint (p4 OR p5 must remain free for every group on `day`)
      const coversP4 = startPeriod <= 4 && startPeriod + task.blockSize - 1 >= 4;
      const coversP5 = startPeriod <= 5 && startPeriod + task.blockSize - 1 >= 5;
      if (coversP4 || coversP5) {
        for (const gid of task.offering.groupIds) {
          const p4After = coversP4 || groupBusy.has(`${gid}|${day}|4`);
          const p5After = coversP5 || groupBusy.has(`${gid}|${day}|5`);
          if (p4After && p5After) return false;
        }
      }

      return true;
    };

    const getAvailableRoomsForBlock = (
      task: BlockTask,
      day: DayOfWeek,
      startPeriod: PeriodNumber
    ): (Room | null)[] => {
      if (task.offering.roomId) {
        const r = roomMap.get(task.offering.roomId) || null;
        return r ? [r] : [null];
      }
      if (input.rooms.length === 0) return [null];

      const preferred = input.rooms.filter(
        (r) => r.type === task.subject.preferredRoomType && r.capacity >= task.maxStudents
      );
      const fallbackCap = input.rooms.filter(
        (r) => r.type !== task.subject.preferredRoomType && r.type !== 'workplace' && r.capacity >= task.maxStudents
      );
      const fallbackAny = input.rooms.filter((r) => r.type !== 'workplace');
      const ordered = [...new Set([...preferred, ...fallbackCap, ...fallbackAny])];

      return ordered.filter((room) => {
        if (room.type === 'workplace') return true;
        for (let offset = 0; offset < task.blockSize; offset++) {
          const p = (startPeriod + offset) as PeriodNumber;
          if (roomBusy.has(`${room.id}|${day}|${p}`)) return false;
        }
        return true;
      });
    };

    const getCandidates = (task: BlockTask): CandidatePlacement[] => {
      const unavailableSet = new Set(task.teacher.unavailableSlots);
      const candidates: CandidatePlacement[] = [];

      for (const d of DAYS) {
        for (let pNum = 1; pNum <= 11 - task.blockSize + 1; pNum++) {
          const startP = pNum as PeriodNumber;
          const availRooms = getAvailableRoomsForBlock(task, d.day, startP);
          if (availRooms.length === 0) continue;

          // Pick best room for this slot
          const chosenRoom = availRooms[0];
          if (!canPlaceBlock(task, d.day, startP, chosenRoom)) continue;

          let penalty = 0;
          for (let offset = 0; offset < task.blockSize; offset++) {
            const p = (startP + offset) as PeriodNumber;
            if (unavailableSet.has(toSlotKey(d.day, p))) {
              penalty += 100;
            }
            if (p >= 10) penalty += 2;
          }

          // Spread same subject across different days when possible
          for (const gid of task.offering.groupIds) {
            const countSameDay =
              groupDaySubjects.get(`${gid}|${d.day}|${task.subject.id}`) || 0;
            penalty += countSameDay * 15;
          }

          if (chosenRoom && chosenRoom.type !== task.subject.preferredRoomType) {
            penalty += 5;
          }

          penalty += rng() * 0.5;
          candidates.push({ day: d.day, startPeriod: startP, room: chosenRoom, penalty });
        }
      }

      candidates.sort((a, b) => a.penalty - b.penalty);
      return candidates;
    };

    const placeBlock = (task: BlockTask, cand: CandidatePlacement): TimetableEntry[] => {
      const added: TimetableEntry[] = [];
      for (let offset = 0; offset < task.blockSize; offset++) {
        const p = (cand.startPeriod + offset) as PeriodNumber;
        teacherBusy.add(`${task.teacher.id}|${cand.day}|${p}`);
        for (const gid of task.offering.groupIds) {
          groupBusy.add(`${gid}|${cand.day}|${p}`);
          const gsKey = `${gid}|${cand.day}|${task.subject.id}`;
          groupDaySubjects.set(gsKey, (groupDaySubjects.get(gsKey) || 0) + 1);
        }
        if (cand.room && cand.room.type !== 'workplace') {
          roomBusy.add(`${cand.room.id}|${cand.day}|${p}`);
        }
        const entry: TimetableEntry = {
          id: `${task.id}-${offset}`,
          day: cand.day,
          period: p,
          kind: 'class',
          offeringId: task.offering.id,
          subjectId: task.subject.id,
          subjectCode: task.subject.code,
          subjectName: task.subject.name,
          teacherId: task.teacher.id,
          groupIds: [...task.offering.groupIds],
          roomId: cand.room?.id,
          roomCode: cand.room?.code,
        };
        entries.push(entry);
        added.push(entry);
      }
      return added;
    };

    const unplaceBlock = (task: BlockTask, added: TimetableEntry[]) => {
      for (const entry of added) {
        entries.pop();
        teacherBusy.delete(`${task.teacher.id}|${entry.day}|${entry.period}`);
        for (const gid of task.offering.groupIds) {
          groupBusy.delete(`${gid}|${entry.day}|${entry.period}`);
          const gsKey = `${gid}|${entry.day}|${task.subject.id}`;
          groupDaySubjects.set(gsKey, Math.max(0, (groupDaySubjects.get(gsKey) || 1) - 1));
        }
        if (entry.roomId) {
          const r = roomMap.get(entry.roomId);
          if (!r || r.type !== 'workplace') {
            roomBusy.delete(`${entry.roomId}|${entry.day}|${entry.period}`);
          }
        }
      }
    };

    let steps = 0;
    const MAX_STEPS = 8000;

    const backtrack = (idx: number): boolean => {
      if (idx === tasks.length) return true;
      steps += 1;
      if (steps > MAX_STEPS) return false;

      const task = tasks[idx];
      const candidates = getCandidates(task);
      const limit = Math.min(candidates.length, 16);

      for (let i = 0; i < limit; i++) {
        const cand = candidates[i];
        const added = placeBlock(task, cand);
        if (backtrack(idx + 1)) return true;
        unplaceBlock(task, added);
        if (steps > MAX_STEPS) return false;
      }
      return false;
    };

    let placedAll = backtrack(0);

    // Greedy fallback if backtracking hit step cap: place whatever fits so user sees partial result
    if (!placedAll) {
      for (const task of tasks) {
        const alreadyPlaced = entries.filter(
          (e) => e.id.startsWith(`${task.id}-`)
        ).length;
        if (alreadyPlaced === task.blockSize) continue;
        const cands = getCandidates(task);
        if (cands.length > 0) {
          placeBlock(task, cands[0]);
        }
      }
    }

    // Place Soft Constraint: Home Room (1 period)
    for (const teacher of input.teachers) {
      if (!teacher.homeRoom) continue;
      const { groupId, day, period } = teacher.homeRoom;
      const unavailableSet = new Set(teacher.unavailableSlots);

      const canPlaceHR = (d: DayOfWeek, p: PeriodNumber): boolean => {
        if (isWednesdayActivitySlot(d, p)) return false;
        if (teacherBusy.has(`${teacher.id}|${d}|${p}`)) return false;
        if (groupBusy.has(`${groupId}|${d}|${p}`)) return false;
        if (p === 4 && groupBusy.has(`${groupId}|${d}|5`)) return false;
        if (p === 5 && groupBusy.has(`${groupId}|${d}|4`)) return false;
        return true;
      };

      let chosenHR: { day: DayOfWeek; period: PeriodNumber } | null = null;
      if (canPlaceHR(day, period)) {
        chosenHR = { day, period };
      } else {
        // Search best alternative slot
        let bestPen = Infinity;
        for (const d of DAYS) {
          for (let pNum = 1; pNum <= 11; pNum++) {
            const p = pNum as PeriodNumber;
            if (!canPlaceHR(d.day, p)) continue;
            const pen = (unavailableSet.has(toSlotKey(d.day, p)) ? 100 : 0) + (p >= 10 ? 2 : 0);
            if (pen < bestPen) {
              bestPen = pen;
              chosenHR = { day: d.day, period: p };
            }
          }
        }
      }

      if (chosenHR) {
        teacherBusy.add(`${teacher.id}|${chosenHR.day}|${chosenHR.period}`);
        groupBusy.add(`${groupId}|${chosenHR.day}|${chosenHR.period}`);
        entries.push({
          id: `hr-${teacher.id}`,
          day: chosenHR.day,
          period: chosenHR.period,
          kind: 'homeroom',
          subjectCode: 'Home Room',
          subjectName: 'กิจกรรมโฮมรูม (Home Room)',
          teacherId: teacher.id,
          groupIds: [groupId],
          label: 'Home Room',
        });
      }
    }

    const report = validateTimetable({
      entries,
      offerings: semesterOfferings,
      teachers: input.teachers,
      groups: input.groups,
      rooms: input.rooms,
      config: input.config,
    });

    const softPenalty = 100 - report.softScore + (placedAll ? 0 : 10000);
    return { placedAll, entries, report, softPenalty };
  };

  // Try natural academic blocks across multiple random seeds, then single-period blocks if needed
  let best = runAttempt(createTasks(false), 101);
  const seeds = [202, 303, 404, 505];
  for (const s of seeds) {
    if (best.placedAll && best.report.softScore === 100) break;
    const cand = runAttempt(createTasks(false), s);
    if (cand.softPenalty < best.softPenalty) {
      best = cand;
    }
  }

  if (!best.placedAll) {
    const singleCand = runAttempt(createTasks(true), 777);
    if (singleCand.softPenalty < best.softPenalty) {
      best = singleCand;
    }
  }

  return {
    success: best.report.hardPassed,
    entries: best.entries,
    report: best.report,
    preValidation,
    durationMs: Date.now() - startTime,
  };
}
