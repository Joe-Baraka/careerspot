import React from 'react';
import { SavedOption } from '../types';
import { Trash2, Calendar, User, ArrowRight, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SavedOptionsProps {
  options: SavedOption[];
  onDelete: (id: string) => void;
  onSelect: (option: SavedOption) => void;
}

export const SavedOptions: React.FC<SavedOptionsProps> = ({ options, onDelete, onSelect }) => {
  if (options.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Save className="text-slate-300 w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">No Saved Options</h3>
        <p className="text-slate-500 text-sm max-w-xs mx-auto">
          Save your academic performance to quickly check qualified courses later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence mode="popLayout">
        {options.map((option) => (
          <motion.div
            key={option.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 hover:shadow-xl transition-all group relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-indigo-50 p-2 rounded-lg">
                <User className="text-indigo-600 w-5 h-5" />
              </div>
              <button
                onClick={() => onDelete(option.id)}
                className="p-2 rounded-full bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
              {option.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
              <Calendar className="w-3 h-3" />
              <span>{new Date(option.timestamp).toLocaleDateString()}</span>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Mean Grade:</span>
                <span className="font-bold text-indigo-600">{option.performance.meanGrade}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subjects:</span>
                <span className="font-bold text-slate-700">{option.performance.subjects.length}</span>
              </div>
            </div>

            <button
              onClick={() => onSelect(option)}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-md"
            >
              Load Results
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
