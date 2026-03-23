import React from 'react';
import { Search, Filter, Download, Printer, Heart } from 'lucide-react';

interface CourseFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  institutionFilter: string;
  onInstitutionFilterChange: (value: string) => void;
  institutions: string[];
  onDownloadPdf: () => void;
  onPrint: () => void;
  totalCourses: number;
  showAll: boolean;
  onToggleShowAll: () => void;
}

export const CourseFilters: React.FC<CourseFiltersProps> = ({
  searchTerm,
  onSearchChange,
  institutionFilter,
  onInstitutionFilterChange,
  institutions,
  onDownloadPdf,
  onPrint,
  totalCourses,
  showAll,
  onToggleShowAll
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 mb-8">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search courses or institutions..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <select
              value={institutionFilter}
              onChange={(e) => onInstitutionFilterChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm appearance-none"
            >
              <option value="">All Institutions</option>
              {institutions.map(inst => <option key={inst} value={inst}>{inst}</option>)}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onDownloadPdf}
              className="flex items-center gap-2 bg-slate-900 text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-md"
              title="Download PDF"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button
              onClick={onPrint}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all active:scale-95 shadow-md"
              title="Print"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Found {totalCourses} {showAll ? 'total' : 'qualified'} courses
          </span>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${showAll ? 'bg-slate-300' : 'bg-indigo-500'}`} />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {showAll ? 'All Results' : 'Qualified Only'}
            </span>
          </div>
        </div>

        <button
          onClick={onToggleShowAll}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
            showAll 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {showAll ? 'Switch to Qualified Only' : 'Show All Courses'}
        </button>
      </div>
    </div>
  );
};
