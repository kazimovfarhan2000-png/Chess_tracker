import React, { useState, useEffect } from 'react';
import { chessService } from '../lib/chessService';
import { Student, LessonPass } from '../types';
import { Plus, Search, UserPlus, Users, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import StudentDetails from './StudentDetails';
import AddStudentModal from './AddStudentModal';

export default function AdminDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    const data = await chessService.getStudents();
    setStudents(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.parentEmail.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Search and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-1 md:col-span-2 relative">
          <Search className="absolute left-4 top-4 w-5 h-5 text-stone-400" />
          <input
            type="text"
            placeholder="Search students by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-stone-200 rounded-2xl focus:ring-2 focus:ring-stone-900 transition-all outline-none"
          />
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-stone-900 text-white rounded-2xl py-4 hover:bg-stone-800 transition-all font-bold shadow-lg shadow-stone-200"
        >
          <UserPlus className="w-5 h-5" />
          Add New Student
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-3xl p-6 h-48 animate-pulse" />
          ))
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map((student) => (
            <div key={student.id}>
              <StudentCard 
                student={student} 
                onClick={() => setSelectedStudent(student)} 
              />
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white border border-stone-200 rounded-3xl">
            <Users className="w-16 h-16 text-stone-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-stone-900">No students found</h3>
            <p className="text-stone-500">Add your first student to get started.</p>
          </div>
        )}
      </div>

      {/* Modals and Details */}
      <AnimatePresence>
        {selectedStudent && (
          <StudentDetails 
            student={selectedStudent} 
            onClose={() => setSelectedStudent(null)} 
            onRefresh={fetchStudents}
          />
        )}
        {isAddModalOpen && (
          <AddStudentModal 
            onClose={() => setIsAddModalOpen(false)} 
            onSuccess={() => {
              setIsAddModalOpen(false);
              fetchStudents();
            }}
          />
        )}
      </AnimatePresence>

      <AdminSettings />
    </div>
  );
}

function AdminSettings() {
  const [link, setLink] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    chessService.getSettings().then(s => {
      if (s) setLink(s.paymentLink);
    });
  }, []);

  const handleUpdate = async () => {
    setLoading(true);
    await chessService.updateSettings({ paymentLink: link, coachEmail: "kazimov.farhan.2000@gmail.com" });
    setLoading(false);
    alert('Settings updated!');
  };

  return (
    <div className="bg-white border border-stone-200 rounded-3xl p-8 mt-12">
      <h3 className="text-xl font-bold mb-6">Club Settings</h3>
      <div className="max-w-md">
        <label className="block text-sm font-bold text-stone-700 mb-2">Payment Link (Link for parents to buy hours)</label>
        <div className="flex gap-4">
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://t.me/chess_coach"
            className="flex-1 px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 transition-all outline-none"
          />
          <button
            onClick={handleUpdate}
            disabled={loading}
            className="px-6 py-3 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StudentCard({ student, onClick }: { student: Student; onClick: () => void }) {
  const [passes, setPasses] = useState<LessonPass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPasses = async () => {
      if (student.id) {
        const data = await chessService.getPassesForStudent(student.id);
        setPasses(data || []);
      }
      setLoading(false);
    };
    fetchPasses();
  }, [student.id]);

  const activePass = passes.filter(p => p.status === 'active')[0];
  const daysRemaining = activePass 
    ? Math.max(0, Math.ceil((activePass.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) 
    : 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="bg-white border border-stone-200 rounded-3xl p-6 cursor-pointer hover:border-stone-900 transition-all shadow-sm hover:shadow-xl hover:shadow-stone-200 group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-900 group-hover:bg-stone-900 group-hover:text-white transition-colors">
          <span className="text-xl font-bold">{student.name.charAt(0)}</span>
        </div>
        {activePass && (
          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            daysRemaining <= 3 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
          }`}>
            {daysRemaining} Days Left
          </div>
        )}
      </div>

      <h3 className="text-lg font-bold truncate">{student.name}</h3>
      <p className="text-sm text-stone-500 mb-6 truncate">{student.parentEmail}</p>

      {loading ? (
        <div className="space-y-2">
          <div className="h-4 bg-stone-100 rounded animate-pulse" />
          <div className="h-4 bg-stone-100 rounded animate-pulse w-2/3" />
        </div>
      ) : activePass ? (
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-xs text-stone-400 font-bold uppercase">Balance</p>
              <p className="text-2xl font-black">{activePass.remainingHours} <span className="text-sm font-normal text-stone-500">hours</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-400 font-bold uppercase">Type</p>
              <p className="text-sm font-semibold capitalize">{activePass.type}</p>
            </div>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(activePass.remainingHours / activePass.totalHours) * 100}%` }}
              className={`h-full ${daysRemaining <= 3 ? 'bg-red-500' : 'bg-stone-900'}`}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-stone-400 py-2">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm font-medium">No active subscription</span>
        </div>
      )}
    </motion.div>
  );
}
