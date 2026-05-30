import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Settings, Flame, Calendar, Plus } from 'lucide-react';
import { getSessions } from '../utils/storage';

export default function Layout({ children, onOpenLogModal }) {
  const [streak, setStreak] = useState(0);

  // Calculate current streak dynamically from sessions
  useEffect(() => {
    const calculateStreak = () => {
      const sessions = getSessions();
      if (sessions.length === 0) {
        setStreak(0);
        return;
      }

      // Group sessions by date
      const activeDates = new Set(sessions.map(s => s.date));
      let currentStreak = 0;
      let checkDate = new Date();

      // Check if logged today
      const todayStr = checkDate.toISOString().split('T')[0];
      
      // If no log today, check if logged yesterday to maintain streak
      let yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (!activeDates.has(todayStr) && !activeDates.has(yesterdayStr)) {
        setStreak(0);
        return;
      }

      // Start counting backwards
      if (!activeDates.has(todayStr) && activeDates.has(yesterdayStr)) {
        checkDate = yesterday;
      }

      while (true) {
        const dateStr = checkDate.toISOString().split('T')[0];
        if (activeDates.has(dateStr)) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
      setStreak(currentStreak);
    };

    calculateStreak();

    // Set up custom event listener to recalculate streak when sessions are updated
    const handleSessionsChange = () => calculateStreak();
    window.addEventListener('storage-updated', handleSessionsChange);
    return () => window.removeEventListener('storage-updated', handleSessionsChange);
  }, []);

  // Format today's date
  const formatToday = () => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0b0f19] text-slate-100 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-950/70 border-b md:border-b-0 md:border-r border-slate-900 flex flex-col justify-between p-6">
        <div>
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 mb-8 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" stroke="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-indigo-400 transition-colors">DevTab</span>
              <span className="block text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-[-3px]">workspace v1.0</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border-l-2 border-indigo-500'
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 border-l-2 border-transparent'
                }`
              }
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/progress"
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border-l-2 border-indigo-500'
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 border-l-2 border-transparent'
                }`
              }
            >
              <TrendingUp className="w-4.5 h-4.5" />
              <span>Analytics & Progress</span>
            </NavLink>

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border-l-2 border-indigo-500'
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 border-l-2 border-transparent'
                }`
              }
            >
              <Settings className="w-4.5 h-4.5" />
              <span>Admin Panel</span>
            </NavLink>
          </nav>
        </div>

        {/* Footer info (compact) */}
        <div className="hidden md:block pt-6 border-t border-slate-900/60 text-xs text-slate-500">
          <p>© 2026 DevTab Dashboard</p>
          <p className="mt-1">Chrome-Extension Ready</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Header Bar */}
        <header className="h-16 border-b border-slate-900 bg-slate-950/40 backdrop-blur-md px-6 flex items-center justify-between">
          {/* Left: Date Display */}
          <div className="flex items-center space-x-2 text-slate-400 text-sm">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="font-medium">{formatToday()}</span>
          </div>

          {/* Right: Actions and Streak */}
          <div className="flex items-center space-x-4">
            
            {/* Coding Streak Widget */}
            <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full text-amber-400 text-xs font-semibold select-none">
              <Flame className="w-4 h-4 fill-amber-500 animate-pulse" />
              <span>{streak} Day Streak</span>
            </div>

            {/* Quick Session Log Button */}
            <button
              onClick={onOpenLogModal}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md hover:shadow-indigo-500/10 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Session</span>
            </button>
          </div>
        </header>

        {/* Dynamic Page Component */}
        <div className="flex-grow p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
