import { addDays, format, isSameDay } from 'date-fns';
import startOfWeek from 'date-fns/startOfWeek';
import parseISO from 'date-fns/parseISO';
import startOfHour from 'date-fns/startOfHour';
import setMinutes from 'date-fns/setMinutes';
import setHours from 'date-fns/setHours';
import it from 'date-fns/locale/it';

// Set week to start on Monday
export const getWeekStart = (date: Date) => startOfWeek(date, { weekStartsOn: 1 });

export const formatDateTitle = (date: Date) => {
  return format(date, 'MMMM yyyy', { locale: it });
};

export const getWeekDays = (baseDate: Date) => {
  const start = getWeekStart(baseDate);
  return Array.from({ length: 6 }).map((_, i) => {
    const day = addDays(start, i);
    return {
      date: day,
      dayName: format(day, 'EEE', { locale: it }),
      dayNumber: format(day, 'd'),
      fullDate: format(day, 'yyyy-MM-dd')
    };
  });
};

export const createLessonDate = (dayDate: Date, hour: number, minute: number): Date => {
  let d = setHours(dayDate, hour);
  d = setMinutes(d, minute);
  d = new Date(d.setSeconds(0, 0)); // normalize seconds/ms
  return d;
};