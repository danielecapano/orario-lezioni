export interface Lesson {
  id: string;
  studentName: string;
  startDate: string; // ISO String
  durationMinutes: number;
  color: string;
}

export interface Student {
  id: string;
  name: string;
  defaultColor: string;
}

export interface TimeSlot {
  hour: number;
  minute: number;
  label: string;
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sun, 1=Mon...

export const COLORS = [
  'bg-red-400',
  'bg-orange-400',
  'bg-amber-400',
  'bg-green-400',
  'bg-emerald-400',
  'bg-teal-400',
  'bg-cyan-400',
  'bg-sky-400',
  'bg-blue-400',
  // 'bg-indigo-400',
  // 'bg-violet-400',
  // 'bg-purple-400',
  // 'bg-fuchsia-400',
  // 'bg-pink-400',
  // 'bg-rose-400',
];