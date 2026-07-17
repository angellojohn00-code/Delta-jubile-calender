import React, { useState } from 'react';
import { Search, Bell, Sun, Moon, Sparkles, CheckCircle2, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    isDarkMode,
    setIsDarkMode,
    tasks,
    selectedDate,
    setSelectedDate,
    supabaseConfigured,
    supabaseError,
    setActiveTab,
    currentUser,
    logout
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);

  // Format current date nicely
  const formattedDate = new Date(selectedDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Notifications simulation
  const pendingTasks = tasks.filter((t) => !t.completed && t.date === selectedDate);
  const todaysAlerts = tasks.filter((t) => t.reminder && t.date === selectedDate);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200/30 dark:border-white/5 pb-5">
      {/* Date & Greeting */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-display font-bold tracking-tight text-gray-900 dark:text-white">
            Workspace Hub
          </h1>
          <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
            <Sparkles className="w-2.5 h-2.5" /> Premium SaaS
          </span>
          
          {/* Supabase Status Indicator Badges */}
          {supabaseConfigured ? (
            supabaseError ? (
              <button
                id="header-db-error-badge"
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-500 border border-red-500/20 hover:bg-red-500/25 transition-colors cursor-pointer"
                title={`Database Error: ${supabaseError}. Click to view details.`}
              >
                <Database className="w-2.5 h-2.5" /> Connection Error
              </button>
            ) : (
              <button
                id="header-db-connected-badge"
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                title="Connected to Supabase Cloud Database! Real-time syncing is active."
              >
                <Database className="w-2.5 h-2.5" /> Database Sync Active
              </button>
            )
          ) : (
            <button
              id="header-db-local-badge"
              onClick={() => setActiveTab('settings')}
              className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500/25 transition-colors cursor-pointer"
              title="Database credentials not configured. Tasks are saved in local offline storage. Click to setup."
            >
              <Database className="w-2.5 h-2.5" /> Local-Only Mode
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-1.5">
          <span>{formattedDate}</span>
          <span className="text-gray-300 dark:text-white/10">•</span>
          <span className="font-semibold text-[#4A7DFF] dark:text-blue-400">Hi, {currentUser?.name || 'Workspace User'}</span>
        </p>
      </div>

      {/* Controls & Profile */}
      <div className="flex items-center flex-wrap gap-3">
        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search tasks, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/50 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-gray-800 dark:text-gray-100"
          />
        </div>

        {/* Weather Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/40 dark:bg-black/20 border border-gray-200/30 dark:border-white/5 text-xs text-gray-600 dark:text-gray-300">
          <span className="animate-pulse block w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>72°F Partly Sunny</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2.5 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/40 dark:border-white/10 hover:bg-gray-100/50 dark:hover:bg-white/5 transition-all text-gray-600 dark:text-gray-300"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
        </button>

        {/* Notifications Button */}
        <div className="relative">
          <button
            id="notifications-toggle-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/40 dark:border-white/10 hover:bg-gray-100/50 dark:hover:bg-white/5 transition-all text-gray-600 dark:text-gray-300"
          >
            <Bell className="w-4 h-4" />
            {todaysAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
                {todaysAlerts.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
              <div
                id="notifications-dropdown"
                className="absolute right-0 mt-2.5 w-80 rounded-2xl glass-panel-light dark:glass-panel-dark border border-gray-200/50 dark:border-white/10 p-4 shadow-xl z-50 text-gray-800 dark:text-gray-100"
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100/40 dark:border-white/5">
                  <h4 className="text-xs font-semibold font-display">Alerts & Reminders</h4>
                  <span className="text-[10px] text-blue-500 font-medium">
                    {todaysAlerts.length} Today
                  </span>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {todaysAlerts.length === 0 ? (
                    <div className="text-center py-6">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500/40 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">No active alerts for today</p>
                    </div>
                  ) : (
                    todaysAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="p-2.5 rounded-lg bg-white/50 dark:bg-black/20 border border-gray-100/50 dark:border-white/5 hover:bg-white/80 dark:hover:bg-black/40 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <p className="text-xs font-medium truncate max-w-[170px]">{alert.title}</p>
                          <span className="text-[9px] font-mono text-gray-400 bg-gray-100 dark:bg-black/30 px-1.5 py-0.5 rounded">
                            {alert.startTime}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
                          {alert.location ? `📍 ${alert.location}` : 'No location specified'}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {pendingTasks.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-gray-100/40 dark:border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-gray-500">{pendingTasks.length} pending task(s) today</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User Profile */}
        <div 
          id="header-user-profile"
          onClick={() => {
            if (confirm('Do you want to log out of your workspace?')) {
              logout();
            }
          }}
          title="Click to Log Out of Workspace"
          className="flex items-center gap-2.5 pl-1.5 border-l border-gray-200/40 dark:border-white/10 cursor-pointer hover:opacity-80 transition-all"
        >
          <div className="relative">
            <img
              src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100"}
              alt="User profile"
              className="w-8 h-8 rounded-full border border-white/80 dark:border-white/10 object-cover shadow-inner"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#1E1E1E] rounded-full"></span>
          </div>
          <div className="hidden lg:block text-left">
            <h4 className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">
              {currentUser?.name || 'Workspace User'}
            </h4>
            <p className="text-[9px] text-gray-500 dark:text-gray-400 font-mono leading-none mt-0.5 truncate max-w-[130px]">
              {currentUser?.email || 'user@workspace.local'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
