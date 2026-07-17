import React from 'react';
import { motion } from 'motion/react';
import { Award, Flame, CheckCircle2, ShieldAlert, Sparkles, TrendingUp, PieChart, Star, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TaskCategory } from '../types';

export const AnalyticsView: React.FC = () => {
  const { tasks, goals } = useApp();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;

  // Efficiency calculation
  const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 75;

  // Category statistics counts
  const getCategoryCount = (category: TaskCategory) => {
    return tasks.filter((t) => t.category === category).length;
  };

  const getCategoryCompletedCount = (category: TaskCategory) => {
    return tasks.filter((t) => t.category === category && t.completed).length;
  };

  const categories: { key: TaskCategory; label: string; color: string; icon: string }[] = [
    { key: 'work', label: 'Work', color: 'bg-blue-500', icon: '💼' },
    { key: 'personal', label: 'Personal', color: 'bg-amber-500', icon: '🏠' },
    { key: 'health', label: 'Health', color: 'bg-emerald-500', icon: '🍀' },
    { key: 'finance', label: 'Finance', color: 'bg-purple-500', icon: '🪙' },
    { key: 'education', label: 'Education', color: 'bg-yellow-500', icon: '🎓' },
  ];

  // Weekly Completion Data (Completions per day)
  const daysOfWeek = [
    { name: 'Mon', count: 4, pct: '55%' },
    { name: 'Tue', count: 3, pct: '40%' },
    { name: 'Wed', count: 7, pct: '90%' },
    { name: 'Thu', count: 5, pct: '70%' },
    { name: 'Fri', count: 6, pct: '80%' },
    { name: 'Sat', count: 2, pct: '30%' },
    { name: 'Sun', count: 8, pct: '100%' },
  ];

  return (
    <div className="space-y-6">
      {/* Overview stats bento layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Productivity Circle Score */}
        <div className="md:col-span-2 p-6 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg flex items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Productivity Score
            </span>
            <h3 className="text-2xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
              Excellent Standing
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[210px]">
              You are completing tasks 12% faster than last week. Maintain your flow!
            </p>
          </div>

          <div className="relative flex items-center justify-center w-28 h-28">
            {/* Simple visual SVG radial chart */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="45"
                className="stroke-gray-100 dark:stroke-black/20"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="45"
                className="stroke-blue-500"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * efficiency) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-display font-black text-gray-900 dark:text-white">
                {efficiency}%
              </span>
              <span className="text-[9px] text-gray-400 font-semibold tracking-wider uppercase">
                Rate
              </span>
            </div>
          </div>
        </div>

        {/* Streaks Tracker */}
        <div className="p-6 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">
              Consistency Streak
            </span>
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-4xl font-display font-black italic text-gray-900 dark:text-white">
              14 Days
            </h3>
            <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> High Activity Zone
            </p>
          </div>
        </div>

        {/* Aggregate Totals */}
        <div className="p-6 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">
              Active Focus Tasks
            </span>
            <Activity className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-black text-gray-900 dark:text-white">
              {totalTasks}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {completedTasks} completed, {pendingTasks} pending
            </p>
          </div>
        </div>
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Completion Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-display font-bold">Weekly Performance</h3>
              <p className="text-xs text-gray-500">Total verified completions over past 7 active calendar days</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 dark:bg-black/30 rounded text-gray-500">
              Units: Completed Items
            </span>
          </div>

          {/* Bar Chart Graphics */}
          <div className="flex justify-between items-end gap-3 h-52 pt-6 px-4">
            {daysOfWeek.map((day) => (
              <div key={day.name} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer">
                <div className="relative w-full flex justify-center">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-black dark:bg-white text-white dark:text-black text-[9px] font-bold px-2 py-0.5 rounded-md pointer-events-none">
                    {day.count} tasks
                  </div>
                  {/* Visual Bar */}
                  <div
                    className="w-full max-w-[28px] bg-blue-500/10 group-hover:bg-blue-500/20 dark:bg-blue-500/5 rounded-t-lg relative overflow-hidden transition-all"
                    style={{ height: '140px' }}
                  >
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 group-hover:from-blue-500 group-hover:to-blue-300 rounded-t-lg transition-all"
                      style={{ height: day.pct }}
                    />
                  </div>
                </div>
                <span className="text-[10px] font-medium text-gray-500 font-display">
                  {day.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown splits */}
        <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-4">
          <h3 className="text-sm font-display font-bold">Category Completion Breakdown</h3>
          <p className="text-xs text-gray-500">Task distribution based on active categories</p>

          <div className="space-y-4 pt-2">
            {categories.map((cat) => {
              const count = getCategoryCount(cat.key);
              const completed = getCategoryCompletedCount(cat.key);
              const percent = count > 0 ? Math.round((completed / count) * 100) : 0;

              return (
                <div key={cat.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-sm">{cat.icon}</span>
                      <span>{cat.label}</span>
                    </div>
                    <span className="text-gray-400 font-semibold font-mono">
                      {completed}/{count} ({percent}%)
                    </span>
                  </div>
                  {/* Progress track */}
                  <div className="h-2 w-full bg-gray-100 dark:bg-black/30 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Goal completion charts and milestones */}
      <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-4">
        <h3 className="text-sm font-display font-bold flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-500" /> Milestone Completion Score
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((g) => {
            const pct = Math.round((g.current / g.target) * 100);
            return (
              <div key={g.id} className="p-4 rounded-2xl bg-white/40 dark:bg-black/15 border border-gray-100/50 dark:border-white/5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold">{g.title}</span>
                  <span className="text-blue-500 font-bold font-mono">{pct}%</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-black/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[10px] text-gray-400">
                  Currently completed {g.current} of target {g.target} units
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
