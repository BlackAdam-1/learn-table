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
  GroupLunchItem,
  Room,
  SchedulerConfig,
  StudentGroup,
  Teacher,
  TeacherLoadItem,
  TimetableEntry,
} from '../types';

export interface ValidateInput {
  entries: TimetableEntry[];
  offerings: CourseOffering[];
  teachers: Teacher[];
  groups: StudentGroup[];
  rooms: Room[];
  config: SchedulerConfig;
}

export function validateTimetable({
  entries,
  offerings,
  teachers,
  groups,
  rooms,
  config,
}: ValidateInput): ConstraintReport {
  const hardViolations: string[] = [];
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const teacherMap = new Map(teachers.map((t) => [t.id, t]));
  const groupMap = new Map(groups.map((g) => [g.id, g]));

  // 1. Time bounds & Wednesday activity slot protection
  const teacherSlotMap = new Map<string, TimetableEntry>();
  const groupSlotMap = new Map<string, TimetableEntry>();
  const roomSlotMap = new Map<string, TimetableEntry>();

  for (const entry of entries) {
    if (entry.day < 0 || entry.day > 4 || entry.period < 1 || entry.period > 11) {
      hardViolations.push(`คาบอยู่นอกกรอบ จ.-ศ. คาบ 1-11 (วัน ${entry.day}, คาบ ${entry.period})`);
    }

    if (isWednesdayActivitySlot(entry.day, entry.period) && entry.kind !== 'activity') {
      hardViolations.push(
        `วันพุธ คาบ ${entry.period} ถูกสงวนไว้สำหรับกิจกรรม แต่มีการจัด ${entry.subjectCode || entry.kind}`
      );
    }

    // Teacher clash
    if (entry.teacherId) {
      const tKey = `${entry.teacherId}|${entry.day}|${entry.period}`;
      if (teacherSlotMap.has(tKey)) {
        const tName = teacherMap.get(entry.teacherId)?.name || entry.teacherId;
        hardViolations.push(
          `ครูสอนชนกัน: ${tName} (${DAYS[entry.day]?.label} คาบ ${entry.period})`
        );
      } else {
        teacherSlotMap.set(tKey, entry);
      }
    }

    // Group clash
    for (const gid of entry.groupIds) {
      const gKey = `${gid}|${entry.day}|${entry.period}`;
      if (groupSlotMap.has(gKey)) {
        const gName = groupMap.get(gid)?.shortName || gid;
        hardViolations.push(
          `กลุ่มเรียนชนกัน: ${gName} (${DAYS[entry.day]?.label} คาบ ${entry.period})`
        );
      } else {
        groupSlotMap.set(gKey, entry);
      }
    }

    // Room clash (physical rooms only; workplace rooms allow concurrent off-campus sessions)
    if (entry.roomId) {
      const room = roomMap.get(entry.roomId);
      if (!room || room.type !== 'workplace') {
        const rKey = `${entry.roomId}|${entry.day}|${entry.period}`;
        if (roomSlotMap.has(rKey)) {
          const rCode = room?.code || entry.roomCode || entry.roomId;
          hardViolations.push(
            `ห้องเรียนชนกัน: ${rCode} (${DAYS[entry.day]?.label} คาบ ${entry.period})`
          );
        } else {
          roomSlotMap.set(rKey, entry);
        }
      }
    }
  }

  // 2. Wednesday periods 8-9 activity presence for active groups
  const activeGroupIds = new Set<string>();
  offerings.forEach((o) => o.groupIds.forEach((gid) => activeGroupIds.add(gid)));
  groups.forEach((g) => activeGroupIds.add(g.id));

  for (const gid of activeGroupIds) {
    for (const p of WEDNESDAY_ACTIVITY_PERIODS) {
      const e = groupSlotMap.get(`${gid}|${WEDNESDAY_DAY}|${p}`);
      if (!e || e.kind !== 'activity') {
        const gName = groupMap.get(gid)?.shortName || gid;
        hardViolations.push(`กลุ่ม ${gName} ยังไม่มีคาบกิจกรรมวันพุธ คาบ ${p}`);
      }
    }
  }

  // 3. Lunch break (period 4 OR period 5 must be free every day Mon-Fri for every group)
  const groupLunchSummary: GroupLunchItem[] = [];
  for (const group of groups) {
    const missingLunchDays: DayOfWeek[] = [];
    for (const d of DAYS) {
      const p4Busy = groupSlotMap.has(`${group.id}|${d.day}|4`);
      const p5Busy = groupSlotMap.has(`${group.id}|${d.day}|5`);
      if (p4Busy && p5Busy) {
        missingLunchDays.push(d.day);
        hardViolations.push(
          `กลุ่ม ${group.shortName} ไม่มีคาบพักกลางวัน (คาบ 4 และ 5 เต็มทั้งคู่ใน${d.label})`
        );
      }
    }
    groupLunchSummary.push({
      groupId: group.id,
      groupName: group.shortName,
      missingLunchDays,
    });
  }

  // 4. Completeness of offerings
  const placedCountByOffering = new Map<string, number>();
  for (const entry of entries) {
    if (entry.kind === 'class' && entry.offeringId) {
      placedCountByOffering.set(
        entry.offeringId,
        (placedCountByOffering.get(entry.offeringId) || 0) + 1
      );
    }
  }

  for (const off of offerings) {
    const placed = placedCountByOffering.get(off.id) || 0;
    if (placed !== off.hoursPerWeek) {
      hardViolations.push(
        `มอบหมายสอนรหัส ${off.id} จัดลงตารางได้ ${placed}/${off.hoursPerWeek} คาบ`
      );
    }
  }

  // 5. Teacher load (18-50 periods/week)
  const teacherLoadSummary: TeacherLoadItem[] = [];
  for (const teacher of teachers) {
    let teachingHours = 0;
    let homeroomHours = 0;
    for (const entry of entries) {
      if (entry.teacherId !== teacher.id) continue;
      if (entry.kind === 'class') teachingHours += 1;
      else if (entry.kind === 'homeroom') homeroomHours += 1;
    }
    const totalHours =
      teachingHours + (config.countHomeroomInTeacherLoad ? homeroomHours : 0);
    const inRange =
      totalHours >= config.minTeacherHours && totalHours <= config.maxTeacherHours;

    if (config.strictTeacherHours && !inRange) {
      hardViolations.push(
        `ภาระงานครู ${teacher.name} มี ${totalHours} คาบ/สัปดาห์ (เกณฑ์ ${config.minTeacherHours}-${config.maxTeacherHours} คาบ)`
      );
    }

    teacherLoadSummary.push({
      teacherId: teacher.id,
      teacherName: teacher.name,
      teachingHours,
      homeroomHours,
      totalHours,
      inRange,
    });
  }

  // 6. Soft Constraints
  let softTotal = 0;
  let softSatisfied = 0;
  const softMissed: string[] = [];

  for (const teacher of teachers) {
    // Teacher unavailable slots
    if (teacher.unavailableSlots.length > 0) {
      const unavailableSet = new Set(teacher.unavailableSlots);
      const teacherEntries = entries.filter(
        (e) => e.teacherId === teacher.id && (e.kind === 'class' || e.kind === 'homeroom')
      );
      const violatedSlots = new Set<string>();
      for (const e of teacherEntries) {
        const key = toSlotKey(e.day, e.period);
        if (unavailableSet.has(key)) {
          violatedSlots.add(key);
        }
      }
      softTotal += 1;
      if (violatedSlots.size === 0) {
        softSatisfied += 1;
      } else {
        softMissed.push(
          `${teacher.name}: มีคาบสอนตรงช่วงไม่สะดวก (${violatedSlots.size} คาบ)`
        );
      }
    }

    // Teacher Home Room preference
    if (teacher.homeRoom) {
      softTotal += 1;
      const hrEntry = entries.find(
        (e) =>
          e.kind === 'homeroom' &&
          e.teacherId === teacher.id &&
          e.groupIds.includes(teacher.homeRoom!.groupId)
      );
      const gShort = groupMap.get(teacher.homeRoom.groupId)?.shortName || '';
      if (!hrEntry) {
        softMissed.push(`${teacher.name}: ไม่สามารถจัดคาบ Home Room (${gShort}) ได้`);
      } else if (
        hrEntry.day === teacher.homeRoom.day &&
        hrEntry.period === teacher.homeRoom.period
      ) {
        softSatisfied += 1;
      } else {
        softMissed.push(
          `${teacher.name}: Home Room (${gShort}) เลื่อนจาก ${DAYS[teacher.homeRoom.day]?.short} คาบ ${teacher.homeRoom.period} ไป ${DAYS[hrEntry.day]?.short} คาบ ${hrEntry.period}`
        );
      }
    }
  }

  const softScore =
    softTotal === 0 ? 100 : Math.round((softSatisfied / softTotal) * 100);

  return {
    hardPassed: hardViolations.length === 0,
    hardViolations,
    softScore,
    softSatisfied,
    softTotal,
    softMissed,
    teacherLoadSummary,
    groupLunchSummary,
  };
}
