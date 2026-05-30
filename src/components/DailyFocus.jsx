import React, { useState, useEffect } from 'react';
import { Clock, Code, GitCommit } from 'lucide-react';
import { getSessions, getSettings, isDSAPlatform, isGitHubPlatform } from '../utils/storage';

export default function DailyFocus() {
  const [stats, setStats] = useState({ hours: 0, problems: 0, commits: 0 });
  const [goals, setGoals] = useState({ hours: 3, problems: 2, commits: 5 });

  const loadData = () => {
    const settings = getSettings();
    const logs = getSessions();
    
    // Get daily goals
    setGoals(settings.dailyGoals || { hours: 3, problems: 2, commits: 5 });

    // Aggregate today's stats
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLogs = logs.filter(log => log.date === todayStr);

    let totalMins = 0;
    let totalProblems = 0;
    let totalCommits = 0;

    todayLogs.forEach(log => {
      totalMins += log.durationMinutes || 0;
      if (isDSAPlatform(log.platform)) {
        totalProblems += log.problemsSolved || 0;
      }
      if (isGitHubPlatform(log.platform)) {
        totalCommits += log.commitsCount || 0;
      }
    });

    setStats({
      hours: parseFloat((totalMins / 60).toFixed(1)),
      problems: totalProblems,
      commits: totalCommits,
    });
  };

  useEffect(() => {
    loadData();

    // Listen for storage updates
    window.addEventListener('storage-updated', loadData);
    return () => window.removeEventListener('storage-updated', loadData);
  }, []);

  // Calculate percentage helper (capped at 100)
  const getPercent = (value, goal) => {
    if (!goal) return 0;
    return Math.min(Math.round((value / goal) * 100), 100);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      
      {/* Coding Time Card */}
      <div className="glass-card rounded-xl p-5 glow-indigo transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coding Time</span>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1.5 mb-2">
          <span className="text-3xl font-bold text-white">{stats.hours}</span>
          <span className="text-xs text-slate-500">/ {goals.hours} hrs today</span>
        </div>
        <div className="w-full bg-slate-950/60 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${getPercent(stats.hours, goals.hours)}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500 font-medium">
          <span>Daily Goal Progress</span>
          <span className="text-indigo-400 font-semibold">{getPercent(stats.hours, goals.hours)}%</span>
        </div>
      </div>

      {/* Problems Solved Card */}
      <div className="glass-card rounded-xl p-5 glow-indigo transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Problems Solved</span>
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <Code className="w-4 h-4 text-purple-400" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1.5 mb-2">
          <span className="text-3xl font-bold text-white">{stats.problems}</span>
          <span className="text-xs text-slate-500">/ {goals.problems} problems</span>
        </div>
        <div className="w-full bg-slate-950/60 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-purple-500 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${getPercent(stats.problems, goals.problems)}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500 font-medium">
          <span>Daily Goal Progress</span>
          <span className="text-purple-400 font-semibold">{getPercent(stats.problems, goals.problems)}%</span>
        </div>
      </div>

      {/* Commits Made Card */}
      <div className="glass-card rounded-xl p-5 glow-emerald transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Commits Made</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <GitCommit className="w-4 h-4 text-emerald-400" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1.5 mb-2">
          <span className="text-3xl font-bold text-white">{stats.commits}</span>
          <span className="text-xs text-slate-500">/ {goals.commits} commits</span>
        </div>
        <div className="w-full bg-slate-950/60 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${getPercent(stats.commits, goals.commits)}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500 font-medium">
          <span>Daily Goal Progress</span>
          <span className="text-emerald-400 font-semibold">{getPercent(stats.commits, goals.commits)}%</span>
        </div>
      </div>

    </div>
  );
}
