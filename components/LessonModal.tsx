import React, { useState, useEffect } from 'react';
import { X, Clock, User, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Lesson, COLORS, Student } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { CustomStudentSelect } from './CustomStudentSelect';

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, duration: number, color: string) => void;
  onDelete?: () => void;
  initialName?: string;
  initialDuration?: number;
  initialColor?: string;
  isEditing: boolean;
  timeLabel: string;
  dayLabel: string;
  savedStudents: Student[];
}

export const LessonModal: React.FC<LessonModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialName = '',
  initialDuration = 60,
  initialColor,
  isEditing,
  timeLabel,
  dayLabel,
  savedStudents,
}) => {
  const [name, setName] = useState(initialName);
  const [duration, setDuration] = useState(initialDuration);
  const [selectedColor, setSelectedColor] = useState(initialColor || COLORS[0]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setDuration(initialDuration);
      setSelectedColor(initialColor || COLORS[Math.floor(Math.random() * COLORS.length)]);
      setShowDeleteConfirm(false);
    }
  }, [isOpen, initialName, initialDuration, initialColor]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name, duration, selectedColor);
      onClose();
    }
  };

  const handleStudentSelect = (studentId: string) => {
    const student = savedStudents.find(s => s.id === studentId);
    if (student) {
      setName(student.name);
      setSelectedColor(student.defaultColor);
    }
  };

  // Find if current name matches a student to show them as selected
  const matchedStudent = savedStudents.find(s => s.name.toLowerCase() === name.trim().toLowerCase());

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl scale-100 overflow-hidden animate-in zoom-in-95 duration-200">
          
          {/* Header */}
          <div className="relative px-6 py-5 bg-gradient-to-br from-gray-50 to-gray-100 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800">
              {isEditing ? 'Modifica Lezione' : 'Nuova Lezione'}
            </h2>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Clock size={14} /> {dayLabel} alle {timeLabel}
            </p>
            <button 
              onClick={onClose}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <User size={16} className="text-brand-500" />
                Nome Studente
              </label>
              
              {/* Quick Select Custom Dropdown */}
              {savedStudents.length > 0 && (
                <div className="mb-2">
                  <CustomStudentSelect 
                    students={savedStudents}
                    value={matchedStudent ? matchedStudent.id : ''}
                    onChange={handleStudentSelect}
                    placeholder="Seleziona dalla lista..."
                  />
                </div>
              )}

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="O scrivi un nome..."
                autoFocus={!isEditing}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Clock size={16} className="text-brand-500" />
                Durata (minuti)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[30, 60, 90, 120].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(mins)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all
                      ${duration === mins 
                        ? 'bg-brand-50 border-brand-500 text-brand-700 ring-1 ring-brand-500' 
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Colore</label>
              <div className="flex flex-wrap gap-3">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`w-8 h-8 rounded-full ${c} transition-transform hover:scale-110
                      ${selectedColor === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {isEditing && onDelete && (
                <Button 
                  type="button" 
                  variant="danger" 
                  className="flex-1"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Trash2 size={18} className="mr-2" /> Elimina
                </Button>
              )}
              <Button 
                type="submit" 
                className="flex-1"
                disabled={!name.trim()}
              >
                {isEditing ? 'Salva Modifiche' : 'Crea Lezione'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmModal 
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          if (onDelete) onDelete();
          onClose();
        }}
        title="Elimina Lezione"
        message="Sei sicuro di voler eliminare definitivamente questa lezione?"
      />
    </>
  );
};
