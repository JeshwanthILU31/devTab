import React, { useState, useEffect } from 'react';
import { Target, CalendarDays, Award } from 'lucide-react';
import { getSessions, getSettings, isDSAPlatform } from '../utils/storage';

export default function GoalsProgress() {
  const [weeklyStats, setWeeklyStats] = useState({ hours: 0, problems: 0, activeDays: 0 });
  const [targets, setTargets] = useState({ weeklyHours: 15, weeklyProblems: 10 });

  const loadData = () => {
    const settings = getSettings();
    const logs = getSessions();

    // Default weekly targets calculated from daily goals * 5 (assuming 5 active days)
    const dailyGoals = settings.dailyGoals || { hours: 3, problems: 2 };
    const targetHours = dailyGoals.hours * 5;
    const targetProblems = dailyGoals.problems * 5;
    
    setTargets({
      weeklyHours: targetHours,
      weeklyProblems: targetProblems,
    });

    // Calculate last 7 days aggregates (including today)
    const today = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);

    const last7DaysLogs = logs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= oneWeekAgo && logDate <= today;
    });

    let totalMins = 0;
    let totalProblems = 0;
    const activeDaysSet = new Set();

    last7DaysLogs.forEach(log => {
      totalMins += log.durationMinutes || 0;
      if (isDSAPlatform(log.platform)) {
        totalProblems += log.problemsSolved || 0;
      }
      activeDaysSet.add(log.date);
    });

    setWeeklyStats({
      hours: parseFloat((totalMins / 60).toFixed(1)),
      problems: totalProblems,
      activeDays: activeDaysSet.size,
    });
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage-updated', loadData);
    return () => window.removeEventListener('storage-updated', loadData);
  }, []);

  const getPercent = (value, target) => {
    if (!target) return 0;
    return Math.min(Math.round((value / target) * 100), 100);
  };

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800">
      <div className="flex items-center space-x-2 mb-5">
        <Target className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Weekly Goals & Consistency</h3>
      </div>

      <div className="space-y-4">
        
        {/* Weekly Hours progress */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">Weekly Coding Hours</span>
            <span className="text-slate-200 font-semibold">{weeklyStats.hours} / {targets.weeklyHours} hrs</span>
          </div>
          <div className="w-full bg-slate-950/60 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-indigo-500 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${getPercent(weeklyStats.hours, targets.weeklyHours)}%` }}
            />
          </div>
          <div className="flex justify-end text-[10px] text-slate-500 mt-1 font-semibold">
            {getPercent(weeklyStats.hours, targets.weeklyHours)}% of target met
          </div>
        </div>

        {/* Weekly Problems solved progress */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">Weekly Problems Target</span>
            <span className="text-slate-200 font-semibold">{weeklyStats.problems} / {targets.weeklyProblems} solved</span>
          </div>
          <div className="w-full bg-slate-950/60 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-purple-500 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${getPercent(weeklyStats.problems, targets.weeklyProblems)}%` }}
            />
          </div>
          <div className="flex justify-end text-[10px] text-slate-500 mt-1 font-semibold">
            {getPercent(weeklyStats.problems, targets.weeklyProblems)}% of target met
          </div>
        </div>

        {/* Consistency progress */}
        <div className="pt-2 border-t border-slate-900/60 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <CalendarDays className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Weekly Consistency</span>
          </div>
          <div className="flex items-center space-x-1.5 font-bold text-emerald-400">
            <span>{weeklyStats.activeDays} / 7 Days Active</span>
            {weeklyStats.activeDays >= 5 && <Award className="w-4 h-4" />}
          </div>
        </div>

      </div>
    </div>
  );
}
