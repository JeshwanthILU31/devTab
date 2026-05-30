import React, { useState } from 'react';
import { X, Calendar, Clock, Code, FileText, CheckCircle2, Bookmark, GitCommit } from 'lucide-react';
import { saveSession, getActivitySummary } from '../utils/storage';

export default function LogSession({ isOpen, onClose }) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState('');
  const [platform, setPlatform] = useState('General');
  
  // Controlled fields
  const [problemsEasy, setProblemsEasy] = useState('0');
  const [problemsMedium, setProblemsMedium] = useState('0');
  const [problemsHard, setProblemsHard] = useState('0');
  const [commits, setCommits] = useState('0');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // Platform Checks
  const isGitHub = platform === 'GitHub';
  const isCodingPlatform = platform === 'LeetCode' || platform === 'Codeforces' || platform === 'CodeChef';
  const isGeneral = platform === 'General';

  // Contextual Placeholders
  const getTopicPlaceholder = () => {
    if (isGitHub) return 'e.g. Dashboard Redesign, Authentication API';
    if (isCodingPlatform) return 'e.g. Dynamic Programming, Graph Traversal';
    return 'e.g. Setup Vite, Reviewing Documentation';
  };

  const getNotesPlaceholder = () => {
    if (isGitHub) return 'Implemented responsive layout and pushed 3 commits to main.';
    if (isCodingPlatform) return 'Solved graph problems focusing on Breadth-First Search (BFS).';
    return 'Researched extension architectures and configured router settings.';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!date) {
      setError('Date is required');
      return;
    }
    const mins = parseInt(duration);
    if (isNaN(mins) || mins <= 0) {
      setError('Duration must be a positive number of minutes');
      return;
    }

    // Build the dynamic data payload depending on platform context
    const logData = {
      date,
      durationMinutes: mins,
      platform,
      topic: topic.trim(),
      notes: notes.trim() || `Worked on ${platform} activities`,
      
      // Dynamic fields
      commitsCount: isGitHub ? (parseInt(commits) || 0) : 0,
      problemsSolvedEasy: isCodingPlatform ? (parseInt(problemsEasy) || 0) : 0,
      problemsSolvedMedium: isCodingPlatform ? (parseInt(problemsMedium) || 0) : 0,
      problemsSolvedHard: isCodingPlatform ? (parseInt(problemsHard) || 0) : 0,
      problemsSolved: 0 // Will be computed by storage.js automatically
    };

    const saved = saveSession(logData);

    // Dispatch global event so widgets can reload their data
    window.dispatchEvent(new Event('storage-updated'));

    // Construct toast notifications
    const summary = getActivitySummary(saved);
    window.dispatchEvent(new CustomEvent('show-toast', {
      detail: {
        message: 'Session Saved!',
        subMessage: `${summary} (${saved.durationMinutes} mins)`,
        type: 'success'
      }
    }));

    // Reset form states and close
    setDuration('');
    setPlatform('General');
    setProblemsEasy('0');
    setProblemsMedium('0');
    setProblemsHard('0');
    setCommits('0');
    setTopic('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog Container */}
      <div 
        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-850 bg-slate-950/50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Code className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Coding Session</h3>
              <p className="text-[10px] text-slate-500">Record practice sessions and pushes</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Date Picker & Platform Selector Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-slate-500" />
                <span>Platform</span>
              </label>
              <select
                value={platform}
                onChange={(e) => {
                  setPlatform(e.target.value);
                  setError('');
                }}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="General">General / Study</option>
                <option value="GitHub">GitHub</option>
                <option value="LeetCode">LeetCode</option>
                <option value="Codeforces">Codeforces</option>
                <option value="CodeChef">CodeChef</option>
              </select>
            </div>
          </div>

          {/* Dynamic Platform-Aware Inputs with Slide Animations */}
          <div className="space-y-4 animate-in fade-in slide-in-from-top-1.5 duration-200">
            
            {/* 1. Duration (Required for all platforms) */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Coding Duration (Minutes)</span>
              </label>
              <input
                type="number"
                min="1"
                placeholder="60"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* 2. GitHub specific commits field */}
            {isGitHub && (
              <div className="animate-in slide-in-from-left-2 duration-150">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  <GitCommit className="w-3.5 h-3.5 text-slate-500" />
                  <span>Git Commits Pushed</span>
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="3"
                  value={commits}
                  onChange={(e) => setCommits(e.target.value)}
                  className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {/* 3. Coding platforms difficulty fields */}
            {isCodingPlatform && (
              <div className="space-y-1.5 animate-in slide-in-from-left-2 duration-150">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-slate-500" />
                  <span>DSA Solves by Difficulty</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase tracking-wide font-bold mb-1">Easy</span>
                    <input
                      type="number"
                      min="0"
                      value={problemsEasy}
                      onChange={(e) => setProblemsEasy(e.target.value)}
                      className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase tracking-wide font-bold mb-1">Medium</span>
                    <input
                      type="number"
                      min="0"
                      value={problemsMedium}
                      onChange={(e) => setProblemsMedium(e.target.value)}
                      className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase tracking-wide font-bold mb-1">Hard</span>
                    <input
                      type="number"
                      min="0"
                      value={problemsHard}
                      onChange={(e) => setProblemsHard(e.target.value)}
                      className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 4. Topic / Project Input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-slate-500" />
                <span>{isGitHub ? 'Repository / Project Name' : 'Session Topic / Focus'}</span>
              </label>
              <input
                type="text"
                placeholder={getTopicPlaceholder()}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* 5. Notes Textarea */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Details / Notes</span>
              </label>
              <textarea
                placeholder={getNotesPlaceholder()}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                className="w-full bg-[#090d16] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3 pt-3 border-t border-slate-850">
            <button
              type="button"
              onClick={onClose}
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
