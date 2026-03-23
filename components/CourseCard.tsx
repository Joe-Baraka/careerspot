import React from 'react';
import { Course } from '../data/courses';
import { Heart, ExternalLink, BookOpen, Building2, Hash, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

interface CourseCardProps {
  course: Course;
  isFavorite: boolean;
  onToggleFavorite: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, isFavorite, onToggleFavorite }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 hover:shadow-xl transition-all group relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start mb-4">
        <div className="bg-indigo-50 p-2 rounded-lg">
          <BookOpen className="text-indigo-600 w-5 h-5" />
        </div>
        <button
          onClick={() => onToggleFavorite(course)}
          className={`p-2 rounded-full transition-all ${
            isFavorite ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">
        {course.programme}
      </h3>

      <div className="space-y-3 mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Building2 className="w-4 h-4 text-slate-400" />
          <span className="font-medium">{course.institution} ({course.county})</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Hash className="w-4 h-4 text-slate-400" />
          <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">Code: {course.code}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <TrendingUp className="w-3 h-3" />
            <span>2023 Cutoff: <span className="text-indigo-600">{course.cutoff_2023}</span></span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <TrendingUp className="w-3 h-3" />
            <span>2024 Cutoff: <span className="text-indigo-600">{course.cutoff_2024}</span></span>
          </div>
        </div>
      </div>

      {course.subject_requirements && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-3 bg-indigo-600 rounded-full" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Minimum Requirements</p>
          </div>
          <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/50">
            <p className="text-xs font-semibold text-indigo-900 leading-relaxed">
              {/^\d+$/.test(course.subject_requirements) 
                ? `Requirement Code: ${course.subject_requirements} (Refer to KUCCPS Portal)`
                : course.subject_requirements}
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(course.programme + ' ' + course.institution)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
        >
          Learn More
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </motion.div>
  );
};
