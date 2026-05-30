import React, { useState, useEffect } from 'react';
import { getSettings } from '../utils/storage';
import DailyFocus from '../components/DailyFocus';
import GoalsProgress from '../components/GoalsProgress';
import PlatformHub from '../components/PlatformHub';
import QuickLinks from '../components/QuickLinks';
import { Sparkles } from 'lucide-react';

export default function Dashboard() {
  const [githubUser, setGithubUser] = useState('Developer');

  const loadUser = () => {
    const settings = getSettings();
    setGithubUser(settings.github?.username || 'Developer');
  };

  useEffect(() => {
    loadUser();
    window.addEventListener('storage-updated', loadUser);
    return () => window.removeEventListener('storage-updated', loadUser);
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/40 p-5 rounded-xl border border-slate-900">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <span>Welcome back, {githubUser}</span>
            <Sparkles className="w-4.5 h-4.5 text-indigo-400 fill-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track your daily coding consistency, solve problems, and inspect your platform standings.
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 uppercase tracking-widest font-bold">Workspace Health</div>
          <div className="text-xs font-semibold text-emerald-400 mt-0.5">Online & Syncing</div>
        </div>
      </div>

      {/* Daily Focus Stats (Hours, Problems, Commits) */}
      <DailyFocus />

      {/* Grid Layout for Hub & Sidebar Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2/3: Platform Hub (Tabs for GitHub, LeetCode, Codeforces, CodeChef) */}
        <div className="lg:col-span-2 min-w-0">
          <PlatformHub />
        </div>

        {/* Right 1/3: Consistency Target Progress & Quick Links */}
        <div className="space-y-6 flex flex-col justify-between">
          <GoalsProgress />
          <div className="flex-grow">
            <QuickLinks />
          </div>
        </div>

      </div>

    </div>
  );
}
