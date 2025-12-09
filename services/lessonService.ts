import { Lesson, Student } from '../types';
import { addWeeks, formatISO } from 'date-fns';
import parseISO from 'date-fns/parseISO';

const LESSONS_KEY = 'tutor_time_lessons_v1';
const STUDENTS_KEY = 'tutor_time_students_v1';

// --- Lessons ---

export const loadLessons = (): Lesson[] => {
  try {
    const stored = localStorage.getItem(LESSONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load lessons", error);
    return [];
  }
};

export const saveLessons = (lessons: Lesson[]) => {
  try {
    localStorage.setItem(LESSONS_KEY, JSON.stringify(lessons));
  } catch (error) {
    console.error("Failed to save lessons", error);
  }
};

// --- Students ---

export const loadStudents = (): Student[] => {
  try {
    const stored = localStorage.getItem(STUDENTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load students", error);
    return [];
  }
};

export const saveStudents = (students: Student[]) => {
  try {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  } catch (error) {
    console.error("Failed to save students", error);
  }
};

export const copyWeekLessons = (currentLessons: Lesson[], currentWeekStart: Date): Lesson[] => {
  // Logic handled in App component for state management simplicity
  return [];
};