import React, { useState, useEffect } from 'react';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend, PieChart, Pie } from 'recharts';
import { TrendingUp, Clock, Code, Award, Trash2, Calendar, CheckSquare, Plus } from 'lucide-react';
import { getSessions, getSettings, deleteSession, isDSAPlatform, isGitHubPlatform, getRelativeTimeString, getActivitySummary } from '../utils/storage';

export default function Progress({ onOpenLogModal }) {
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [weeklyHoursData, setWeeklyHoursData] = useState([]);
  const [platformBreakdown, setPlatformBreakdown] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);

  // Aggregate stats: Total Hours, Total Problems Solved, Goal Success Rate
  const [summaryStats, setSummaryStats] = useState({ totalHours: 0, totalProblems: 0, goalsMetCount: 0 });

  const loadData = () => {
    const allLogs = getSessions();
    const currentSettings = getSettings();
    setLogs(allLogs);
    setSettings(currentSettings);
    setHistoryLogs(allLogs.slice(0, 10)); // Show latest 10 logs in table

    const dailyGoals = currentSettings.dailyGoals || { hours: 3, problems: 2 };

    // 1. Generate 7-day Weekly Productivity and Goal completion data
    const weekData = [];
    let totalMinsAllTime = 0;
    let totalProblemsAllTime = 0;
    let goalsMetDays = 0;

    // Generate dates for the last 7 days (ending today)
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      const dayLogs = allLogs.filter(log => log.date === dateStr);
      let dayMins = 0;
      let dayProblems = 0;

      dayLogs.forEach(log => {
        dayMins += log.durationMinutes || 0;
        if (isDSAPlatform(log.platform)) {
          dayProblems += log.problemsSolved || 0;
        }
      });

      const dayHours = parseFloat((dayMins / 60).toFixed(1));
      
      // Check if both goals met
      const metHours = dayHours >= dailyGoals.hours;
      const metProblems = dayProblems >= dailyGoals.problems;
      const metGoals = metHours && metProblems;
      if (metGoals) goalsMetDays++;

      weekData.push({
        name: dayName,
        date: dateStr,
        hours: dayHours,
        problems: dayProblems,
        targetHours: dailyGoals.hours,
        targetProblems: dailyGoals.problems,
      });
    }
    setWeeklyHoursData(weekData);

    // 2. Platform Problem breakdown
    const platforms = ['LeetCode', 'Codeforces', 'CodeChef'];
    const counts = {};
    platforms.forEach(p => counts[p] = 0);
    
    allLogs.forEach(log => {
      totalMinsAllTime += log.durationMinutes || 0;
      if (isDSAPlatform(log.platform)) {
        totalProblemsAllTime += log.problemsSolved || 0;
        if (counts[log.platform] !== undefined) {
          counts[log.platform] += log.problemsSolved || 0;
        }
      }
    });

    const pieData = Object.keys(counts)
      .map(key => ({ name: key, value: counts[key] }))
      .filter(item => item.value > 0);
    
    // Set fallback if empty
    if (pieData.length === 0) {
      pieData.push({ name: 'None Yet', value: 1 });
    }
    setPlatformBreakdown(pieData);

    // 3. Overall stats calculation
    setSummaryStats({
      totalHours: parseFloat((totalMinsAllTime / 60).toFixed(1)),
      totalProblems: totalProblemsAllTime,
      goalsMetCount: allLogs.reduce((acc, log) => {
        // Count how many days overall hit at least one goal
        // (For simplicity, calculate daily aggregate matches first)
        return acc; 
      }, 0) // We'll compute it simple: based on past 7 days streak
    });
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage-updated', loadData);
    return () => window.removeEventListener('storage-updated', loadData);
  }, []);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      deleteSession(id);
      window.dispatchEvent(new Event('storage-updated'));
    }
  };

  const COLORS = ['#818cf8', '#a78bfa', '#fbbf24', '#34d399', '#64748b'];

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <span>Analytics & Productivity Trends</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Review your coding frequency, problems solved, and weekly consistency trends.
        </p>
      </div>

      {/* Grid of Key Aggregates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-xl p-5 border border-slate-800 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Hours Logged</div>
            <div className="text-2xl font-black text-white mt-0.5">{summaryStats.totalHours} hrs</div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Solved (Logs)</div>
            <div className="text-2xl font-black text-white mt-0.5">{summaryStats.totalProblems} Problems</div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800 flex items-center space-x-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">Today's Goal Met?</div>
            <div className="text-2xl font-black text-white mt-0.5">
              {weeklyHoursData[weeklyHoursData.length - 1]?.hours >= (settings?.dailyGoals?.hours || 3) ? (
                <span className="text-emerald-400">Target Achieved</span>
              ) : (
                <span className="text-slate-400">In Progress</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Coding Hours Bar Chart */}
        <div className="lg:col-span-2 glass-panel rounded-xl p-5 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Weekly Coding Hours</h3>
            <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded">Past 7 Days</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHoursData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  labelStyle={{ fontSize: '11px', color: '#94a3b8' }}
                  itemStyle={{ fontSize: '12px', color: '#818cf8' }}
                />
                <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {weeklyHoursData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.hours >= entry.targetHours ? '#10b981' : '#6366f1'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center space-x-6 text-[10px] font-bold mt-2">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-3 h-1.5 rounded-sm bg-emerald-500" /> Goal Met
            </span>
            <span className="flex items-center gap-1 text-indigo-400">
              <span className="w-3 h-1.5 rounded-sm bg-indigo-600" /> Working Hours
            </span>
          </div>
        </div>

        {/* Problems Breakdown Pie Chart */}
        <div className="glass-panel rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Problems by Platform</h3>
            <div className="h-44 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {platformBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '11px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Pie Chart Legend */}
          <div className="space-y-1.5 text-xs pt-4 border-t border-slate-900/60">
            {platformBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  {item.name}
                </span>
                <span className="text-slate-200 font-bold">{item.value} solved</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Goal completion trend details */}
      <div className="glass-panel rounded-xl p-5 border border-slate-800">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Goal Comparison Trend</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyHoursData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                labelStyle={{ fontSize: '11px', color: '#94a3b8' }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
              <Line 
                type="monotone" 
                name="Coding Hours"
                dataKey="hours" 
                stroke="#6366f1" 
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line 
                type="monotone" 
                name="Hours Goal"
                dataKey="targetHours" 
                stroke="#f59e0b" 
                strokeDasharray="4 4"
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Session Logs History list - Modern Activity Feed */}
      <div className="glass-panel rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between bg-slate-950/20">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Recent Activity Feed</span>
          </h3>
          <span className="text-[10px] text-slate-500 font-semibold font-mono">Showing last 10 activities</span>
        </div>

        <div>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 border-t border-slate-900 bg-slate-900/10">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">No activity logged yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mb-6">
                Keep track of your consistency, solved problems, and GitHub commits by logging your coding sessions.
              </p>
              <button
                onClick={onOpenLogModal}
                className="flex items-center space-x-2 bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-600 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-indigo-500/10 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log First Session</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-900/60">
              {historyLogs.map((log) => {
                const tags = log.topic ? log.topic.split(',').map(t => t.trim()).filter(Boolean) : [];
                return (
                  <div key={log.id} className="hover:bg-slate-900/20 p-5 flex items-start justify-between gap-4 transition-colors">
                    
                    {/* Left details */}
                    <div className="flex items-start gap-4">
                      {/* Platform indicator badge */}
                      <div className="mt-0.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase ${
                          log.platform === 'GitHub' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          log.platform === 'LeetCode' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          log.platform === 'Codeforces' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          log.platform === 'CodeChef' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                          'bg-slate-800/60 text-slate-300 border border-slate-700/35'
                        }`}>
                          {log.platform}
                        </span>
                      </div>

                      {/* Content details */}
                      <div>
                        <h4 className="text-sm font-semibold text-white tracking-wide">
                          {getActivitySummary(log)}
                        </h4>
                        
                        {log.notes && (
                          <p className="text-xs text-slate-400 mt-1 pr-4 line-clamp-2 font-normal" title={log.notes}>
                            {log.notes}
                          </p>
                        )}
                        
                        {/* Tags list & Meta */}
                        <div className="flex flex-wrap items-center gap-2 mt-2.5">
                          {tags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800 text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                              {tag}
                            </span>
                          ))}
                          
                          {tags.length > 0 && <span className="text-[10px] text-slate-700">•</span>}
                          
                          <span className="text-[10px] text-slate-500 font-medium">
                            {getRelativeTimeString(log.date, log.createdAt)}
                          </span>
                          
                          <span className="text-[10px] text-slate-700">•</span>
                          
                          <span className="text-[10px] text-slate-500 font-medium">
                            {log.durationMinutes} mins
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right action */}
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800/40 transition-colors cursor-pointer"
                      title="Delete activity log"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
