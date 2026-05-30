import React, { useState, useEffect } from 'react';
import { ExternalLink, Bookmark } from 'lucide-react';
import { getLinks } from '../utils/storage';

export default function QuickLinks() {
  const [links, setLinks] = useState([]);

  const loadLinks = () => {
    setLinks(getLinks());
  };

  useEffect(() => {
    loadLinks();
    window.addEventListener('storage-updated', loadLinks);
    return () => window.removeEventListener('storage-updated', loadLinks);
  }, []);

  return (
    <div className="glass-panel rounded-xl p-5 border border-slate-800 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <Bookmark className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quick Dev Links</h3>
        </div>

        {links.length === 0 ? (
          <div className="text-xs text-slate-500 py-6 text-center">
            No quick links configured. Add some in the Admin panel!
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {links.map((link) => {
              // Extract domain for favicon or just use standard icon
              let hostname = '';
              try {
                hostname = new URL(link.url).hostname;
              } catch (e) {
                hostname = link.url;
              }

              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 hover:bg-indigo-600/10 border border-slate-850 hover:border-indigo-500/20 text-slate-300 hover:text-indigo-400 transition-all duration-200 group text-xs font-semibold overflow-hidden"
                >
                  <div className="flex items-center space-x-2 overflow-hidden mr-1">
                    <img 
                      src={`https://www.google.com/s2/favicons?sz=64&domain=${hostname}`} 
                      alt=""
                      onError={(e) => { e.target.style.display = 'none'; }}
                      className="w-4 h-4 rounded-sm flex-shrink-0"
                    />
                    <span className="truncate">{link.label}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </a>
              );
            })}
          </div>
        )}
      </div>
      
      <div className="mt-4 pt-3 border-t border-slate-900/60 text-[10px] text-slate-500 text-center">
        Configure resources in settings
      </div>
    </div>
  );
}
