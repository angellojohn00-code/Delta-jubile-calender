import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Calendar,
  CheckSquare,
  BarChart2,
  Settings,
  Plus,
  Flame,
  Award,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Clock,
  Compass,
  Trophy,
  AlertTriangle,
  Database
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { CalendarView } from './components/CalendarView';
import { DailyView } from './components/DailyView';
import { TasksView } from './components/TasksView';
import { YearView } from './components/YearView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { AddTaskModal } from './components/AddTaskModal';
import { LoginView } from './components/LoginView';
import { Task } from './types';

function DashboardContent() {
  const {
    activeTab,
    setActiveTab,
    tasks,
    selectedDate,
    setSelectedDate,
    toggleTaskComplete,
    isAddModalOpen,
    setIsAddModalOpen,
    isDarkMode,
    supabaseError,
    supabaseConfigured,
    currentUser,
    logout
  } = useApp();

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  if (!currentUser) {
    return <LoginView />;
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingTask(null);
    setIsAddModalOpen(false);
  };

  // Switch tabs
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeDashboardView onEditTask={handleEditTask} />;
      case 'calendar':
        return <CalendarView />;
      case 'tasks':
        return <TasksView onEditTask={handleEditTask} />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <HomeDashboardView onEditTask={handleEditTask} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#ECECEC] dark:bg-[#111111] transition-colors duration-300 p-3 sm:p-5 flex gap-4 md:gap-5">
      {/* 1. Left Sidebar Navigation */}
      <aside className="hidden md:flex w-24 h-[calc(100vh-40px)] flex-col items-center justify-between py-8 bg-white/45 dark:bg-white/5 backdrop-blur-2xl border border-white/40 dark:border-white/5 rounded-[32px] shadow-2xl sticky top-5 shrink-0">
        <div className="flex flex-col items-center gap-8">
          {/* Top Brand Icon */}
          <div className="w-13 h-13 bg-[#4A7DFF] dark:bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Calendar className="w-6 h-6 text-white" />
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-5">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'calendar', label: 'Calendar', icon: Calendar },
              { id: 'tasks', label: 'Tasks', icon: CheckSquare },
              { id: 'analytics', label: 'Analytics', icon: BarChart2 },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`p-3.5 rounded-2xl transition-all shadow-sm cursor-pointer relative group ${
                    isActive
                      ? 'bg-white text-[#4A7DFF] dark:bg-black/40 dark:text-blue-400'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-white/20 dark:hover:bg-white/5'
                  }`}
                  title={item.label}
                >
                  <IconComponent className="w-5.5 h-5.5" />
                  {/* Visual Left Accent Dot */}
                  {isActive && (
                    <span className="absolute left-[-2px] top-1/2 -translate-y-1/2 w-1.5 h-5 bg-blue-500 rounded-r-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile Avatar & Logout */}
        <div className="flex flex-col items-center gap-3">
          <div 
            id="sidebar-user-avatar"
            className="relative group cursor-pointer"
            onClick={() => {
              if (window.confirm('Do you want to log out of your workspace?')) {
                logout();
              }
            }}
            title={`Logged in as ${currentUser?.name || currentUser?.email}. Click to Log Out.`}
          >
            <img
              src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100"}
              alt="User Profile"
              className="w-11 h-11 rounded-full border border-white dark:border-white/10 object-cover shadow-sm group-hover:opacity-85 transition-opacity"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#1E1E1E] rounded-full"></span>
          </div>
        </div>
      </aside>

      {/* 2. Main Dashboard Panel Viewport */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Top Header Controls Block */}
        <Header />

        {/* Real-time Cloud Database Sync Alert / Info Banners */}
        {supabaseConfigured ? (
          supabaseError ? (
            <div className="p-4.5 rounded-[24px] bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-sm">Supabase Sync Blocked (Database Error)</p>
                  <p className="leading-relaxed opacity-90 max-w-2xl">
                    The server failed to save your task: <code className="font-mono bg-red-500/5 px-1 py-0.5 rounded text-red-600 dark:text-red-300">{supabaseError}</code>. 
                    This usually happens if your Supabase database does not have the required <code className="font-mono bg-red-500/5 px-1 py-0.5 rounded text-red-600 dark:text-red-300">tasks</code> table yet.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('settings')}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer self-start sm:self-center"
              >
                Copy SQL Table Script
              </button>
            </div>
          ) : (
            <div className="p-4.5 rounded-[24px] bg-blue-500/5 border border-[#4A7DFF]/20 text-blue-700 dark:text-blue-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 shrink-0 text-[#4A7DFF] mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-sm">Supabase Cloud Sync Active</p>
                  <p className="leading-relaxed opacity-90 max-w-2xl">
                    Your workspace is connected to Supabase! Newly created or updated tasks are saved to the cloud database in real-time. If you have older tasks that were created before connecting, click the migrate button to upload them.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('settings')}
                className="px-4 py-2 bg-[#4A7DFF] hover:bg-blue-600 text-white rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer self-start sm:self-center"
              >
                Migrate Old Tasks
              </button>
            </div>
          )
        ) : (
          <div className="p-4.5 rounded-[24px] bg-amber-500/5 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-sm">Local Storage Offline Mode</p>
                <p className="leading-relaxed opacity-90 max-w-2xl">
                  You are currently saving tasks to your browser's local cache. To sync across devices and access a persistent cloud database, configure your Supabase secrets in AI Studio settings.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer self-start sm:self-center"
            >
              Configure Secrets
            </button>
          </div>
        )}

        {/* Dynamic Inner Panel Body */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-6 pr-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Action Button for Mobile screens */}
      <button
        id="mobile-fab-add-task"
        onClick={() => setIsAddModalOpen(true)}
        className="md:hidden fixed bottom-18 right-5 z-40 w-13 h-13 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 transition-all scale-100 active:scale-95"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Mobile Sticky Bottom Tab Navigator */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/70 dark:bg-black/60 backdrop-blur-xl border-t border-gray-200/40 dark:border-white/5 h-14 flex items-center justify-around px-4">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'calendar', label: 'Calendar', icon: Calendar },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare },
          { id: 'analytics', label: 'Analytics', icon: BarChart2 },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex flex-col items-center gap-0.5 ${isActive ? 'text-blue-500' : 'text-gray-400'}`}
            >
              <IconComponent className="w-5 h-5" />
              <span className="text-[9px] font-medium uppercase tracking-wider">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Add / Edit Task Modal Portal */}
      {isAddModalOpen && (
        <AddTaskModal editingTask={editingTask} onClose={handleCloseModal} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. HOME LANDING VIEW (BENTO GRIDS, PRODUCTIVITY SCORES, DAILY CHRONICLES)
// ---------------------------------------------------------------------------
interface HomeDashboardViewProps {
  onEditTask: (task: Task) => void;
}

const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({ onEditTask }) => {
  const {
    tasks,
    selectedDate,
    setSelectedDate,
    toggleTaskComplete,
    setIsAddModalOpen,
    searchQuery
  } = useApp();

  // Switch between Daily Planner and Yearly overview screens
  const [activeSegment, setActiveSegment] = useState<'daily' | 'yearly'>('daily');

  // Filter tasks for active date
  const todaysTasks = tasks.filter((t) => t.date === selectedDate);
  const pendingCount = todaysTasks.filter((t) => !t.completed).length;
  const completedCount = todaysTasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Upper Segment Toggle controller */}
      <div className="flex items-center justify-between border-b border-gray-200/30 dark:border-white/5 pb-2">
        <div className="flex bg-white/40 dark:bg-black/15 border border-gray-200/40 p-1.5 rounded-2xl gap-1">
          <button
            onClick={() => setActiveSegment('daily')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-all ${
              activeSegment === 'daily'
                ? 'bg-white dark:bg-black/30 shadow text-gray-800 dark:text-white'
                : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            Daily Planner
          </button>
          <button
            onClick={() => setActiveSegment('yearly')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-all ${
              activeSegment === 'yearly'
                ? 'bg-white dark:bg-black/30 shadow text-gray-800 dark:text-white'
                : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            Year View Planner
          </button>
        </div>

        {/* Quick actionable buttons */}
        <div className="flex items-center gap-2">
          <button
            id="quick-add-task-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4.5 py-2.5 rounded-xl bg-[#4A7DFF] dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Quick Task
          </button>
        </div>
      </div>

      {/* Segment Content */}
      {activeSegment === 'yearly' ? (
        <YearView />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column A & B: Daily scheduler timeline */}
          <div className="lg:col-span-2">
            <DailyView onEditTask={onEditTask} />
          </div>

          {/* Column C: Bento Widgets (Productivity, streak, upcoming) */}
          <div className="space-y-6">
            {/* Widget 1: Productivity Score */}
            <div className="p-5 rounded-[28px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Productivity Score</h3>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full border-4 border-blue-400 border-t-transparent flex items-center justify-center">
                  <span className="text-lg font-bold">82</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200">Excellent Standing</span>
                  <span className="text-[10px] text-gray-400">+12% from last week</span>
                </div>
              </div>
              {/* Daily completion mini bars */}
              <div className="flex justify-between items-end gap-1 h-12 px-2">
                <div className="w-2 bg-blue-100 dark:bg-blue-900/40 rounded-t-full h-[60%]"></div>
                <div className="w-2 bg-blue-100 dark:bg-blue-900/40 rounded-t-full h-[40%]"></div>
                <div className="w-2 bg-blue-400 rounded-t-full h-[90%]"></div>
                <div className="w-2 bg-blue-100 dark:bg-blue-900/40 rounded-t-full h-[55%]"></div>
                <div className="w-2 bg-blue-400 rounded-t-full h-[75%]"></div>
                <div className="w-2 bg-blue-200 dark:bg-blue-900/60 rounded-t-full h-[45%]"></div>
                <div className="w-2 bg-blue-500 rounded-t-full h-[100%]"></div>
              </div>
            </div>

            {/* Widget 2: Streak Indicator */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-indigo-950/20 dark:to-blue-950/20 border border-blue-100/40 dark:border-blue-950/20 flex items-center justify-between shadow-sm">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Daily Streak</span>
                <span className="text-lg font-black text-blue-800 dark:text-blue-200 italic">14 Days 🔥</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-black/30 rounded-xl shadow-sm text-blue-600">
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
              </div>
            </div>

            {/* Widget 3: Upcoming Deadlines Card */}
            <div className="p-5 rounded-[28px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Today's Deadlines</h3>
                <span className="text-[10px] bg-gray-200 dark:bg-black/30 px-2 py-0.5 rounded text-gray-600 dark:text-gray-400">
                  {todaysTasks.length} Events
                </span>
              </div>

              <div className="flex flex-col gap-3 max-h-52 overflow-y-auto">
                {todaysTasks.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center py-6">No scheduled items for this date.</p>
                ) : (
                  todaysTasks.map((t) => (
                    <div key={t.id} className="flex gap-3 items-start">
                      <span className={`w-1 h-10 rounded-full mt-1 shrink-0 ${
                        t.category === 'work' ? 'bg-blue-500' :
                        t.category === 'personal' ? 'bg-amber-500' :
                        t.category === 'health' ? 'bg-emerald-500' :
                        t.category === 'finance' ? 'bg-purple-500' : 'bg-yellow-500'
                      }`} />
                      <div className="flex flex-col min-w-0">
                        <span className={`text-xs font-bold text-gray-800 dark:text-gray-200 truncate ${t.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                          {t.title}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">{t.startTime} - {t.endTime}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
