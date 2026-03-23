/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PerformanceInput } from './components/PerformanceInput';
import { CourseCard } from './components/CourseCard';
import { CourseFilters } from './components/CourseFilters';
import { SavedOptions } from './components/SavedOptions';
import { COURSES, Course } from './data/courses';
import { UserPerformance, SavedOption, GRADE_POINTS } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { auth, loginWithGoogle, logout, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { GraduationCap, Sparkles, ArrowRight, Save, Heart, Search, Download, Users } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'favorites' | 'saved'>('search');
  const [showAll, setShowAll] = useState(false);
  const [performance, setPerformance] = useState<UserPerformance | null>(null);
  const [favorites, setFavorites] = useState<Course[]>([]);
  const [savedOptions, setSavedOptions] = useState<SavedOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('');

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync: Favorites
  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    const q = query(collection(db, 'favorites'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favs = snapshot.docs.map(doc => doc.data().course as Course);
      setFavorites(favs);
    });
    return () => unsubscribe();
  }, [user]);

  // Firestore Sync: Saved Options
  useEffect(() => {
    if (!user) {
      setSavedOptions([]);
      return;
    }
    const q = query(collection(db, 'savedOptions'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const options = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as SavedOption));
      setSavedOptions(options);
    });
    return () => unsubscribe();
  }, [user]);

  const handleCalculate = (perf: UserPerformance) => {
    setPerformance(perf);
    setActiveTab('search');
    window.scrollTo({ top: 600, behavior: 'smooth' });
  };

  const toggleFavorite = async (course: Course) => {
    if (!user) {
      alert('Please login to save favorites');
      return;
    }
    const isFav = favorites.some(f => f.code === course.code);
    if (isFav) {
      const q = query(collection(db, 'favorites'), where('userId', '==', user.uid), where('course.code', '==', course.code));
      const snapshot = await onSnapshot(q, (s) => {
        s.docs.forEach(d => deleteDoc(d.ref));
      });
    } else {
      await addDoc(collection(db, 'favorites'), {
        userId: user.uid,
        course,
        timestamp: serverTimestamp()
      });
    }
  };

  const saveOption = async () => {
    if (!user || !performance) {
      alert('Please login and enter results to save');
      return;
    }
    const name = prompt('Enter a name for this option (e.g., "My 2024 Results")');
    if (!name) return;

    await addDoc(collection(db, 'savedOptions'), {
      userId: user.uid,
      name,
      performance,
      timestamp: Date.now()
    });
  };

  const deleteOption = async (id: string) => {
    await deleteDoc(doc(db, 'savedOptions', id));
  };

  const loadOption = (option: SavedOption) => {
    setPerformance(option.performance);
    setActiveTab('search');
    window.scrollTo({ top: 600, behavior: 'smooth' });
  };

  const parseRequirement = (req: string): { subjects: string[], minGrade: string } | null => {
    if (!req) return null;
    const parts = req.split(':');
    if (parts.length < 2) return null;
    const subjectsPart = parts[0];
    const minGrade = parts[1];
    const subjects = subjectsPart.split('/').map(s => {
      if (s.includes('MAT A')) return 'Mathematics A';
      if (s.includes('MAT B')) return 'Mathematics B';
      if (s.includes('ENG')) return 'English';
      if (s.includes('KIS')) return 'Kiswahili';
      if (s.includes('BIO')) return 'Biology';
      if (s.includes('PHY')) return 'Physics';
      if (s.includes('CHE')) return 'Chemistry';
      if (s.includes('HAG')) return 'History';
      if (s.includes('GEO')) return 'Geography';
      if (s.includes('CRE')) return 'C.R.E';
      if (s.includes('IRE')) return 'I.R.E';
      if (s.includes('HRE')) return 'H.R.E';
      if (s.includes('FRE')) return 'French';
      if (s.includes('GER')) return 'German';
      if (s.includes('MUC')) return 'Music';
      if (s.includes('BST')) return 'Business Studies';
      if (s.includes('GSC')) return 'General Science';
      if (s.includes('AGR')) return 'Agriculture';
      return s;
    });
    return { subjects, minGrade };
  };

  const isQualified = (course: Course): boolean => {
    if (showAll || !performance) return true;
    
    // Basic Mean Grade Check
    const meanGradePoints = GRADE_POINTS[performance.meanGrade] || 0;
    
    // If mean grade is below C+, most degree courses are out
    // But let's be more flexible: if it's a degree, check if it's at least C+
    if (course.programme.includes('BACHELOR') && meanGradePoints < 7) return false;
    
    // If it's a DIPLOMA, check if it's at least C- (5 points)
    if (course.programme.includes('DIPLOMA') && meanGradePoints < 5) return false;

    // Subject requirements check
    const req = parseRequirement(course.subject_requirements);
    if (req) {
      // Check if user has the required subjects
      const matchingSubject = performance.subjects.find(s => 
        req.subjects.some(sub => s.subject.toLowerCase().includes(sub.toLowerCase()))
      );
      
      if (!matchingSubject) return false;
      
      // Check if grade is sufficient
      const studentGradePoints = GRADE_POINTS[matchingSubject.grade] || 0;
      const requiredGradePoints = GRADE_POINTS[req.minGrade] || 0;
      if (studentGradePoints < requiredGradePoints) return false;
    }

    return true;
  };

  const filteredCourses = useMemo(() => {
    let result = COURSES.filter(isQualified);
    
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(c => 
        c.programme.toLowerCase().includes(lower) || 
        c.institution.toLowerCase().includes(lower) ||
        c.code.includes(lower)
      );
    }

    if (institutionFilter) {
      result = result.filter(c => c.institution === institutionFilter);
    }

    return result;
  }, [performance, searchTerm, institutionFilter]);

  const institutions = useMemo(() => {
    return Array.from(new Set(COURSES.map(c => c.institution))).sort();
  }, []);

  const generatePdf = (coursesToPrint: Course[], title: string) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('CareerSpot - Qualified Courses', 14, 22);
    doc.setFontSize(12);
    doc.text(title, 14, 30);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 38);

    if (performance) {
      doc.text(`Mean Grade: ${performance.meanGrade}`, 14, 46);
    }

    const tableData = coursesToPrint.map(c => [
      c.code,
      c.programme,
      c.institution,
      c.cutoff_2023,
      c.cutoff_2024
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['Code', 'Programme', 'Institution', '2023 Cutoff', '2024 Cutoff']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }
    });

    doc.save(`CareerSpot_${title.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onLogout={logout}
      />

      <div className="fixed bottom-8 right-8 z-[60] flex flex-col gap-4">
        <a
          href="https://wa.me/254700000000"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 bg-green-600 text-white px-6 py-4 rounded-full shadow-2xl hover:bg-green-700 transition-all hover:scale-105 active:scale-95"
        >
          <span className="font-bold text-sm">Chat Admin</span>
          <div className="bg-white/20 p-1 rounded-full">
            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.896 9.885m0-21.067C5.822 1.008.45 6.38.447 13.017c0 2.122.551 4.194 1.596 6.005L.003 24l5.102-1.338a9.84 9.84 0 004.77 1.228h.005c6.647 0 12.02-5.374 12.022-12.012.001-3.217-1.251-6.242-3.525-8.517A11.958 11.958 0 0012.051.718z" />
            </svg>
          </div>
        </a>
        <a
          href="https://chat.whatsapp.com/invite/your-group-id"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 bg-indigo-600 text-white px-6 py-4 rounded-full shadow-2xl hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95"
        >
          <span className="font-bold text-sm">Join Group</span>
          <div className="bg-white/20 p-1 rounded-full">
            <Users className="w-6 h-6" />
          </div>
        </a>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4 max-w-3xl mx-auto">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-bold tracking-wide uppercase"
                >
                  <Sparkles className="w-4 h-4" />
                  Your Future Starts Here
                </motion.div>
                <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                  Discover Your <span className="text-indigo-600">Perfect Career</span> Path
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Enter your KCSE results below to see a comprehensive list of courses and institutions you qualify for.
                </p>
              </div>

              <div className="max-w-4xl mx-auto">
                <PerformanceInput onCalculate={handleCalculate} initialPerformance={performance || undefined} />
              </div>

              {performance && (
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-8">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Mean Grade</p>
                        <p className="text-3xl font-black text-indigo-600">{performance.meanGrade}</p>
                      </div>
                      <div className="hidden sm:block h-12 w-px bg-slate-200" />
                      <button
                        onClick={saveOption}
                        className="flex items-center gap-2 bg-white text-slate-700 px-6 py-3 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all border border-slate-200 shadow-sm active:scale-95"
                      >
                        <Save className="w-4 h-4" />
                        Save This Result
                      </button>
                    </div>
                  </div>

                  <CourseFilters
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    institutionFilter={institutionFilter}
                    onInstitutionFilterChange={setInstitutionFilter}
                    institutions={institutions}
                    onDownloadPdf={() => generatePdf(filteredCourses, 'Qualified Courses')}
                    onPrint={() => window.print()}
                    totalCourses={filteredCourses.length}
                    showAll={showAll}
                    onToggleShowAll={() => setShowAll(!showAll)}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map(course => (
                      <CourseCard
                        key={course.code}
                        course={course}
                        isFavorite={favorites.some(f => f.code === course.code)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ))}
                  </div>

                  {filteredCourses.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
                      <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search className="text-slate-300 w-10 h-10" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">No Courses Found</h3>
                      <p className="text-slate-500 max-w-md mx-auto">
                        Try adjusting your search or filters. If your results are low, consider exploring diploma or certificate options.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'favorites' && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">Your Favorites</h2>
                  <p className="text-slate-500">Courses you've shortlisted for consideration.</p>
                </div>
                {favorites.length > 0 && (
                  <button
                    onClick={() => generatePdf(favorites, 'Favorite Courses')}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    Download Favorites PDF
                  </button>
                )}
              </div>

              {favorites.length === 0 ? (
                <div className="text-center py-32 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                  <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="text-red-300 w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">No Favorites Yet</h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Click the heart icon on any course to add it to your favorites list.
                  </p>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="mt-8 text-indigo-600 font-bold flex items-center gap-2 mx-auto hover:gap-3 transition-all"
                  >
                    Browse Courses <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map(course => (
                    <CourseCard
                      key={course.code}
                      course={course}
                      isFavorite={true}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'saved' && (
            <motion.div
              key="saved"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Saved Options</h2>
                <p className="text-slate-500">Quickly access your previously entered results.</p>
              </div>
              <SavedOptions
                options={savedOptions}
                onDelete={deleteOption}
                onSelect={loadOption}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

