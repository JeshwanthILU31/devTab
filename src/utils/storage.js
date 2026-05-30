// LocalStorage keys
const KEYS = {
  SETTINGS: 'devtab_settings',
  LINKS: 'devtab_links',
  LOGS: 'devtab_logs', // Deprecated, kept only for migration
  SESSIONS: 'devtab_sessions',
};

// Default settings using proper connection states and manual stats fields
const DEFAULT_SETTINGS = {
  github: { connected: false, username: '' },
  leetcode: { connected: false, username: '', acceptanceRate: '', ranking: '', streak: '' },
  codeforces: { connected: false, username: '', rating: '', maxRating: '', rank: '', ranking: '' },
  codechef: { connected: false, username: '', rating: '', stars: '', division: '', ranking: '' },
  dailyGoals: {
    hours: 3,
    problems: 2,
    commits: 5,
  },
};

// Default quick links
const DEFAULT_LINKS = [
  { id: '1', label: 'GitHub', url: 'https://github.com' },
  { id: '2', label: 'LeetCode', url: 'https://leetcode.com' },
  { id: '3', label: 'Codeforces', url: 'https://codeforces.com' },
  { id: '4', label: 'CodeChef', url: 'https://codechef.com' },
  { id: '5', label: 'StackOverflow', url: 'https://stackoverflow.com' },
  { id: '6', label: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
];

// Platform helpers
export const isDSAPlatform = (platform) => {
  return platform === 'LeetCode' || platform === 'Codeforces' || platform === 'CodeChef';
};

export const isGitHubPlatform = (platform) => {
  return platform === 'GitHub';
};

// Relative timestamp helper
export const getRelativeTimeString = (dateStr, createdAtStr) => {
  const now = new Date();
  const createdDate = createdAtStr ? new Date(createdAtStr) : null;
  
  const parts = dateStr.split('-');
  const logYear = parseInt(parts[0], 10);
  const logMonth = parseInt(parts[1], 10) - 1;
  const logDay = parseInt(parts[2], 10);
  const sessionDate = new Date(logYear, logMonth, logDay);
  
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const logDayDate = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate());
  
  const diffTime = todayDate - logDayDate;
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    if (createdDate && !isNaN(createdDate.getTime())) {
      const diffMs = now - createdDate;
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      
      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    }
    return 'today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else {
    return `${diffDays} days ago`;
  }
};

// Activity summary helper
export const getActivitySummary = (log) => {
  const platform = log.platform;
  const topic = log.topic ? log.topic.trim() : '';
  
  if (platform === 'GitHub') {
    const commits = log.commitsCount || 0;
    const target = topic || 'DevTab';
    if (commits > 0) {
      return `Pushed ${commits} commit${commits > 1 ? 's' : ''} to ${target}`;
    }
    return `Committed changes to ${target}`;
  }
  
  if (isDSAPlatform(platform)) {
    const easy = log.problemsSolvedEasy || 0;
    const medium = log.problemsSolvedMedium || 0;
    const hard = log.problemsSolvedHard || 0;
    const total = log.problemsSolved || (easy + medium + hard);
    
    if (total > 0) {
      const parts = [];
      if (easy > 0) parts.push({ count: easy, label: 'Easy' });
      if (medium > 0) parts.push({ count: medium, label: 'Medium' });
      if (hard > 0) parts.push({ count: hard, label: 'Hard' });
      
      if (parts.length === 1) {
        return `Solved ${parts[0].count} ${parts[0].label} problem${parts[0].count > 1 ? 's' : ''} on ${platform}`;
      } else {
        const breakDown = parts.map(p => `${p.count} ${p.label[0]}`).join(', ');
        return `Solved ${total} problems (${breakDown}) on ${platform}`;
      }
    }
    return `Practiced coding on ${platform}`;
  }
  
  // General / Study
  const target = topic || 'coding';
  return `Studied / worked on ${target}`;
};

// Seed storage if empty
export const initStorage = () => {
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem(KEYS.LINKS)) {
    localStorage.setItem(KEYS.LINKS, JSON.stringify(DEFAULT_LINKS));
  }
  
  // Setup sessions and migrate from old logs if they exist
  if (!localStorage.getItem(KEYS.SESSIONS)) {
    const oldLogs = localStorage.getItem(KEYS.LOGS);
    if (oldLogs) {
      try {
        localStorage.setItem(KEYS.SESSIONS, oldLogs);
      } catch (e) {
        localStorage.setItem(KEYS.SESSIONS, JSON.stringify([]));
      }
    } else {
      localStorage.setItem(KEYS.SESSIONS, JSON.stringify([]));
    }
  }
};

