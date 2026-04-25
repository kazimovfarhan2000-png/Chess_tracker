import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, Plus, History, Calendar, CreditCard, ChevronRight, AlertTriangle, Loader2 } from 'lucide-react';
import { Student, LessonPass, ActivityLog } from '../types';
import { chessService } from '../lib/chessService';
import { format } from 'date-fns';
import AddPassModal from './AddPassModal';

interface Props {
  student: Student;
  onClose: () => void;
  onRefresh: () => void;
}

export default function StudentDetails({ student, onClose, onRefresh }: Props) {
  const [passes, setPasses] = useState<LessonPass[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isAddPassOpen, setIsAddPassOpen] = useState(false);

  const fetchData = async () => {
    if (!student.id) return;
    setLoading(true);
    const [p, l] = await Promise.all([
      chessService.getPassesForStudent(student.id),
      chessService.getLogsForStudent(student.id)
    ]);
    setPasses(p || []);
    setLogs(l || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [student.id]);

  const handleSpend = async (passId: string) => {
    if (!student.id) return;
    setActionLoading(`spend-${passId}`);
    try {
      await chessService.spendHour(passId, student.id, student.parentEmail);
      await fetchData();
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleExtend = async (passId: string) => {
    if (!student.id) return;
    setActionLoading(`extend-${passId}`);
    try {
      await chessService.extendPass(passId, student.id, student.parentEmail);
      await fetchData();
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-end">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        className="relative w-full max-w-2xl bg-white h-screen shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="p-8 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{student.name}</h2>
            <p className="text-stone-500">{student.parentEmail}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* Active Passes */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Lesson Subscriptions
              </h3>
              <button 
                onClick={() => setIsAddPassOpen(true)}
                className="flex items-center gap-2 text-sm font-bold bg-stone-100 px-4 py-2 rounded-xl hover:bg-stone-900 hover:text-white transition-all"
              >
                <Plus className="w-4 h-4" />
                New Pass
              </button>
            </div>

            <div className="space-y-4">
              {loading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-32 bg-stone-50 rounded-2xl animate-pulse" />
                ))
              ) : passes.length > 0 ? (
                passes.map((pass) => (
                  <div 
                    key={pass.id} 
                    className={`p-6 rounded-3xl border-2 transition-all ${
                      pass.status === 'active' ? 'bg-white border-stone-200' : 'bg-stone-50 border-transparent opacity-60'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${pass.status === 'active' ? 'bg-green-500' : 'bg-stone-400'}`} />
                          <p className="text-sm font-bold uppercase tracking-widest text-stone-400">{pass.type}</p>
                        </div>
                        <p className="text-2xl font-black">{pass.remainingHours} / {pass.totalHours} <span className="text-base font-normal">hours left</span></p>
                      </div>
                      {pass.status === 'active' && (
                        <div className="text-right">
                          <p className="text-sm font-bold text-stone-900">{format(pass.expiryDate, 'MMM d, yyyy')}</p>
                          <p className="text-xs text-stone-500">Expires</p>
                        </div>
                      )}
                    </div>

                    {pass.status === 'active' && (
                      <div className="flex gap-3">
                        <button
                          disabled={pass.remainingHours <= 0 || !!actionLoading}
                          onClick={() => handleSpend(pass.id!)}
                          className="flex-1 bg-stone-900 text-white rounded-xl py-3 font-bold hover:bg-stone-800 disabled:opacity-30 transition-all flex items-center justify-center gap-2"
                        >
                          {actionLoading === `spend-${pass.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
                          Spend Hour
                        </button>
                        <button
                          disabled={!!actionLoading}
                          onClick={() => handleExtend(pass.id!)}
                          className="flex-1 bg-white border-2 border-stone-200 text-stone-900 rounded-xl py-3 font-bold hover:border-stone-900 transition-all flex items-center justify-center gap-2"
                        >
                          {actionLoading === `extend-${pass.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          +7 Days
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-10 text-center border-2 border-dashed border-stone-200 rounded-3xl">
                  <AlertTriangle className="w-10 h-10 text-stone-200 mx-auto mb-2" />
                  <p className="text-stone-500 font-medium">No passes found for this student.</p>
                </div>
              )}
            </div>
          </section>

          {/* Activity Logs */}
          <section>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <History className="w-5 h-5" />
              Activity History
            </h3>
            <div className="relative">
              <div className="absolute left-[21px] top-4 bottom-4 w-0.5 bg-stone-100" />
              <div className="space-y-6 relative">
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <div key={log.id} className="flex gap-4">
                      <div className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-sm ${
                        log.actionType === 'buy' ? 'bg-green-100 text-green-600' :
                        log.actionType === 'spend' ? 'bg-stone-100 text-stone-900' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {log.actionType === 'buy' ? <Plus className="w-5 h-5" /> : 
                         log.actionType === 'spend' ? <Clock className="w-5 h-5" /> : 
                         <Calendar className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold text-stone-900 capitalize">{log.actionType.replace('_', ' ')}</p>
                            <p className="text-sm text-stone-500">{log.note}</p>
                          </div>
                          <p className="text-xs font-bold text-stone-400">{format(log.timestamp, 'MMM d, HH:mm')}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="pl-12 text-stone-400 italic">No activity logs recorded yet.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </motion.div>

      {/* Add Pass Modal Overlay */}
      <AnimatePresence>
        {isAddPassOpen && (
          <AddPassModal 
            student={student} 
            onClose={() => setIsAddPassOpen(false)}
            onSuccess={() => {
              setIsAddPassOpen(false);
              fetchData();
              onRefresh();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
