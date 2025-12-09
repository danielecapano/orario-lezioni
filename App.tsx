import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Copy, Plus, Clock, Users, ArrowRightLeft } from 'lucide-react';
import { addWeeks, isSameDay, formatISO, addMinutes, format, endOfWeek, isWithinInterval } from 'date-fns';
import subWeeks from 'date-fns/subWeeks';
import parseISO from 'date-fns/parseISO';
import startOfWeek from 'date-fns/startOfWeek';
import it from 'date-fns/locale/it';
import { Lesson, Student } from './types';
import { TIME_SLOTS } from './constants';
import { getWeekStart, getWeekDays, createLessonDate } from './utils/dateUtils';
import { loadLessons, saveLessons, loadStudents, saveStudents } from './services/lessonService';
import { Button } from './components/Button';
import { LessonModal } from './components/LessonModal';
import { StudentManagerModal } from './components/StudentManagerModal';
import { ConfirmModal } from './components/ConfirmModal';

// Safe ID generator that works in all contexts
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try {
      return crypto.randomUUID();
    } catch (e) {
      // Fallback if randomUUID fails
    }
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  
  // Mobile View State: 0 = Mon-Wed, 1 = Thu-Sat
  const [mobilePage, setMobilePage] = useState(0);
  
  // Modal States
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [isStudentManagerOpen, setIsStudentManagerOpen] = useState(false);
  const [isCopyConfirmOpen, setIsCopyConfirmOpen] = useState(false);
  
  const [modalData, setModalData] = useState<{
    date: Date;
    lessonId?: string;
    studentName?: string;
    duration?: number;
    color?: string;
  } | null>(null);

  // Load initial data
  useEffect(() => {
    const loadedLessons = loadLessons();
    const loadedStudents = loadStudents();
    setLessons(loadedLessons);
    setStudents(loadedStudents);
  }, []);

  // Save on change
  useEffect(() => {
    saveLessons(lessons);
  }, [lessons]);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  const weekStart = getWeekStart(currentDate);
  const weekDays = getWeekDays(currentDate);
  const weekTitle = format(weekStart, 'MMMM yyyy', { locale: it });
  const weekRangeLabel = `${format(weekDays[0].date, 'd')} - ${format(weekDays[5].date, 'd MMM', { locale: it })}`;

  // --- Handlers ---

  const handlePrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleSlotClick = (dayDate: Date, hour: number, minute: number) => {
    const clickedDate = createLessonDate(dayDate, hour, minute);
    
    // Check if there is already a lesson here to Edit
    const existingLesson = lessons.find(l => {
      const lDate = parseISO(l.startDate);
      return isSameDay(lDate, clickedDate) && 
             lDate.getHours() === hour && 
             lDate.getMinutes() === minute;
    });

    if (existingLesson) {
      setModalData({
        date: clickedDate,
        lessonId: existingLesson.id,
        studentName: existingLesson.studentName,
        duration: existingLesson.durationMinutes,
        color: existingLesson.color
      });
    } else {
      // Create new
      setModalData({ date: clickedDate });
    }
    setIsLessonModalOpen(true);
  };

  const handleSaveLesson = (name: string, duration: number, color: string) => {
    if (!modalData) return;

    if (modalData.lessonId) {
      // Edit existing
      setLessons(prev => prev.map(l => 
        l.id === modalData.lessonId 
          ? { ...l, studentName: name, durationMinutes: duration, color } 
          : l
      ));
    } else {
      // Create new
      const newLesson: Lesson = {
        id: generateId(),
        studentName: name,
        startDate: formatISO(modalData.date),
        durationMinutes: duration,
        color
      };
      setLessons(prev => [...prev, newLesson]);
    }
  };

  const handleDeleteLesson = () => {
    if (modalData?.lessonId) {
      setLessons(prev => prev.filter(l => l.id !== modalData.lessonId));
    }
  };

  // --- Student Management Handlers ---

  const handleAddStudent = (name: string, color: string) => {
    const newStudent: Student = {
      id: generateId(),
      name,
      defaultColor: color
    };
    setStudents(prev => [...prev, newStudent]);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const handleCopyWeekClick = () => {
    // Check if there are lessons to copy first to avoid empty actions
    const startCurrent = startOfWeek(currentDate, { weekStartsOn: 1 });
    const endCurrent = endOfWeek(currentDate, { weekStartsOn: 1 });
    const hasLessons = lessons.some(l => 
      isWithinInterval(parseISO(l.startDate), { start: startCurrent, end: endCurrent })
    );

    if (!hasLessons) {
      alert("Nessuna lezione da copiare in questa settimana.");
      return;
    }

    setIsCopyConfirmOpen(true);
  };

  const executeCopyWeek = () => {
    const startCurrent = startOfWeek(currentDate, { weekStartsOn: 1 });
    const endCurrent = endOfWeek(currentDate, { weekStartsOn: 1 });

    const lessonsToCopy = lessons.filter(l => 
      isWithinInterval(parseISO(l.startDate), { start: startCurrent, end: endCurrent })
    );

    const newLessons = lessonsToCopy.map(l => ({
      ...l,
      id: generateId(),
      startDate: formatISO(addWeeks(parseISO(l.startDate), 1))
    }));

    setLessons(prev => [...prev, ...newLessons]);
    handleNextWeek();
  };

  // --- Render Helpers ---

  const getLessonAtSlot = (dayDate: Date, hour: number, minute: number) => {
    const slotTime = createLessonDate(dayDate, hour, minute).getTime();

    // Find a lesson that starts exactly here
    const startingLesson = lessons.find(l => {
      const lTime = parseISO(l.startDate).getTime();
      return lTime === slotTime;
    });

    if (startingLesson) return { type: 'start', lesson: startingLesson };

    // Find a lesson that covers this slot but started earlier
    const coveringLesson = lessons.find(l => {
      const lStart = parseISO(l.startDate);
      const lStartTime = lStart.getTime();
      const lEndTime = addMinutes(lStart, l.durationMinutes).getTime();
      return slotTime > lStartTime && slotTime < lEndTime;
    });

    if (coveringLesson) return { type: 'occupied', lesson: coveringLesson };

    return null;
  };

  // Helper to determine if a day column should be visible based on mobile page state
  const getDayVisibilityClass = (index: number) => {
    const start = mobilePage * 3;
    const end = start + 3;
    // On desktop (md) always show (block). On mobile, show only if in range.
    if (index >= start && index < end) {
      return 'block'; 
    }
    return 'hidden md:block';
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 pb-24 md:pb-0 h-[100dvh]">
      
      {/* --- Header --- */}
      <header className="flex-shrink-0 sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-4">
          <div className="flex flex-col gap-3">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-brand-100 p-2 rounded-xl text-brand-600 shadow-sm">
                  <CalendarIcon size={24} />
                </div>
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-gray-900 capitalize leading-none tracking-tight">{weekTitle}</h1>
                  <p className="text-xs md:text-sm text-gray-500 font-medium">{weekRangeLabel}</p>
                </div>
              </div>

              {/* Desktop Actions */}
              <div className="hidden md:flex items-center gap-2">
                <Button variant="secondary" onClick={() => setIsStudentManagerOpen(true)} className="text-sm">
                  <Users size={16} className="mr-2" /> Studenti
                </Button>
                <Button variant="ghost" onClick={handleCopyWeekClick} className="text-sm">
                  <Copy size={16} className="mr-2" /> Copia Settimana
                </Button>
              </div>

               {/* Mobile Week Nav Arrows */}
               <div className="flex md:hidden items-center gap-1 bg-gray-100 p-1 rounded-lg">
                <button onClick={handlePrevWeek} className="p-1.5 hover:bg-white rounded-md text-gray-600 shadow-sm">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={handleNextWeek} className="p-1.5 hover:bg-white rounded-md text-gray-600 shadow-sm">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Desktop Center Week Nav */}
            <div className="hidden md:flex items-center justify-center gap-2 -mt-10 pointer-events-none">
                <div className="pointer-events-auto bg-gray-100 p-1 rounded-xl flex items-center shadow-sm border border-gray-200">
                  <button onClick={handlePrevWeek} className="p-2 hover:bg-white rounded-lg transition-all text-gray-600 hover:text-brand-600 hover:shadow-sm">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={handleToday} className="px-4 py-1.5 text-sm font-semibold text-gray-600 hover:text-brand-600">
                    Oggi
                  </button>
                  <button onClick={handleNextWeek} className="p-2 hover:bg-white rounded-lg transition-all text-gray-600 hover:text-brand-600 hover:shadow-sm">
                    <ChevronRight size={20} />
                  </button>
                </div>
            </div>

            {/* Mobile Day Toggle (Lun-Mer / Gio-Sab) */}
            <div className="flex md:hidden bg-gray-100 p-1 rounded-lg w-full">
              <button 
                onClick={() => setMobilePage(0)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${mobilePage === 0 ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500'}`}
              >
                Lun - Mer
              </button>
              <button 
                onClick={() => setMobilePage(1)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${mobilePage === 1 ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500'}`}
              >
                Gio - Sab
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* --- Main Grid View (Unified Mobile/Desktop) --- */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="min-w-full pb-20 md:pb-6 md:p-6">
            <div className="bg-white md:rounded-3xl shadow-xl border border-gray-100 overflow-hidden min-h-full">
              
              {/* Grid Header */}
              <div className="grid grid-cols-[50px_repeat(3,1fr)] md:grid-cols-[80px_repeat(6,1fr)] bg-gray-50 border-b border-gray-100 sticky top-0 z-30 shadow-sm">
                <div className="p-2 md:p-4 border-r border-gray-100 bg-gray-50"></div>
                {weekDays.map((day, index) => {
                  const isToday = isSameDay(day.date, new Date());
                  return (
                    <div 
                      key={day.fullDate} 
                      className={`p-2 md:p-4 text-center border-r border-gray-100 last:border-r-0 ${isToday ? 'bg-brand-50/30' : ''} ${getDayVisibilityClass(index)}`}
                    >
                      <div className={`text-[10px] md:text-xs font-bold uppercase tracking-wider mb-0.5 md:mb-1 ${isToday ? 'text-brand-600' : 'text-gray-400'}`}>
                        {day.dayName}
                      </div>
                      <div className={`text-lg md:text-2xl font-bold ${isToday ? 'text-brand-600' : 'text-gray-800'}`}>
                        {day.dayNumber}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Grid Body */}
              <div className="relative">
                {TIME_SLOTS.map((slot) => (
                  <div 
                    key={slot.label} 
                    className="grid grid-cols-[50px_repeat(3,1fr)] md:grid-cols-[80px_repeat(6,1fr)] group hover:bg-gray-50/30 transition-colors"
                  >
                    {/* Time Label */}
                    <div className="sticky left-0 bg-white z-20 border-r border-gray-100 border-b border-gray-100/50 p-1 md:p-3 flex items-start justify-center group-hover:bg-gray-50/30">
                      <span className="text-[10px] md:text-xs font-semibold text-gray-400 -mt-2 md:-mt-2.5 bg-white px-1 relative z-20 rounded">
                        {slot.minute === 0 ? slot.label : ''}
                      </span>
                    </div>

                    {/* Day Cells */}
                    {weekDays.map((day, index) => {
                      const status = getLessonAtSlot(day.date, slot.hour, slot.minute);
                      const isOccupied = status?.type === 'occupied';
                      const isStart = status?.type === 'start';
                      const lesson = status?.lesson;

                      if (isOccupied) {
                         return <div key={`${day.fullDate}-${slot.label}`} className={`border-b border-r border-gray-100/50 border-dashed ${getDayVisibilityClass(index)}`} />;
                      }

                      return (
                        <div 
                          key={`${day.fullDate}-${slot.label}`}
                          className={`relative border-b border-r border-gray-100 border-dashed last:border-r-0 h-14 md:h-16 transition-colors hover:bg-white ${getDayVisibilityClass(index)}`}
                          onClick={() => handleSlotClick(day.date, slot.hour, slot.minute)}
                        >
                          {isStart && lesson && (
                            <div 
                              className={`absolute inset-x-0.5 md:inset-x-1 top-0 z-10 rounded-lg md:rounded-xl p-1.5 md:p-2.5 shadow-sm border border-black/5 cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all overflow-hidden ${lesson.color} text-white group/card`}
                              style={{ 
                                height: `calc(${(lesson.durationMinutes / 30) * 100}% - 4px)`,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSlotClick(day.date, slot.hour, slot.minute);
                              }}
                            >
                              <div className="flex flex-col h-full relative">
                                <span className="font-bold text-xs md:text-sm truncate leading-tight md:pr-4">
                                  {lesson.studentName}
                                </span>
                                <span className="text-[10px] md:text-[11px] opacity-90 font-medium flex items-center gap-1 mt-0.5">
                                  <Clock size={10} className="md:w-[11px] md:h-[11px]" />
                                  {lesson.durationMinutes}m
                                </span>
                                <div className="hidden md:block absolute right-0 top-0 w-12 h-12 bg-white/10 rounded-full -mr-4 -mt-4 blur-md opacity-0 group-hover/card:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          )}
                          {!isStart && !isOccupied && (
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              <Plus size={18} className="text-brand-300" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- Mobile Floating Action Buttons --- */}
      <div className="md:hidden fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <Button 
          variant="secondary" 
          size="lg" 
          className="rounded-full w-12 h-12 !p-0 shadow-lg border-2 border-white text-gray-600"
          onClick={() => setIsStudentManagerOpen(true)}
        >
          <Users size={20} />
        </Button>
        <Button 
          variant="primary" 
          size="lg" 
          className="rounded-full w-14 h-14 !p-0 shadow-xl shadow-brand-500/40 border-2 border-white"
          onClick={handleCopyWeekClick}
        >
          <Copy size={24} />
        </Button>
      </div>

      <LessonModal
        isOpen={isLessonModalOpen}
        onClose={() => {
            setIsLessonModalOpen(false);
            setModalData(null);
        }}
        onSave={handleSaveLesson}
        onDelete={handleDeleteLesson}
        isEditing={!!modalData?.lessonId}
        initialName={modalData?.studentName}
        initialDuration={modalData?.duration}
        initialColor={modalData?.color}
        timeLabel={modalData?.date ? format(modalData.date, 'HH:mm') : ''}
        dayLabel={modalData?.date ? format(modalData.date, 'EEEE d MMMM', { locale: it }) : ''}
        savedStudents={students}
      />

      <StudentManagerModal 
        isOpen={isStudentManagerOpen}
        onClose={() => setIsStudentManagerOpen(false)}
        students={students}
        onAddStudent={handleAddStudent}
        onDeleteStudent={handleDeleteStudent}
      />

      <ConfirmModal 
        isOpen={isCopyConfirmOpen}
        onClose={() => setIsCopyConfirmOpen(false)}
        onConfirm={executeCopyWeek}
        title="Copia Settimana"
        message="Vuoi copiare le lezioni di questa settimana nella prossima? Le lezioni esistenti verranno mantenute."
      />
    </div>
  );
};

export default App;