// Settings
export const getSettings = () => {
  initStorage();
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const settings = JSON.parse(raw);
    
    // Migration: If old string usernames exist, migrate them to structured connection states
    if (settings.githubUsername !== undefined) {
      const migrated = {
        github: { 
          connected: !!settings.githubUsername && settings.githubUsername !== 'octocat', 
          username: settings.githubUsername === 'octocat' ? '' : (settings.githubUsername || '') 
        },
        leetcode: { 
          connected: !!settings.leetcodeUsername && settings.leetcodeUsername !== 'lc_coder', 
          username: settings.leetcodeUsername === 'lc_coder' ? '' : (settings.leetcodeUsername || ''),
          acceptanceRate: '', ranking: '', streak: ''
        },
        codeforces: { 
          connected: !!settings.codeforcesUsername && settings.codeforcesUsername !== 'cf_master', 
          username: settings.codeforcesUsername === 'cf_master' ? '' : (settings.codeforcesUsername || ''),
          rating: '', maxRating: '', rank: '', ranking: ''
        },
        codechef: { 
          connected: !!settings.codechefUsername && settings.codechefUsername !== 'cc_expert', 
          username: settings.codechefUsername === 'cc_expert' ? '' : (settings.codechefUsername || ''),
          rating: '', stars: '', division: '', ranking: ''
        },
        dailyGoals: settings.dailyGoals || DEFAULT_SETTINGS.dailyGoals,
      };
      saveSettings(migrated);
      return migrated;
    }

    // Double check that all keys are present
    if (!settings.github || !settings.leetcode || !settings.codeforces || !settings.codechef) {
      return {
        ...DEFAULT_SETTINGS,
        ...settings
      };
    }

    // Ensure stats properties exist on connection schemas
    let needsSave = false;
    if (settings.leetcode && settings.leetcode.acceptanceRate === undefined) {
      settings.leetcode = { ...DEFAULT_SETTINGS.leetcode, ...settings.leetcode };
      needsSave = true;
    }
    if (settings.codeforces && settings.codeforces.rating === undefined) {
      settings.codeforces = { ...DEFAULT_SETTINGS.codeforces, ...settings.codeforces };
      needsSave = true;
    }
    if (settings.codechef && settings.codechef.rating === undefined) {
      settings.codechef = { ...DEFAULT_SETTINGS.codechef, ...settings.codechef };
      needsSave = true;
    }

    if (needsSave) {
      saveSettings(settings);
    }
    
    return settings;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
};

// Links
export const getLinks = () => {
  initStorage();
  try {
    return JSON.parse(localStorage.getItem(KEYS.LINKS)) || DEFAULT_LINKS;
  } catch (e) {
    return DEFAULT_LINKS;
  }
};

export const saveLinks = (links) => {
  localStorage.setItem(KEYS.LINKS, JSON.stringify(links));
};

// Sessions (Single Source of Truth)
export const getSessions = () => {
  initStorage();
  try {
    const sessions = JSON.parse(localStorage.getItem(KEYS.SESSIONS)) || [];
    // Sort sessions descending by date
    return sessions.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (e) {
    return [];
  }
};

export const saveSession = (session) => {
  const sessions = getSessions();
  const platform = session.platform;
  
  const baseSession = {
    id: session.id || Date.now().toString(),
    date: session.date,
    createdAt: session.createdAt || new Date().toISOString(),
    platform: session.platform,
    durationMinutes: parseInt(session.durationMinutes) || 0,
    topic: (session.topic || '').trim(),
    notes: (session.notes || '').trim(),
  };

  if (isDSAPlatform(platform)) {
    const easy = parseInt(session.problemsSolvedEasy) || 0;
    const medium = parseInt(session.problemsSolvedMedium) || 0;
    const hard = parseInt(session.problemsSolvedHard) || 0;
    
    baseSession.problemsSolvedEasy = easy;
    baseSession.problemsSolvedMedium = medium;
    baseSession.problemsSolvedHard = hard;
    baseSession.problemsSolved = easy + medium + hard;
  } else if (isGitHubPlatform(platform)) {
    baseSession.commitsCount = parseInt(session.commitsCount) || 0;
  }

  sessions.push(baseSession);
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  return baseSession;
};

export const deleteSession = (id) => {
  const sessions = getSessions();
  const updatedSessions = sessions.filter(session => session.id !== id);
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updatedSessions));
};

export const clearAllSessions = () => {
  localStorage.setItem(KEYS.SESSIONS, JSON.stringify([]));
};

// LeetCode Sync Cache
export const getLeetcodeCache = () => {
  try {
    const raw = localStorage.getItem('devtab_leetcode_cache');
    return raw ? JSON.parse(raw) : { lastSync: '', data: null };
  } catch (e) {
    return { lastSync: '', data: null };
  }
};

export const saveLeetcodeCache = (data) => {
  localStorage.setItem('devtab_leetcode_cache', JSON.stringify(data));
};

export const clearLeetcodeCache = () => {
  localStorage.removeItem('devtab_leetcode_cache');
};
