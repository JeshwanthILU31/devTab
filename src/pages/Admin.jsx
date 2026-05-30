import React, { useState, useEffect } from 'react';
import { Settings, User, Target, Link2, AlertTriangle, Check, RefreshCw, Trash2, Plus } from 'lucide-react';
import { getSettings, saveSettings, getLinks, saveLinks } from '../utils/storage';

export default function Admin() {
  // Settings state
  const [github, setGithub] = useState('');
  
  const [leetcode, setLeetcode] = useState('');
  const [leetcodeAcceptance, setLeetcodeAcceptance] = useState('');
  const [leetcodeRanking, setLeetcodeRanking] = useState('');
  const [leetcodeStreak, setLeetcodeStreak] = useState('');

  const [codeforces, setCodeforces] = useState('');
  const [codeforcesRating, setCodeforcesRating] = useState('');
  const [codeforcesMaxRating, setCodeforcesMaxRating] = useState('');
  const [codeforcesRank, setCodeforcesRank] = useState('');
  const [codeforcesRanking, setCodeforcesRanking] = useState('');

  const [codechef, setCodechef] = useState('');
  const [codechefRating, setCodechefRating] = useState('');
  const [codechefStars, setCodechefStars] = useState('');
  const [codechefDivision, setCodechefDivision] = useState('');
  const [codechefRanking, setCodechefRanking] = useState('');

  const [goalHours, setGoalHours] = useState('');
  const [goalProblems, setGoalProblems] = useState('');
  const [goalCommits, setGoalCommits] = useState('');

  // Links state
  const [links, setLinks] = useState([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  // Feedback states
  const [saveStatus, setSaveStatus] = useState('');
  const [linkError, setLinkError] = useState('');

  useEffect(() => {
    const settings = getSettings();
    setGithub(settings.github?.username || '');
    
    setLeetcode(settings.leetcode?.username || '');
    setLeetcodeAcceptance(settings.leetcode?.acceptanceRate || '');
    setLeetcodeRanking(settings.leetcode?.ranking || '');
    setLeetcodeStreak(settings.leetcode?.streak || '');

    setCodeforces(settings.codeforces?.username || '');
    setCodeforcesRating(settings.codeforces?.rating || '');
    setCodeforcesMaxRating(settings.codeforces?.maxRating || '');
    setCodeforcesRank(settings.codeforces?.rank || '');
    setCodeforcesRanking(settings.codeforces?.ranking || '');

    setCodechef(settings.codechef?.username || '');
    setCodechefRating(settings.codechef?.rating || '');
    setCodechefStars(settings.codechef?.stars || '');
    setCodechefDivision(settings.codechef?.division || '');
    setCodechefRanking(settings.codechef?.ranking || '');

    const dailyGoals = settings.dailyGoals || { hours: 3, problems: 2, commits: 5 };
    setGoalHours(dailyGoals.hours.toString());
    setGoalProblems(dailyGoals.problems.toString());
    setGoalCommits(dailyGoals.commits.toString());

    setLinks(getLinks());
  }, []);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaveStatus('Saving...');

    const ghVal = github.trim();
    const lcVal = leetcode.trim();
    const cfVal = codeforces.trim();
    const ccVal = codechef.trim();

    const updatedSettings = {
      github: { connected: !!ghVal, username: ghVal },
      leetcode: { 
        connected: !!lcVal, 
        username: lcVal, 
        acceptanceRate: leetcodeAcceptance.trim(), 
        ranking: leetcodeRanking.trim(), 
        streak: leetcodeStreak.trim() 
      },
      codeforces: { 
        connected: !!cfVal, 
        username: cfVal, 
        rating: codeforcesRating.trim(), 
        maxRating: codeforcesMaxRating.trim(), 
        rank: codeforcesRank.trim(), 
        ranking: codeforcesRanking.trim() 
      },
      codechef: { 
        connected: !!ccVal, 
        username: ccVal, 
        rating: codechefRating.trim(), 
        stars: codechefStars.trim(), 
        division: codechefDivision.trim(), 
        ranking: codechefRanking.trim() 
      },
      dailyGoals: {
        hours: parseFloat(goalHours) || 3,
        problems: parseInt(goalProblems) || 0,
        commits: parseInt(goalCommits) || 0,
      },
    };

    saveSettings(updatedSettings);
    window.dispatchEvent(new Event('storage-updated'));
    
    setTimeout(() => {
      setSaveStatus('Settings Saved Successfully!');
      setTimeout(() => setSaveStatus(''), 3000);
    }, 500);
  };

  const handleAddLink = (e) => {
    e.preventDefault();
    setLinkError('');

    if (!newLinkLabel.trim() || !newLinkUrl.trim()) {
      setLinkError('Both label and URL are required.');
      return;
    }

    let url = newLinkUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      new URL(url);
    } catch (_) {
      setLinkError('Please enter a valid URL.');
      return;
    }

    const newLink = {
      id: Date.now().toString(),
      label: newLinkLabel.trim(),
      url: url,
    };

    const updatedLinks = [...links, newLink];
    setLinks(updatedLinks);
    saveLinks(updatedLinks);
    window.dispatchEvent(new Event('storage-updated'));

    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleDeleteLink = (id) => {
    const updatedLinks = links.filter((link) => link.id !== id);
    setLinks(updatedLinks);
    saveLinks(updatedLinks);
    window.dispatchEvent(new Event('storage-updated'));
  };

  const handleResetData = () => {
    if (window.confirm('WARNING: This will clear all logged sessions and reset configurations to default settings. Are you sure?')) {
      localStorage.clear();
      window.dispatchEvent(new Event('storage-updated'));
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <span>Admin Settings Workspace</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Customize your daily target goals, profile handles, and navigation quick links.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: General Profile & Goals form */}
        <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-5">
          
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-900">
            <User className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">User Handles & Accounts</h3>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            
            {/* GitHub Card */}
            <div className="p-3.5 bg-slate-950/40 border border-slate-900/60 rounded-xl space-y-2">
              <span className="block text-[10px] text-indigo-400 font-bold uppercase tracking-wider">GitHub Profile</span>
              <input
                type="text"
                placeholder="GitHub Username"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* LeetCode Card */}
            <div className="p-3.5 bg-slate-950/40 border border-slate-900/60 rounded-xl space-y-2">
              <span className="block text-[10px] text-amber-500 font-bold uppercase tracking-wider">LeetCode Profile</span>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="LeetCode Username"
                    value={leetcode}
                    onChange={(e) => setLeetcode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Acceptance % (e.g. 54.2)"
                  value={leetcodeAcceptance}
                  onChange={(e) => setLeetcodeAcceptance(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Global Rank (e.g. 102,400)"
                  value={leetcodeRanking}
                  onChange={(e) => setLeetcodeRanking(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Streak Days"
                    value={leetcodeStreak}
                    onChange={(e) => setLeetcodeStreak(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Codeforces Card */}
            <div className="p-3.5 bg-slate-950/40 border border-slate-900/60 rounded-xl space-y-2">
              <span className="block text-[10px] text-blue-450 font-bold uppercase tracking-wider">Codeforces Profile</span>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="CF Handle"
                  value={codeforces}
                  onChange={(e) => setCodeforces(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Rank/Title (e.g. Expert)"
                  value={codeforcesRank}
                  onChange={(e) => setCodeforcesRank(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Rating (e.g. 1650)"
                  value={codeforcesRating}
                  onChange={(e) => setCodeforcesRating(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Max Rating (e.g. 1710)"
                  value={codeforcesMaxRating}
                  onChange={(e) => setCodeforcesMaxRating(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Global Rank"
                    value={codeforcesRanking}
                    onChange={(e) => setCodeforcesRanking(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* CodeChef Card */}
            <div className="p-3.5 bg-slate-950/40 border border-slate-900/60 rounded-xl space-y-2">
              <span className="block text-[10px] text-purple-400 font-bold uppercase tracking-wider">CodeChef Profile</span>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="CodeChef Username"
                  value={codechef}
                  onChange={(e) => setCodechef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Stars (e.g. 3★)"
                  value={codechefStars}
                  onChange={(e) => setCodechefStars(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Rating (e.g. 1720)"
                  value={codechefRating}
                  onChange={(e) => setCodechefRating(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Division (e.g. Div 2)"
                  value={codechefDivision}
                  onChange={(e) => setCodechefDivision(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Global Rank"
                    value={codechefRanking}
                    onChange={(e) => setCodechefRanking(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Daily Goals Input Grid */}
            <div className="flex items-center space-x-2 pt-2 pb-1 border-b border-slate-900">
              <Target className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Daily Targets</h3>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  value={goalHours}
                  onChange={(e) => setGoalHours(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Problems</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={goalProblems}
                  onChange={(e) => setGoalProblems(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Commits</label>
                <input
                  type="number"
                  min="0"
                  max="1000"
                  value={goalCommits}
                  onChange={(e) => setGoalCommits(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
                  required
                />
              </div>
            </div>

            {/* Save Buttons & Feedback */}
            <div className="pt-2 flex items-center justify-between">
              {saveStatus ? (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                  <Check className="w-4 h-4" /> {saveStatus}
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Save Settings
              </button>
            </div>

          </form>

        </div>

        {/* Right Side: Quick Links Manager */}
        <div className="glass-panel rounded-xl p-5 border border-slate-800 space-y-5">
          
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-900">
            <Link2 className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Quick Link Shortcuts</h3>
          </div>

          {/* Form to Add Link */}
          <form onSubmit={handleAddLink} className="space-y-3 p-3 bg-slate-950/40 rounded-lg border border-slate-900">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Add Quick Link</div>
            
            {linkError && (
              <div className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1.5 rounded">
                {linkError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Title (e.g. ChatGPT)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="URL (e.g. chatgpt.com)"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-1 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 hover:text-white border border-indigo-500/20 text-xs font-semibold py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Shortcut</span>
            </button>
          </form>

          {/* List of Current Links */}
          <div className="space-y-2">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Active Shortcuts</div>
            
            {links.length === 0 ? (
              <div className="text-xs text-slate-600 py-3 text-center">No links configured.</div>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {links.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-900 text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-semibold text-white">{link.label}</span>
                      <span className="block text-[10px] text-slate-500 truncate">{link.url}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteLink(link.id)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Reset Options */}
      <div className="glass-panel rounded-xl p-5 border border-slate-800/80 bg-red-500/[0.02]">
        <div className="flex items-center space-x-2 text-red-400 mb-3">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider">Developer Diagnostics & Clean-up</h3>
        </div>
        <p className="text-xs text-slate-400 max-w-2xl mb-4">
          Resetting will flush all localStorage values, including settings, handles, shortcuts, and logged historical sessions. 
          Use this if you wish to clear mock/dummy data and start logging your productivity logs from scratch.
        </p>
        <button
          onClick={handleResetData}
          className="flex items-center space-x-1 bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 hover:border-red-500/40 text-red-400 text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset All Workspace Data</span>
        </button>
      </div>

    </div>
  );
}
