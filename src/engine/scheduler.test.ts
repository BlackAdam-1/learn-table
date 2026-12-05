import { describe, expect, it } from 'vitest';
import { DEFAULT_SCHEDULER_CONFIG, WEDNESDAY_ACTIVITY_PERIODS, WEDNESDAY_DAY } from '../constants/schedule';
import type { CourseOffering, Room, StudentGroup, Subject, Teacher } from '../types';
import { generateTimetable } from './scheduler';

const sampleRooms: Room[] = [
  { id: 'r1', code: 'IT1', name: 'Lab 1', type: 'lab', capacity: 50, departmentId: 'd1' },
  { id: 'r2', code: 'IT2', name: 'Lab 2', type: 'lab', capacity: 50, departmentId: 'd1' },
  { id: 'r3', code: 'LEC1', name: 'Theory 1', type: 'theory', capacity: 60, departmentId: 'd1' },
];

const sampleSubjects: Subject[] = [
  { id: 's1', code: '21901-01', name: 'Programming', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'd1' },
  { id: 's2', code: '21901-02', name: 'Database', theory: 1, practice: 3, credit: 2, hours: 4, category: 'normal', preferredRoomType: 'lab', departmentId: 'd1' },
  { id: 's3', code: '20001-01', name: 'Law', theory: 3, practice: 0, credit: 3, hours: 3, category: 'normal', preferredRoomType: 'theory', departmentId: 'd1' },
];

