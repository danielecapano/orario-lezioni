import { TimeSlot } from './types';

export const START_HOUR = 15;
export const END_HOUR = 21;
export const SLOT_MINUTES = 30;

// Generate slots from 15:00 to 20:30
export const TIME_SLOTS: TimeSlot[] = [];

for (let h = START_HOUR; h < END_HOUR; h++) {
  TIME_SLOTS.push({ hour: h, minute: 0, label: `${h}:00` });
  TIME_SLOTS.push({ hour: h, minute: 30, label: `${h}:30` });
}

export const DAYS_OF_WEEK = [
  { index: 1, name: 'Lun', fullName: 'Lunedì' },
  { index: 2, name: 'Mar', fullName: 'Martedì' },
  { index: 3, name: 'Mer', fullName: 'Mercoledì' },
  { index: 4, name: 'Gio', fullName: 'Giovedì' },
  { index: 5, name: 'Ven', fullName: 'Venerdì' },
  { index: 6, name: 'Sab', fullName: 'Sabato' },
];