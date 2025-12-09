import React, { useState } from 'react';
import { X, Plus, Trash2, User } from 'lucide-react';
import { Button } from './Button';
import { Student, COLORS } from '../types';

interface StudentManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onAddStudent: (name: string, color: string) => void;
  onDeleteStudent: (id: string) => void;
}

export const StudentManagerModal: React.FC<StudentManagerModalProps> = ({
  isOpen,
  onClose,
  students,
  onAddStudent,
  onDeleteStudent,
}) => {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(COLORS[0]);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddStudent(newName, newColor);
      setNewName('');
      setNewColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl scale-100 overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="relative px-6 py-5 bg-gradient-to-br from-brand-50 to-white border-b border-brand-100 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <User className="text-brand-600" size={24} />
            Gestione Studenti
          </h2>
          <p className="text-sm text-gray-500 mt-1">Crea la tua lista studenti per velocizzare l'inserimento.</p>
          <button 
            onClick={onClose}
            className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto no-scrollbar">
          
          {/* Add Form */}
          <form onSubmit={handleAdd} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
            <h3 className="text-sm font-bold text-gray-700 mb-3">Aggiungi Nuovo Studente</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome studente..."
                className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-black focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none"
              />
              
              <div className="flex gap-2 justify-between overflow-x-auto no-scrollbar px-2 py-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-6 h-6 rounded-full flex-shrink-0 ${c} transition-transform ${
                      newColor === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                    }`}
                  />
                ))}
              </div>

              <Button type="submit" size="md" className="w-full mt-2" disabled={!newName.trim()}>
                <Plus size={16} className="mr-2" /> Aggiungi alla Lista
              </Button>
            </div>
          </form>

          {/* List */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-gray-700 mb-2">I Miei Studenti ({students.length})</h3>
            {students.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-4">Nessuno studente salvato.</p>
            ) : (
              students.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-brand-200 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${student.defaultColor} flex items-center justify-center text-white font-bold text-xs`}>
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-800">{student.name}</span>
                  </div>
                  <button 
                    onClick={() => onDeleteStudent(student.id)}
                    className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};