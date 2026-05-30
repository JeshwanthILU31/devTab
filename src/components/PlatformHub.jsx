import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GitHubCalendar } from 'react-github-calendar';
import { GitBranch, Clock, Users, ExternalLink, ShieldAlert, CheckCircle, PlusCircle, RotateCw, Code } from 'lucide-react';
import { getSettings, getSessions, getLeetcodeCache, saveLeetcodeCache } from '../utils/storage';

export default function PlatformHub() {
  const [activeTab, setActiveTab] = useState('GitHub');
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);

  const loadData = () => {
    setSettings(getSettings());
    setLogs(getSessions());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage-updated', loadData);
    return () => window.removeEventListener('storage-updated', loadData);
  }, []);

  if (!settings) return null;

  const tabs = ['GitHub', 'LeetCode', 'Codeforces', 'CodeChef'];
  
  const getPlatformState = (tab) => {
    switch (tab) {
      case 'GitHub': return settings.github;
      case 'LeetCode': return settings.leetcode;
      case 'Codeforces': return settings.codeforces;
      case 'CodeChef': return settings.codechef;
      default: return { connected: false, username: '' };
    }
  };

  return (
    <div className="glass-panel rounded-xl border border-slate-800 flex flex-col h-full min-w-0 shadow-lg hover:border-slate-700/60 transition-colors duration-300">
      
      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-900 bg-slate-950/40 p-2 gap-1 rounded-t-xl">
        {tabs.map((tab) => {
          const state = getPlatformState(tab);
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 md:flex-initial px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <span>{tab}</span>
              {state.connected && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="p-5 flex-grow min-w-0">
        <div className="animate-in fade-in duration-200">
          {activeTab === 'GitHub' && (
            !settings.github.connected || !settings.github.username ? (
              <EmptyState platform="GitHub" />
            ) : (
              <GitHubView username={settings.github.username} logs={logs} />
            )
          )}
          {activeTab === 'LeetCode' && (
            <LeetCodeApiView settings={settings.leetcode} />
          )}
          {activeTab === 'Codeforces' && (
            !settings.codeforces.connected || !settings.codeforces.username ? (
              <EmptyState platform="Codeforces" />
            ) : (
              <CodeforcesPremiumView settings={settings.codeforces} logs={logs} />
            )
          )}
          {activeTab === 'CodeChef' && (
            !settings.codechef.connected || !settings.codechef.username ? (
              <EmptyState platform="CodeChef" />
            ) : (
              <CodeChefPremiumView settings={settings.codechef} logs={logs} />
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* Empty State Component */
function EmptyState({ platform }) {
  const getOnboardingTip = () => {
    switch (platform) {
      case 'GitHub':
        return 'Connecting GitHub integrates your real contribution calendar graph to track daily commits and repository activity in real-time.';
      case 'Codeforces':
        return 'Monitor your competitive programming training sessions. Connecting Codeforces lets you view session summaries, hours logged, and jump directly to your contests page.';
      case 'CodeChef':
        return 'Organize your CodeChef practice consistency. Connecting your handle helps group your logs, track problem counts, and verify your development targets.';
      default:
        return '';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center max-w-md mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
        <ShieldAlert className="w-6 h-6 text-slate-400" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-white uppercase tracking-wider">{platform} Account Not Connected</h4>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
          {getOnboardingTip()}
        </p>
      </div>

      {/* Onboarding tips checklist */}
      <div className="w-full bg-slate-950/40 border border-slate-900/60 rounded-lg p-3 text-left space-y-2 text-[10px]">
        <div className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-1">Setup Guidance</div>
        <div className="flex items-start gap-2 text-slate-400">
          <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <span>Go to the Admin Panel to configure your public `{platform}` username.</span>
        </div>
        <div className="flex items-start gap-2 text-slate-400">
          <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <span>Save your connection parameters. No external API logins are required.</span>
        </div>
        <div className="flex items-start gap-2 text-slate-400">
          <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <span>Log session practice minutes manually to see metrics grow honestly.</span>
        </div>
      </div>

      <Link
        to="/admin"
        className="inline-flex items-center space-x-1.5 bg-indigo-650/15 hover:bg-indigo-650/30 text-indigo-400 border border-indigo-500/25 hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Connect {platform} Profile</span>
      </Link>
    </div>
  );
}

/* 1. GitHub View (Mostly Unchanged) */
function GitHubView({ username, logs }) {
  const githubLogs = logs.filter(log => log.platform === 'GitHub');
  const totalCommits = githubLogs.reduce((acc, log) => acc + (log.commitsCount || 0), 0);
  const totalHours = parseFloat((githubLogs.reduce((acc, log) => acc + (log.durationMinutes || 0), 0) / 60).toFixed(1));
  const totalSessions = githubLogs.length;

  const calendarTheme = {
    light: ['#1e293b', '#6366f1'],
    dark: ['#1e293b', '#22c55e', '#16a34a', '#15803d', '#166534'],
  };

  return (
    <div className="space-y-4">
      {/* Real Github calendar widget */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 overflow-x-auto">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Real Contributions Calendar
          </h4>
          <a 
            href={`https://github.com/${username}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 group"
          >
            <span>github.com/{username}</span>
            <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
        <div className="min-w-[600px] flex justify-center">
          <GitHubCalendar 
            username={username}
            colorScheme="dark"
            theme={calendarTheme}
            blockSize={10}
            blockMargin={3}
            fontSize={11}
          />
        </div>
      </div>

      {/* GitHub real logged stats cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-3 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase font-bold">Logged Commits</div>
            <div className="text-sm font-bold text-white">{totalCommits}</div>
          </div>
        </div>

        <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-3 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase font-bold">Logged Time</div>
            <div className="text-sm font-bold text-white">{totalHours} hrs</div>
          </div>
        </div>

        <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-3 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase font-bold">Sessions Logged</div>
            <div className="text-sm font-bold text-white">{totalSessions}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. LeetCode Real-time API Fetch View */
function LeetCodeApiView({ settings }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState('');

  const username = settings?.username;

  const loadFromCache = () => {
    const cache = getLeetcodeCache();
    if (cache && cache.data && cache.username === username) {
      setData(cache.data);
      setLastSync(cache.lastSync);
      return true;
    }
    return false;
  };

  const fetchLeetCodeData = async (force = false) => {
    if (!username) return;

    // Check cache first if not forced
    if (!force) {
      const hasCache = loadFromCache();
      if (hasCache) return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${username}`);
      if (!response.ok) {
        throw new Error('Failed to fetch from LeetCode API');
      }
      const resData = await response.json();
      
      // If the scraper returns errors or matchedUser matches null
      if ((resData.errors && resData.errors.length > 0) || resData.matchedUser === null) {
        throw new Error('User does not exist');
      }

      // Compute acceptance rate
      const acSub = resData.matchedUserStats?.acSubmissionNum?.find(x => x.difficulty === 'All')?.submissions || 0;
      const totalSub = resData.matchedUserStats?.totalSubmissionNum?.find(x => x.difficulty === 'All')?.submissions || 1;
      const acceptanceRate = ((acSub / totalSub) * 100).toFixed(1);

      const parsedData = {
        totalSolved: resData.totalSolved || 0,
        easySolved: resData.easySolved || 0,
        mediumSolved: resData.mediumSolved || 0,
        hardSolved: resData.hardSolved || 0,
        ranking: resData.ranking || 0,
        acceptanceRate: `${acceptanceRate}%`,
        contributionPoint: resData.contributionPoint || 0,
      };

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const cacheObj = {
        username,
        lastSync: timeStr,
        data: parsedData,
      };

      saveLeetcodeCache(cacheObj);
      setData(parsedData);
      setLastSync(timeStr);
    } catch (err) {
      setError('Unable to fetch LeetCode data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeetCodeData();
  }, [username]);

  // Onboarding state
  if (!username) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center max-w-md mx-auto space-y-4 animate-in fade-in duration-300">
        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
          <Code className="w-6 h-6 text-slate-400" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Connect your LeetCode account</h4>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Configure your LeetCode username in the Admin panel to pull your verified coding progress, solved difficulties, and global standing in real-time.
          </p>
        </div>
        <Link
          to="/admin"
          className="inline-flex items-center space-x-1.5 bg-indigo-650/15 hover:bg-indigo-650/30 text-indigo-400 border border-indigo-500/25 hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Connect LeetCode Profile</span>
        </Link>
      </div>
    );
  }

  // Loading state (only show when no cache is displayed)
  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-3">
        <RotateCw className="w-7 h-7 text-indigo-400 animate-spin" />
        <span className="text-xs text-slate-400 font-medium">Fetching real-time LeetCode profile...</span>
      </div>
    );
  }

  // Error state
  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center max-w-md mx-auto space-y-4 animate-in fade-in duration-200">
        <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shadow-inner">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Unable to fetch LeetCode data</h4>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            We couldn't retrieve statistics for <strong className="text-indigo-400">@{username}</strong>. Please check your internet connection or verify the username in Admin settings.
          </p>
        </div>
        <button
          onClick={() => fetchLeetCodeData(true)}
          className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const leetData = data || {
    totalSolved: 0,
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    ranking: 0,
    acceptanceRate: '--%',
    contributionPoint: 0,
  };

  const total = leetData.totalSolved;

  const leetStats = [
    { label: 'Acceptance Rate', value: leetData.acceptanceRate },
    { label: 'Username', value: `@${username}` },
    { label: 'Global Ranking', value: leetData.ranking ? `#${leetData.ranking.toLocaleString()}` : '--' },
    { 
      label: 'Sync Status', 
      value: (
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
          <span className="text-[10px] text-slate-400 font-medium">
            {loading ? 'Syncing...' : `Synced: ${lastSync}`}
          </span>
          {!loading && (
            <button 
              onClick={() => fetchLeetCodeData(true)} 
              title="Sync LeetCode stats"
              className="text-slate-500 hover:text-indigo-400 transition-colors p-0.5 rounded cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
      
      {/* LEFT SIDE (Col Span 7) */}
      <div className="md:col-span-7 flex flex-col justify-between pr-0 md:pr-4">
        <div>
          {/* Identity */}
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-500 font-mono text-sm font-black shadow-inner select-none">
              L
            </div>
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider block">LeetCode Workspace</span>
              <span className="text-[10px] text-slate-550 mt-[-1px] block">Official API Sync</span>
            </div>
          </div>

          {/* Solved Stats */}
          <div className="space-y-1 my-4">
            <div className="text-5xl font-black text-white tracking-tight flex items-baseline gap-1">
              <span>{total}</span>
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Solved (Real-Time)</div>
          </div>
        </div>

        {/* Segmented Progress Bars (Linear-style) */}
        <div className="space-y-2.5 pt-4 border-t border-slate-900/60 max-w-sm">
          {/* Proportional Segmented bar */}
          <div className="w-full bg-slate-950/60 rounded-full h-1.5 flex overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-l-full" style={{ width: `${total ? (leetData.easySolved / total) * 100 : 0}%` }} />
            <div className="bg-amber-500 h-full" style={{ width: `${total ? (leetData.mediumSolved / total) * 100 : 0}%` }} />
            <div className="bg-red-500 h-full rounded-r-full" style={{ width: `${total ? (leetData.hardSolved / total) * 100 : 0}%` }} />
          </div>

          {/* Individual Stats Row */}
          <div className="grid grid-cols-3 gap-2.5 text-[10px] font-semibold text-slate-400 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 block" />
              <span>Easy: <strong className="text-slate-200">{leetData.easySolved}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 block" />
              <span>Med: <strong className="text-slate-200">{leetData.mediumSolved}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-red-500 block" />
              <span>Hard: <strong className="text-slate-200">{leetData.hardSolved}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE (Col Span 5) */}
      <div className="md:col-span-5 flex flex-col justify-between bg-slate-950/20 border border-slate-900/60 rounded-xl p-4.5 space-y-4 hover:border-slate-800 transition-colors">
        
        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
          {leetStats.map((stat) => (
            <div key={stat.label} className="group-hover:translate-x-0.5 transition-transform duration-200">
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest font-bold">{stat.label}</span>
              <div className="text-xs font-bold text-white mt-0.5 block">{stat.value || '--'}</div>
            </div>
          ))}
        </div>

        {/* Profile Link Button */}
        <a 
          href={`https://leetcode.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center space-x-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white py-2 rounded-lg text-xs font-bold transition-all duration-200 group cursor-pointer"
        >
          <span>Open LeetCode Profile</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </a>
      </div>

    </div>
  );
}

/* Premium Layout for Coding Platforms (Codeforces, CodeChef) */
function PlatformPremiumView({ platformName, username, profileUrl, stats, easy, medium, hard, totalSolved }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
      
      {/* LEFT SECTION (Col Span 7) */}
      <div className="md:col-span-7 flex flex-col justify-between pr-0 md:pr-4">
        <div>
          {/* Identity */}
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 font-mono text-sm font-black shadow-inner select-none">
              {platformName[0]}
            </div>
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider block">{platformName} Workspace</span>
              <span className="text-[10px] text-slate-500 mt-[-1px] block">@{username}</span>
            </div>
          </div>

          {/* Solved Stats */}
          <div className="space-y-1 my-4">
            <div className="text-5xl font-black text-white tracking-tight flex items-baseline gap-1">
              <span>{totalSolved}</span>
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Problems Solved (Logged)</div>
          </div>
        </div>

        {/* Segmented Progress Bars (Linear-style) */}
        <div className="space-y-2.5 pt-4 border-t border-slate-900/60 max-w-sm">
          {/* Proportional Segmented bar */}
          <div className="w-full bg-slate-950/60 rounded-full h-1.5 flex overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-l-full" style={{ width: `${totalSolved ? (easy / totalSolved) * 100 : 0}%` }} />
            <div className="bg-amber-500 h-full" style={{ width: `${totalSolved ? (medium / totalSolved) * 100 : 0}%` }} />
            <div className="bg-red-500 h-full rounded-r-full" style={{ width: `${totalSolved ? (hard / totalSolved) * 100 : 0}%` }} />
          </div>

          {/* Individual Stats Row */}
          <div className="grid grid-cols-3 gap-2.5 text-[10px] font-semibold text-slate-400 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 block" />
              <span>Easy: <strong className="text-slate-200">{easy}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 block" />
              <span>Med: <strong className="text-slate-200">{medium}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-red-500 block" />
              <span>Hard: <strong className="text-slate-200">{hard}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SECTION (Col Span 5) */}
      <div className="md:col-span-5 flex flex-col justify-between bg-slate-950/20 border border-slate-900/60 rounded-xl p-4.5 space-y-4 hover:border-slate-800 transition-colors">
        
        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
          {stats.map((stat) => (
            <div key={stat.label} className="group-hover:translate-x-0.5 transition-transform duration-200">
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest font-bold">{stat.label}</span>
              <span className="text-xs font-bold text-white mt-0.5 block">{stat.value || '--'}</span>
            </div>
          ))}
        </div>

        {/* Profile Link Button */}
        <a 
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center space-x-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white py-2 rounded-lg text-xs font-bold transition-all duration-200 group cursor-pointer"
        >
          <span>Open Public Profile</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </a>
      </div>

    </div>
  );
}

/* 3. Codeforces View */
function CodeforcesPremiumView({ settings, logs }) {
  const cfLogs = logs.filter(log => log.platform === 'Codeforces');
  const easy = cfLogs.reduce((acc, log) => acc + (log.problemsSolvedEasy || 0), 0);
  const medium = cfLogs.reduce((acc, log) => acc + (log.problemsSolvedMedium || 0), 0);
  const hard = cfLogs.reduce((acc, log) => acc + (log.problemsSolvedHard || 0), 0);
  const totalSolved = easy + medium + hard;

  const stats = [
    { label: 'Contest Rating', value: settings.rating },
    { label: 'Max Rating', value: settings.maxRating },
    { label: 'Current Rank', value: settings.rank },
    { label: 'Global Standing', value: settings.ranking ? `#${settings.ranking}` : '' },
  ];

  return (
    <PlatformPremiumView 
      platformName="Codeforces"
      username={settings.username}
      profileUrl={`https://codeforces.com/profile/${settings.username}`}
      stats={stats}
      easy={easy}
      medium={medium}
      hard={hard}
      totalSolved={totalSolved}
    />
  );
}

/* 4. CodeChef View */
function CodeChefPremiumView({ settings, logs }) {
  const ccLogs = logs.filter(log => log.platform === 'CodeChef');
  const easy = ccLogs.reduce((acc, log) => acc + (log.problemsSolvedEasy || 0), 0);
  const medium = ccLogs.reduce((acc, log) => acc + (log.problemsSolvedMedium || 0), 0);
  const hard = ccLogs.reduce((acc, log) => acc + (log.problemsSolvedHard || 0), 0);
  const totalSolved = easy + medium + hard;

  const stats = [
    { label: 'Platform Rating', value: settings.rating },
    { label: 'Star Tier', value: settings.stars },
    { label: 'Division', value: settings.division },
    { label: 'Global Ranking', value: settings.ranking ? `#${settings.ranking}` : '' },
  ];

  return (
    <PlatformPremiumView 
      platformName="CodeChef"
      username={settings.username}
      profileUrl={`https://www.codechef.com/users/${settings.username}`}
      stats={stats}
      easy={easy}
      medium={medium}
      hard={hard}
      totalSolved={totalSolved}
    />
  );
}
