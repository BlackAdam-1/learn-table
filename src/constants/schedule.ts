import type { DayOfWeek, PeriodNumber, SchedulerConfig, SlotKey } from '../types';

export const DAYS: { day: DayOfWeek; label: string; short: string }[] = [
  { day: 0, label: 'วันจันทร์', short: 'จ.' },
  { day: 1, label: 'วันอังคาร', short: 'อ.' },
  { day: 2, label: 'วันพุธ', short: 'พ.' },
  { day: 3, label: 'วันพฤหัสบดี', short: 'พฤ.' },
  { day: 4, label: 'วันศุกร์', short: 'ศ.' },
];

export const PERIODS: { period: PeriodNumber; time: string; isLunchOption?: boolean }[] = [
  { period: 1, time: '08:30-09:30' },
  { period: 2, time: '09:30-10:30' },
  { period: 3, time: '10:30-11:30' },
  { period: 4, time: '11:30-12:30', isLunchOption: true },
  { period: 5, time: '12:30-13:30', isLunchOption: true },
  { period: 6, time: '13:30-14:30' },
  { period: 7, time: '14:30-15:30' },
  { period: 8, time: '15:30-16:30' },
  { period: 9, time: '16:30-17:30' },
  { period: 10, time: '17:30-18:30' },
  { period: 11, time: '18:30-19:30' },
];

export const WEDNESDAY_DAY: DayOfWeek = 2;
export const WEDNESDAY_ACTIVITY_PERIODS: PeriodNumber[] = [8, 9];
export const LUNCH_PERIODS: PeriodNumber[] = [4, 5];

export const DEFAULT_SCHEDULER_CONFIG: SchedulerConfig = {
  minTeacherHours: 18,
  maxTeacherHours: 50,
  countHomeroomInTeacherLoad: true,
  strictTeacherHours: true,
};

export function toSlotKey(day: DayOfWeek, period: PeriodNumber): SlotKey {
  return `${day}-${period}`;
}

export function isWednesdayActivitySlot(day: DayOfWeek, period: PeriodNumber): boolean {
  return day === WEDNESDAY_DAY && WEDNESDAY_ACTIVITY_PERIODS.includes(period);
}

export function isLunchOptionPeriod(period: PeriodNumber): boolean {
  return period === 4 || period === 5;
}
