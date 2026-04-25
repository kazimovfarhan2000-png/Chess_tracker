import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, CreditCard, Clock, Calendar, Check, Loader2 } from 'lucide-react';
import { Student, PassType } from '../types';
import { chessService } from '../lib/chessService';
import { addDays, format } from 'date-fns';

interface Props {
  student: Student;
  onClose: () => void;
  onSuccess: () => void;
}

const SUBSCRIPTIONS = [
  { id: 'sub-4', hours: 4, price: 3000, label: '1 hour/week' },
  { id: 'sub-8', hours: 8, price: 6000, label: '2 hours/week' },
  { id: 'sub-12', hours: 12, price: 9000, label: '3 hours/week' },
  { id: 'sub-16', hours: 16, price: 12000, label: '4 hours/week' },
];

export default function AddPassModal({ student, onClose, onSuccess }: Props) {
  const [type, setType] = useState<PassType>('subscription');
  const [selectedSub, setSelectedSub] = useState(SUBSCRIPTIONS[0]);
  const [hourlyHours, setHourlyHours] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student.id) return;
    setLoading(true);

    const hours = type === 'subscription' ? selectedSub.hours : hourlyHours;
    const price = type === 'subscription' ? selectedSub.price : hourlyHours * 750;

    try {
      await chessService.addPass({
        studentId: student.id,
        parentEmail: student.parentEmail,
        type,
        totalHours: hours,
        remainingHours: hours,
        startDate: new Date(),
        expiryDate: addDays(new Date(), 30),
        status: 'active',
        price
      });
      onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-stone-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black">Issue New Pass</h2>
            <p className="text-stone-400 text-sm">For {student.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-stone-50 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Type Selector */}
          <div className="flex p-1 bg-stone-100 rounded-2xl">
            <button
              onClick={() => setType('subscription')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                type === 'subscription' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              Subscription
            </button>
            <button
              onClick={() => setType('hourly')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                type === 'hourly' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              Hourly Payment
            </button>
          </div>

          {type === 'subscription' ? (
            <div className="grid grid-cols-2 gap-4">
              {SUBSCRIPTIONS.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSub(sub)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative ${
                    selectedSub.id === sub.id ? 'border-stone-900 bg-stone-50' : 'border-stone-100 hover:border-stone-200'
                  }`}
                >
                  {selectedSub.id === sub.id && (
                    <div className="absolute top-3 right-3 w-5 h-5 bg-stone-900 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <p className="font-black text-xl">{sub.hours} <span className="text-sm font-normal">hrs</span></p>
                  <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">{sub.label}</p>
                  <p className="mt-4 text-sm font-bold text-stone-900">{sub.price} ₽</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block text-sm font-bold text-stone-700">Number of Hours (1-16)</label>
              <div className="flex items-center gap-6">
                <input
                  type="range"
                  min="1"
                  max="16"
                  value={hourlyHours}
                  onChange={(e) => setHourlyHours(parseInt(e.target.value))}
                  className="flex-1 accent-stone-900"
                />
                <div className="w-16 h-16 bg-stone-900 text-white rounded-2xl flex flex-col items-center justify-center">
                  <span className="text-xl font-bold">{hourlyHours}</span>
                  <span className="text-[10px] font-bold uppercase">hrs</span>
                </div>
              </div>
              <div className="p-4 bg-stone-50 rounded-2xl flex justify-between items-center">
                <p className="text-stone-500 font-medium">Total Price (750 ₽/hr)</p>
                <p className="text-lg font-black">{hourlyHours * 750} ₽</p>
              </div>
            </div>
          )}

          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl flex gap-3">
            <Calendar className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">
              Valid for 30 days starting today. Remaining hours will expire on {format(addDays(new Date(), 30), 'MMMM d, yyyy')}.
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-lg shadow-stone-100"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
            Confirm Transaction
          </button>
        </div>
      </motion.div>
    </div>
  );
}
