import React, { useState } from 'react';
import { X, Calendar, Clock, Code, FileText, CheckCircle2, Bookmark } from 'lucide-react';

export default function LogSessionModal({ isOpen, onClose, onSave }) {
  // Controlled form states
  const [platform, setPlatform] = useState('General');
  const [duration, setDuration] = useState('');
  const [problems, setProblems] = useState('');
  const [commits, setCommits] = useState('');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Field Validations (simple UI validations)
    const mins = parseInt(duration);
    if (isNaN(mins) || mins <= 0) {
      setError('Duration must be a positive number of minutes.');
      return;
    }

    // Prepare data payload
    const sessionData = {
      platform,
      durationMinutes: mins,
      problemsSolved: parseInt(problems) || 0,
      commitsCount: parseInt(commits) || 0,
      topic: topic.trim(),
      notes: notes.trim(),
      date: new Date().toISOString().split('T')[0] // Default to today's date
    };

    // Trigger reusable save callback
    if (typeof onSave === 'function') {
      onSave(sessionData);
    }

    // Reset inputs and close
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setPlatform('General');
    setDuration('');
    setProblems('');
    setCommits('');
    setTopic('');
    setNotes('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      
      {/* Modal Backdrop / Overlay Close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog Container */}
      <div 
        className="relative w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-850 bg-slate-950/40">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Code className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Practice Session</h3>
              <p className="text-[10px] text-slate-500">Record coding duration and statistics</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-800/60 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg animate-in shake duration-200">
              {error}
            </div>
          )}

          {/* Platform Selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-slate-500" />
              <span>Coding Platform</span>
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="General">General / Other</option>
              <option value="GitHub">GitHub / Code Repository</option>
              <option value="LeetCode">LeetCode</option>
              <option value="Codeforces">Codeforces</option>
              <option value="CodeChef">CodeChef</option>
            </select>
          </div>

          {/* Grid: Duration, Problems, Commits */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>Minutes</span>
              </label>
              <input
                type="number"
                min="1"
                placeholder="45"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                required
              />
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Code className="w-3 h-3 text-slate-500" />
                <span>Solved</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={problems}
                onChange={(e) => setProblems(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Code className="w-3 h-3 text-slate-500" />
                <span>Commits</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={commits}
                onChange={(e) => setCommits(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Topic Input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-slate-500" />
              <span>Session Topic</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Trees, Backtracking, React Optimization"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
            />
          </div>

          {/* Notes Textarea */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Notes / Details</span>
            </label>
            <textarea
              placeholder="Describe what you built or solved..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="3"
              className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center space-x-3 pt-3 border-t border-slate-850">
            <button
              type="button"
              onClick={() => {
                handleReset();
                onClose();
              }}
              className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-450 hover:text-white text-xs font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-600 text-white text-xs font-semibold py-2.5 rounded-lg shadow-md hover:shadow-indigo-500/10 transition-all cursor-pointer"
            >
              Save Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
