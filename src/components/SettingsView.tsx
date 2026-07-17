import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Database, RefreshCw, Moon, Sun, AlertTriangle, Key, User, ToggleLeft, Volume2, Globe, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsView: React.FC = () => {
  const {
    isDarkMode,
    setIsDarkMode,
    tasks,
    supabaseConfigured,
    supabaseUrl,
    isDbLoading,
    supabaseError,
    fetchTasksFromSupabase,
    syncLocalTasksToSupabase,
    currentUser,
    logout
  } = useApp();

  const [soundAlarms, setSoundAlarms] = useState(true);
  const [locale, setLocale] = useState('en-US');
  const [customLocation, setCustomLocation] = useState('San Francisco, CA');

  const handleResetData = () => {
    if (confirm('Are you sure you want to restore the application back to initial demo dataset? This will clear customized edits.')) {
      localStorage.removeItem('premium_calendar_tasks');
      localStorage.removeItem('premium_calendar_goals');
      window.location.reload();
    }
  };

  const handleClearData = () => {
    if (confirm('Wipe ALL active data? This cannot be undone.')) {
      localStorage.setItem('premium_calendar_tasks', JSON.stringify([]));
      localStorage.setItem('premium_calendar_goals', JSON.stringify([]));
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card & Membership (Column 1) */}
        <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <img
              src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150"}
              alt="User profile"
              className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 object-cover shadow-lg"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-1 text-[9px] font-bold border-2 border-white dark:border-gray-800">
              PRO
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-display font-extrabold text-gray-900 dark:text-white">
              {currentUser?.name || 'Workspace User'}
            </h3>
            <p className="text-xs text-gray-500 font-mono break-all">{currentUser?.email || 'user@workspace.local'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white w-full shadow-md text-xs font-semibold">
            ✨ Premium Subscription Active
          </div>

          <div className="w-full border-t border-gray-200/40 dark:border-white/5 pt-4 text-left space-y-3">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Account Type:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">Developer License</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Cloud Projects:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">Unlimited</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Database Nodes:</span>
              <span className="font-semibold text-emerald-500">Healthy</span>
            </div>
          </div>

          {/* Log Out Button */}
          <div className="w-full pt-2 border-t border-gray-200/40 dark:border-white/5">
            <button
              id="settings-logout-btn"
              onClick={() => {
                if (confirm('Are you sure you want to log out of your workspace?')) {
                  logout();
                }
              }}
              className="w-full py-3 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white dark:bg-red-500/15 dark:hover:bg-red-600 dark:text-red-400 dark:hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              Log Out of Workspace
            </button>
          </div>
        </div>

        {/* Global Settings Panels (Columns 2 & 3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Preferences Panel */}
          <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-5">
            <h3 className="text-sm font-display font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-blue-500" /> Regional & App Preferences
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Default Location */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 font-medium mb-1.5">
                  Default Weather Location
                </label>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-xl bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-white/10 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Locale Selector */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 font-medium mb-1.5">
                  Calendar Locale Formatting
                </label>
                <select
                  value={locale}
                  onChange={(e) => setLocale(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-xl bg-white/40 dark:bg-black/20 border border-gray-200/50 dark:border-white/10 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
                >
                  <option value="en-US">🇺🇸 English (US)</option>
                  <option value="en-GB">🇬🇧 English (UK)</option>
                  <option value="es-ES">🇪🇸 Spanish (Spain)</option>
                  <option value="fr-FR">🇫🇷 French (France)</option>
                </select>
              </div>
            </div>

            {/* Toggle options */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/30 dark:bg-black/10 border border-gray-100/50 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-blue-500" />
                  <div>
                    <span className="block text-xs font-semibold">Enable Audio Sound Notifications</span>
                    <span className="block text-[10px] text-gray-400">Play clean alarm rings when alerts trigger</span>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={soundAlarms}
                    onChange={(e) => setSoundAlarms(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/30 dark:bg-black/10 border border-gray-100/50 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-500" />
                  <div>
                    <span className="block text-xs font-semibold">Real-time Cloud Node Backup</span>
                    <span className="block text-[10px] text-gray-400">Sync items instantaneously to local storage endpoints</span>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-500 font-bold px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Supabase Cloud Database Integration Panel */}
          <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-4">
            <h3 className="text-sm font-display font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-blue-500" /> Supabase Cloud Database Integration
            </h3>

            <div className="p-4 rounded-2xl bg-white/30 dark:bg-black/15 border border-gray-100/50 dark:border-white/5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Connection Status:</span>
                {supabaseConfigured ? (
                  <span className="text-[10px] bg-emerald-500/15 text-emerald-500 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Connected to Supabase
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-500/15 text-amber-500 font-bold px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                    ⚠️ Connection Pending
                  </span>
                )}
              </div>

              {supabaseConfigured && supabaseUrl && (
                <div className="text-xs text-gray-500 flex flex-col gap-1 border-t border-gray-200/20 dark:border-white/5 pt-3">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Target Endpoint:</span>
                  <span className="font-mono text-[10px] bg-white/20 dark:bg-black/25 p-2 rounded-xl text-gray-600 dark:text-gray-400 select-all overflow-x-auto whitespace-nowrap block">
                    {supabaseUrl}
                  </span>
                </div>
              )}

              {supabaseError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-1.5 font-mono">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Database Error:</span> {supabaseError}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs text-gray-500">
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">Where to add your secrets:</h4>
              <p className="leading-relaxed">
                To connect your database, navigate to the **Settings** menu / **Secrets** panel in the AI Studio platform interface and add these two keys:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><code className="font-mono bg-gray-100 dark:bg-black/30 px-1 py-0.5 rounded text-blue-500">SUPABASE_URL</code>: Set to your Supabase Project URL (found in Project Settings &rarr; API).</li>
                <li><code className="font-mono bg-gray-100 dark:bg-black/30 px-1 py-0.5 rounded text-blue-500">SUPABASE_ANON_KEY</code>: Set to your project's anon/public API key.</li>
              </ul>
              <p className="text-[10px] text-gray-400 italic">
                *Credentials are stored safely inside server-side environments and never exposed to the client side.
              </p>
            </div>

            {/* Sync trigger */}
            {supabaseConfigured && (
              <div className="pt-2">
                <button
                  onClick={async () => {
                    if (confirm("Sync your local tasks to your Supabase cloud database? This will insert all local items.")) {
                      await syncLocalTasksToSupabase();
                      alert("Sync completed! Check your Supabase console.");
                    }
                  }}
                  disabled={isDbLoading}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl bg-[#4A7DFF] hover:bg-blue-600 text-white shadow-md transition-all flex items-center gap-1.5 disabled:opacity-55 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isDbLoading ? 'animate-spin' : ''}`} />
                  {isDbLoading ? 'Synchronizing with Cloud...' : 'Upload Local Tasks to Supabase'}
                </button>
              </div>
            )}

            {/* SQL Snippet box */}
            <div className="space-y-2 pt-2 border-t border-gray-200/30 dark:border-white/5">
              <h4 className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-gray-400" /> Database Table Schema SQL
              </h4>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Run the following SQL snippet inside your Supabase **SQL Editor** tab to safely create the required <code>tasks</code> table and enable real-time replication:
              </p>
              <div className="relative">
                <pre className="text-[9px] font-mono bg-black/45 text-emerald-400 p-4 rounded-xl overflow-x-auto max-h-56 leading-normal select-all">
{`-- 1. Create tasks table if it doesn't exist
create table if not exists tasks (
  id text primary key,
  title text not null,
  description text,
  category text not null,
  date text not null,
  "startTime" text not null,
  "endTime" text not null,
  reminder boolean not null default false,
  priority text not null,
  repeat text not null,
  location text,
  attachments jsonb,
  completed boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id text -- Links tasks to authenticated Supabase user
);

-- 2. Safely add user_id column if the table already exists but lacks it
do $$
begin
  if not exists (
    select 1 
    from information_schema.columns 
    where table_name = 'tasks' and column_name = 'user_id'
  ) then
    alter table tasks add column user_id text;
  end if;
end $$;

-- 3. Safely add to supabase_realtime publication (only if not already added)
do $$
begin
  if not exists (
    select 1 
    from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table tasks;
  end if;
end $$;`}
                </pre>
              </div>
            </div>
          </div>

          {/* Core Database & Backup Controls */}
          <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-4">
            <h3 className="text-sm font-display font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-blue-500" /> Storage Diagnostics & Cleanse
            </h3>

            <p className="text-xs text-gray-500 leading-relaxed">
              Diagnostic controls to help you manage local storage cache caches. Recommended to restore demo files if testing layout variations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="reset-demo-data-btn"
                onClick={handleResetData}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-blue-500 hover:bg-blue-600 text-white shadow-md transition-all flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Restore Demo Files
              </button>

              <button
                id="clear-all-data-btn"
                onClick={handleClearData}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-red-200 hover:bg-red-500/10 hover:text-red-500 text-red-600 transition-all flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Wipe Diagnostics DB
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
