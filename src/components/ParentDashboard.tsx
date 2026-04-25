import React, { useState, useEffect } from 'react';
import { Student, LessonPass, ActivityLog } from '../types';
import { chessService } from '../lib/chessService';
import { Clock, Calendar, CreditCard, History, AlertCircle, ShoppingBag, Loader2, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { format, differenceInDays, differenceInHours, differenceInMinutes } from 'date-fns';

interface Props {
  student: Student | null;
}

export default function ParentDashboard({ student }: Props) {
  const [passes, setPasses] = useState<LessonPass[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });
  const [paymentLink, setPaymentLink] = useState('');

  const fetchData = async () => {
    if (!student?.id) return;
    setLoading(true);
    const [p, l, s] = await Promise.all([
      chessService.getPassesForStudent(student.id),
      chessService.getLogsForStudent(student.id),
      chessService.getSettings()
    ]);
    setPasses(p || []);
    setLogs(l || []);
    if (s) setPaymentLink(s.paymentLink);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [student?.id]);

  useEffect(() => {
    const activePass = passes.find(p => p.status === 'active');
    if (!activePass) return;

    const timer = setInterval(() => {
      const now = new Date();
      const expiry = activePass.expiryDate;
      
      const diffDays = Math.max(0, differenceInDays(expiry, now));
      const diffHours = Math.max(0, differenceInHours(expiry, now) % 24);
      const diffMins = Math.max(0, differenceInMinutes(expiry, now) % 60);
      
      setTimeLeft({ days: diffDays, hours: diffHours, minutes: diffMins });
    }, 1000);

    return () => clearInterval(timer);
  }, [passes]);

  if (!student) {
    return (
      <div className="py-20 text-center">
        <AlertCircle className="w-16 h-16 text-stone-200 mx-auto mb-4" />
        <h3 className="text-xl font-bold">Profile not linked</h3>
        <p className="text-stone-500">Please contact the coach to link your email ({student?.parentEmail}) to a student profile.</p>
      </div>
    );
  }

  const activePass = passes.find(p => p.status === 'active');

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Welcome */}
      <div className="bg-stone-900 rounded-[2.5rem] p-8 sm:p-12 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider text-stone-300">Student Portal</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight">{student.name}</h2>
          <p className="text-stone-400 mt-2 font-medium flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Last updated: {format(new Date(), 'HH:mm')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Status */}
        <div className="lg:col-span-2 space-y-8">
          {activePass ? (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white border border-stone-200 rounded-[2rem] p-8 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-12">
                <div>
                  <p className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-1">Current Balance</p>
                  <p className="text-6xl font-black text-stone-900">{activePass.remainingHours} <span className="text-2xl font-normal text-stone-400">hours</span></p>
                </div>
                <div className="bg-stone-50 p-6 rounded-3xl text-center">
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">Time Remaining</p>
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-2xl font-black">{timeLeft.days}</span>
                      <span className="text-[10px] font-bold uppercase text-stone-400">Days</span>
                    </div>
                    <div className="text-2xl font-light text-stone-200">:</div>
                    <div className="flex flex-col">
                      <span className="text-2xl font-black">{timeLeft.hours}</span>
                      <span className="text-[10px] font-bold uppercase text-stone-400">Hrs</span>
                    </div>
                    <div className="text-2xl font-light text-stone-200">:</div>
                    <div className="flex flex-col">
                      <span className="text-2xl font-black">{timeLeft.minutes}</span>
                      <span className="text-[10px] font-bold uppercase text-stone-400">Min</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-stone-50 rounded-2xl">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Type</p>
                  <p className="font-bold text-stone-900 capitalize">{activePass.type}</p>
                </div>
                <div className="p-4 bg-stone-50 rounded-2xl">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Bought</p>
                  <p className="font-bold text-stone-900">{activePass.totalHours} hrs</p>
                </div>
                <div className="p-4 bg-stone-50 rounded-2xl">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Started</p>
                  <p className="font-bold text-stone-900">{format(activePass.startDate, 'MMM d')}</p>
                </div>
                <div className="p-4 bg-stone-50 rounded-2xl">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Expires</p>
                  <p className="font-bold text-stone-900">{format(activePass.expiryDate, 'MMM d')}</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white border border-stone-200 rounded-[2rem] p-12 text-center">
              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-8 h-8 text-stone-200" />
              </div>
              <h3 className="text-2xl font-bold">No active subscription</h3>
              <p className="text-stone-500 max-w-sm mx-auto mt-2">Purchase a new pass to continue your chess journey.</p>
              <button 
                onClick={() => paymentLink ? window.open(paymentLink, '_blank') : alert('Payment link not configured by coach')}
                className="mt-8 bg-stone-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-100 flex items-center justify-center gap-2 mx-auto"
              >
                <ShoppingBag className="w-5 h-5" />
                Buy Hours Now
              </button>
            </div>
          )}

          {/* Activity Log */}
          <div className="bg-white border border-stone-200 rounded-[2rem] p-8">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <History className="w-6 h-6" />
              History of Activity
            </h3>
            <div className="space-y-6">
              {loading ? (
                 Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 bg-stone-50 rounded-2xl animate-pulse" />
                ))
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${
                        log.actionType === 'buy' ? 'bg-green-50 text-green-600' :
                        log.actionType === 'spend' ? 'bg-stone-50 text-stone-900' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {log.actionType === 'buy' ? <PlusIcon /> : log.actionType === 'spend' ? <ClockIcon /> : <CalendarIcon />}
                      </div>
                      <div>
                        <p className="font-bold text-stone-900 capitalize">{log.actionType.replace('_', ' ')}</p>
                        <p className="text-xs text-stone-400">{format(log.timestamp, 'MMMM d, HH:mm')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-black text-lg ${
                        log.hoursChanged > 0 ? 'text-green-600' : 
                        log.hoursChanged < 0 ? 'text-stone-900' : 'text-blue-600'
                      }`}>
                        {log.hoursChanged > 0 ? `+${log.hoursChanged}` : 
                         log.hoursChanged < 0 ? log.hoursChanged : 
                         `+${log.daysAdded}d`}
                      </p>
                      <p className="text-[10px] font-bold text-stone-300 uppercase tracking-widest">{log.hoursChanged !== 0 ? 'Hours' : 'Validity'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-stone-400 italic text-center py-4">No recent activity detected.</p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <div className="bg-stone-900 rounded-[2rem] p-8 text-white">
            <h4 className="font-bold text-lg mb-4">Quick Actions</h4>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group">
                <span className="font-bold">Purchase Hours</span>
                <ChevronRight className="w-5 h-5 text-stone-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group">
                <span className="font-bold">Schedule Lesson</span>
                <ChevronRight className="w-5 h-5 text-stone-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group">
                <span className="font-bold">Contact Coach</span>
                <ChevronRight className="w-5 h-5 text-stone-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-[2rem] p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-stone-900">Policies</h4>
            </div>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 flex-shrink-0" />
                <p className="text-sm text-stone-500 leading-relaxed">Subscriptions expire exactly 30 days after purchase.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 flex-shrink-0" />
                <p className="text-sm text-stone-500 leading-relaxed">Unused hours do not carry over to the next month.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 flex-shrink-0" />
                <p className="text-sm text-stone-500 leading-relaxed">Club cancellations grant +7 days to expiration date.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlusIcon() { return <p className="font-bold text-lg">+</p>; }
function ClockIcon() { return <Clock className="w-5 h-5" />; }
function CalendarIcon() { return <Calendar className="w-5 h-5" />; }