describe('Scheduler Engine', () => {
  it('enforces all hard constraints (Mon-Fri, 11 periods, lunch 4/5, Wed 8-9 activity, 18-50 teacher hours)', () => {
    const teachers: Teacher[] = [
      {
        id: 't1',
        code: '901001',
        name: 'Teacher One',
        degree: 'B.Sc.',
        position: '',
        departmentId: 'd1',
        unavailableSlots: ['0-1', '0-2'], // Soft: prefer not teaching Mon p1-2
        homeRoom: { groupId: 'g1', day: 4, period: 1 }, // Soft: Fri p1
      },
      {
        id: 't2',
        code: '901002',
        name: 'Teacher Two',
        degree: 'M.Sc.',
        position: '',
        departmentId: 'd1',
        unavailableSlots: [],
        homeRoom: null,
      },
    ];

    const groups: StudentGroup[] = [
      { id: 'g1', code: '69101', name: 'IT 1/1', shortName: 'IT.1/1', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'd1' },
      { id: 'g2', code: '69102', name: 'IT 1/2', shortName: 'IT.1/2', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'd1' },
    ];

    // t1: 5 + 5 + 4 + 4 + 1(HR) = 19 hours (within 18-50)
    // t2: 5 + 5 + 4 + 4 = 18 hours (within 18-50)
    const offerings: CourseOffering[] = [
      { id: 'o1', semesterId: 'sem1', subjectId: 's1', teacherId: 't1', groupIds: ['g1'], roomId: '', hoursPerWeek: 5 },
      { id: 'o2', semesterId: 'sem1', subjectId: 's1', teacherId: 't1', groupIds: ['g2'], roomId: '', hoursPerWeek: 5 },
      { id: 'o3', semesterId: 'sem1', subjectId: 's2', teacherId: 't1', groupIds: ['g1'], roomId: '', hoursPerWeek: 4 },
      { id: 'o4', semesterId: 'sem1', subjectId: 's2', teacherId: 't1', groupIds: ['g2'], roomId: '', hoursPerWeek: 4 },
      { id: 'o5', semesterId: 'sem1', subjectId: 's1', teacherId: 't2', groupIds: ['g1'], roomId: '', hoursPerWeek: 5 },
      { id: 'o6', semesterId: 'sem1', subjectId: 's1', teacherId: 't2', groupIds: ['g2'], roomId: '', hoursPerWeek: 5 },
      { id: 'o7', semesterId: 'sem1', subjectId: 's2', teacherId: 't2', groupIds: ['g1'], roomId: '', hoursPerWeek: 4 },
      { id: 'o8', semesterId: 'sem1', subjectId: 's2', teacherId: 't2', groupIds: ['g2'], roomId: '', hoursPerWeek: 4 },
    ];

    const result = generateTimetable({
      semesterId: 'sem1',
      teachers,
      groups,
      rooms: sampleRooms,
      subjects: sampleSubjects,
      offerings,
      config: DEFAULT_SCHEDULER_CONFIG,
    });

    expect(result.success).toBe(true);
    expect(result.report.hardPassed).toBe(true);
    expect(result.report.hardViolations).toEqual([]);

    // Wednesday periods 8-9 must be activity only
    const wedActEntries = result.entries.filter(
      (e) => e.day === WEDNESDAY_DAY && WEDNESDAY_ACTIVITY_PERIODS.includes(e.period)
    );
    expect(wedActEntries.every((e) => e.kind === 'activity')).toBe(true);
    expect(wedActEntries.length).toBe(2);

    // Every group has a free lunch period (4 or 5) on every day
    for (const lunch of result.report.groupLunchSummary) {
      expect(lunch.missingLunchDays).toEqual([]);
    }

    // Both teachers are within 18-50 hours
    for (const load of result.report.teacherLoadSummary) {
      expect(load.inRange).toBe(true);
    }

    // Soft constraints should succeed with plenty of slots available
    expect(result.report.softScore).toBe(100);
  });

  it('supports combined-group classes without false teacher clash and flags under-18 teacher load', () => {
    const teachers: Teacher[] = [
      {
        id: 't1',
        code: '901001',
        name: 'Teacher Underload',
        degree: 'B.Sc.',
        position: '',
        departmentId: 'd1',
        unavailableSlots: [],
        homeRoom: null,
      },
    ];
    const groups: StudentGroup[] = [
      { id: 'g1', code: '69101', name: 'IT 1/1', shortName: 'IT.1/1', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'd1' },
      { id: 'g2', code: '69102', name: 'IT 1/2', shortName: 'IT.1/2', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'd1' },
    ];
    const offerings: CourseOffering[] = [
      // Combined 3-hour subject for g1 + g2
      { id: 'o1', semesterId: 'sem1', subjectId: 's3', teacherId: 't1', groupIds: ['g1', 'g2'], roomId: 'r3', hoursPerWeek: 3 },
    ];

    const result = generateTimetable({
      semesterId: 'sem1',
      teachers,
      groups,
      rooms: sampleRooms,
      subjects: sampleSubjects,
      offerings,
      config: DEFAULT_SCHEDULER_CONFIG,
    });

    // Placed all 3 class periods cleanly for both groups
    const classEntries = result.entries.filter((e) => e.kind === 'class');
    expect(classEntries.length).toBe(3);
    expect(classEntries.every((e) => e.groupIds.length === 2)).toBe(true);

    // Strict 18-50 teacher load rule flags t1 having only 3 hours
    expect(result.report.hardPassed).toBe(false);
    expect(result.report.hardViolations.some((v) => v.includes('Teacher Underload'))).toBe(true);
  });

  it('relaxes soft constraints gracefully when forced by hard constraints', () => {
    // Fill almost all non-unavailable slots so teacher MUST use an unavailable slot for a class
    const allSlots: Teacher['unavailableSlots'] = [];
    for (let d = 0; d < 5; d++) {
      for (let p = 1; p <= 11; p++) {
        allSlots.push(`${d}-${p}` as `${0 | 1 | 2 | 3 | 4}-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11}`);
      }
    }

    const teachers: Teacher[] = [
      {
        id: 't1',
        code: '901001',
        name: 'Busy Teacher',
        degree: 'B.Sc.',
        position: '',
        departmentId: 'd1',
        unavailableSlots: allSlots,
        homeRoom: { groupId: 'g1', day: 2, period: 8 }, // Requested during Wed activity (impossible!)
      },
    ];
    const groups: StudentGroup[] = [
      { id: 'g1', code: '69101', name: 'IT 1/1', shortName: 'IT.1/1', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'd1' },
    ];
    const offerings: CourseOffering[] = [
      { id: 'o1', semesterId: 'sem1', subjectId: 's1', teacherId: 't1', groupIds: ['g1'], roomId: 'r1', hoursPerWeek: 18 },
    ];

    const result = generateTimetable({
      semesterId: 'sem1',
      teachers,
      groups,
      rooms: sampleRooms,
      subjects: sampleSubjects,
      offerings,
      config: DEFAULT_SCHEDULER_CONFIG,
    });

    // Hard constraints still pass!
    expect(result.report.hardPassed).toBe(true);
    // Home Room was moved out of Wed p8-9 to another valid slot
    const hr = result.entries.find((e) => e.kind === 'homeroom');
    expect(hr).toBeDefined();
    expect(hr!.day === 2 && (hr!.period === 8 || hr!.period === 9)).toBe(false);
    // Soft score reflects the missed soft preferences
    expect(result.report.softScore).toBeLessThan(100);
  });
});
