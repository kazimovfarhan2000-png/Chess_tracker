import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, User, Mail, Phone, Loader2 } from 'lucide-react';
import { chessService } from '../lib/chessService';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddStudentModal({ onClose, onSuccess }: Props) {
  const [formData, setFormData] = useState({
    name: '',
    parentEmail: '',
    parentPhone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await chessService.addStudent({
        ...formData
      });
      onSuccess();
    } catch (err: any) {
      setError('Failed to add student. Ensure email is unique and valid.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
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
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 bg-stone-900 text-white flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">New Student</h2>
            <p className="text-stone-400 text-sm">Register a new player to the club</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">Student Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-5 h-5 text-stone-300" />
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                placeholder="Ivan Ivanov"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">Parent Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-5 h-5 text-stone-300" />
              <input
                required
                type="email"
                value={formData.parentEmail}
                onChange={(e) => setFormData({ ...formData, parentEmail: e.target.value })}
                className="w-full pl-10 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                placeholder="parent@example.com"
              />
            </div>
            <p className="mt-1 text-xs text-stone-400">This will be their login username.</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">Parent Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 w-5 h-5 text-stone-300" />
              <input
                type="tel"
                value={formData.parentPhone}
                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                className="w-full pl-10 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                placeholder="+7 (999) 000-00-00"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-stone-100 mt-4 transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Student Profile'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
