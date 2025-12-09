import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, User } from 'lucide-react';
import { Student } from '../types';

interface CustomStudentSelectProps {
  students: Student[];
  value: string;
  onChange: (studentId: string) => void;
  placeholder?: string;
}

export const CustomStudentSelect: React.FC<CustomStudentSelectProps> = ({
  students,
  value,
  onChange,
  placeholder = "Seleziona uno studente..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedStudent = students.find(s => s.id === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-white text-sm transition-all outline-none ${
          isOpen 
            ? 'border-brand-500 ring-2 ring-brand-100' 
            : 'border-gray-200 hover:border-brand-300'
        }`}
      >
        {selectedStudent ? (
          <div className="flex items-center gap-3">
            <div className={`w-5 h-5 rounded-full ${selectedStudent.defaultColor} flex items-center justify-center text-[10px] text-white font-bold`}>
              {selectedStudent.name.charAt(0).toUpperCase()}
            </div>
            <span className="font-semibold text-gray-800">{selectedStudent.name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-400">
            <User size={16} />
            <span>{placeholder}</span>
          </div>
        )}
        <ChevronDown 
          size={16} 
          className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 z-50 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
          <div className="p-1.5">
            {students.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-400 text-center">
                Nessuno studente salvato
              </div>
            ) : (
              students.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    onChange(student.id);
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-brand-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${student.defaultColor} flex items-center justify-center text-xs text-white font-bold shadow-sm`}>
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <span className={`text-sm font-medium ${value === student.id ? 'text-brand-700' : 'text-gray-700 group-hover:text-brand-700'}`}>
                      {student.name}
                    </span>
                  </div>
                  {value === student.id && <Check size={16} className="text-brand-500" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
