import React, { useState } from 'react';
import { GRADES, SUBJECTS, UserPerformance } from '../types';
import { Plus, Trash2, Calculator, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PerformanceInputProps {
  onCalculate: (performance: UserPerformance) => void;
  initialPerformance?: UserPerformance;
}

export const PerformanceInput: React.FC<PerformanceInputProps> = ({ onCalculate, initialPerformance }) => {
  const [meanGrade, setMeanGrade] = useState(initialPerformance?.meanGrade || '');
  const [subjects, setSubjects] = useState(initialPerformance?.subjects || [
    { subject: 'Mathematics A', grade: '' },
    { subject: 'English', grade: '' },
    { subject: 'Kiswahili', grade: '' },
    { subject: 'Biology', grade: '' },
    { subject: 'Chemistry', grade: '' },
    { subject: 'Physics', grade: '' },
    { subject: 'Geography', grade: '' },
  ]);
  const [error, setError] = useState('');

  const addSubject = () => {
    if (subjects.length < 8) {
      setSubjects([...subjects, { subject: '', grade: '' }]);
      setError('');
    } else {
      setError('Maximum limit of 8 subjects reached.');
    }
  };

  const removeSubject = (index: number) => {
    const newSubjects = subjects.filter((_, i) => i !== index);
    setSubjects(newSubjects);
    setError('');
  };

  const updateSubject = (index: number, field: 'subject' | 'grade', value: string) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = value;
    setSubjects(newSubjects);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subjects.length < 7) {
      setError('You must enter at least 7 subjects to generate results.');
      return;
    }
    if (subjects.length > 8) {
      setError('You can enter a maximum of 8 subjects.');
      return;
    }
    setError('');
    onCalculate({ meanGrade, subjects });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-indigo-100 p-2 rounded-lg">
          <Calculator className="text-indigo-600 w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Enter Your Results</h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          <div className="bg-red-100 p-1 rounded-full">
            <Plus className="w-4 h-4 rotate-45" />
          </div>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Mean Grade</label>
            <select
              value={meanGrade}
              onChange={(e) => setMeanGrade(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
              required
            >
              <option value="">Select Mean Grade</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Subject Performance</label>
            <button
              type="button"
              onClick={addSubject}
              disabled={subjects.length >= 8}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Subject
            </button>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {subjects.map((s, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="grid grid-cols-12 gap-3 items-center"
                >
                  <div className="col-span-7 md:col-span-8">
                    <select
                      value={s.subject}
                      onChange={(e) => updateSubject(index, 'subject', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm"
                      required
                    >
                      <option value="">Select Subject</option>
                      {SUBJECTS.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>
                  <div className="col-span-3 md:col-span-3">
                    <select
                      value={s.grade}
                      onChange={(e) => updateSubject(index, 'grade', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm"
                      required
                    >
                      <option value="">Grade</option>
                      {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-center">
                    <button
                      type="button"
                      onClick={() => removeSubject(index)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <Search className="w-5 h-5" />
          Generate Qualified Courses
        </button>
      </form>
    </div>
  );
};
