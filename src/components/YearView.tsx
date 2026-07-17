import React from 'react';
import { Calendar as CalendarIcon, Award, ShieldAlert, Sparkles, Flame, CheckCircle2, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const YearView: React.FC = () => {
  const { tasks, goals, holidays } = useApp();

  const currentYear = 2026;
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Compact calendar generation for a given month in 2026
  const getDaysInMonth = (monthIdx: number) => {
    const days: (number | null)[] = [];
    const firstDay = new Date(currentYear, monthIdx, 1);
    
    // Adjust getDay to start Monday (0: Mon, 6: Sun)
    let startPadding = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    
    for (let i = 0; i < startPadding; i++) {
      days.push(null);
    }
    
    const totalDays = new Date(currentYear, monthIdx + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      days.push(i);
    }
    
    return days;
  };

  // Check if a specific date in month has tasks
  const hasTaskOnDay = (monthIdx: number, day: number) => {
    const dateStr = `${currentYear}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.some(t => t.date === dateStr);
  };

  // Check if a specific date has completed tasks
  const hasCompletedOnDay = (monthIdx: number, day: number) => {
    const dateStr = `${currentYear}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.date === dateStr);
    return dayTasks.length > 0 && dayTasks.every(t => t.completed);
  };

  // Heatmap simulation grid (52 weeks x 7 days)
  const heatmapDays = Array.from({ length: 364 }, (_, i) => {
    const activityLevel = (i % 7 === 0 || i % 13 === 0) ? 'high' : (i % 3 === 0 || i % 5 === 0) ? 'medium' : i % 2 === 0 ? 'low' : 'none';
    return { id: i, level: activityLevel };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Annual Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Main Banner */}
        <div className="md:col-span-2 p-5 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-[-20px] bottom-[-20px] w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/25 inline-block">
              Annual Planner {currentYear}
            </span>
            <h2 className="text-2xl font-display font-extrabold tracking-tight">Stay Consistent, Stay Unstoppable</h2>
            <p className="text-xs text-blue-100 max-w-sm">
              Review your entire annual timeline, holiday schedules, and long-term targets in one screen.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <div className="flex items-center gap-1">
              <Flame className="w-5 h-5 text-amber-300 fill-amber-300" />
              <span className="text-sm font-black italic">14 Days Streak!</span>
            </div>
            <span className="text-xs text-blue-200">|</span>
            <span className="text-xs text-blue-100">82% Overall Efficiency Score</span>
          </div>
        </div>

        {/* Stats 1 */}
        <div className="p-5 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Completed Tasks</span>
            <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-black text-gray-800 dark:text-white">256</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Across 5 primary categories</p>
          </div>
        </div>

        {/* Stats 2 */}
        <div className="p-5 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Pending/In-Prog</span>
            <span className="p-1.5 rounded-xl bg-blue-500/10 text-blue-500">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-black text-gray-800 dark:text-white">48</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Scheduled next 3 months</p>
          </div>
        </div>
      </div>

      {/* Main Grid: 12 Mini Calendars */}
      <div className="p-6 rounded-[32px] glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-bold text-gray-800 dark:text-white">
            12-Month Calendar Grid
          </h3>
          <span className="text-xs font-mono text-gray-400">Monday Start View</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {months.map((monthName, mIdx) => {
            const days = getDaysInMonth(mIdx);
            return (
              <div
                key={monthName}
                className="p-3.5 rounded-2xl bg-white/40 dark:bg-black/15 border border-gray-100/50 dark:border-white/5 shadow-sm space-y-2.5"
              >
                <h4 className="text-xs font-display font-bold text-gray-800 dark:text-gray-200 pb-1.5 border-b border-gray-200/30 dark:border-white/5">
                  {monthName}
                </h4>
                
                {/* Weekday indicators */}
                <div className="grid grid-cols-7 gap-1 text-[8px] font-bold text-gray-400 text-center uppercase tracking-wider">
                  <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                </div>

                {/* Day numbers */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {days.map((day, dIdx) => {
                    if (day === null) {
                      return <span key={`empty-${dIdx}`} className="text-[10px]" />;
                    }

                    // Task conditions
                    const hasTask = hasTaskOnDay(mIdx, day);
                    const isCompleted = hasCompletedOnDay(mIdx, day);

                    let dayStyle = 'text-gray-700 dark:text-gray-300';
                    if (isCompleted) {
                      dayStyle = 'bg-emerald-500 text-white rounded-md font-bold';
                    } else if (hasTask) {
                      dayStyle = 'bg-blue-500 text-white rounded-md font-bold';
                    }

                    return (
                      <span
                        key={day}
                        className={`text-[9px] py-0.5 inline-block text-center font-mono transition-all ${dayStyle}`}
                      >
                        {day}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Heatmap & Goals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap Contribution Card */}
        <div className="lg:col-span-2 p-5 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-display font-bold">Annual Productivity Heatmap</h4>
              <p className="text-xs text-gray-400 dark:text-gray-500">Visualization of your total daily completions in 2026</p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
              <span>Less</span>
              <span className="w-2.5 h-2.5 bg-gray-100 dark:bg-black/30 rounded" />
              <span className="w-2.5 h-2.5 bg-blue-500/20 rounded" />
              <span className="w-2.5 h-2.5 bg-blue-500/50 rounded" />
              <span className="w-2.5 h-2.5 bg-blue-500 rounded" />
              <span>More</span>
            </div>
          </div>

          {/* Flow grid */}
          <div className="flex flex-wrap gap-1 select-none pointer-events-none justify-start py-2">
            {heatmapDays.map((day) => {
              let bg = 'bg-gray-100 dark:bg-black/30';
              if (day.level === 'low') bg = 'bg-blue-500/20';
              else if (day.level === 'medium') bg = 'bg-blue-500/50';
              else if (day.level === 'high') bg = 'bg-blue-500';

              return (
                <div
                  key={day.id}
                  className={`w-2.5 h-2.5 rounded-[2px] ${bg} shrink-0`}
                  title={`Activity indicator ${day.id}`}
                />
              );
            })}
          </div>
        </div>

        {/* Annual Goals Tracker */}
        <div className="p-5 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg space-y-4">
          <h4 className="text-sm font-display font-bold flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Active Milestones
          </h4>

          <div className="space-y-3.5">
            {goals.map((g) => {
              const pct = Math.round((g.current / g.target) * 100);
              return (
                <div key={g.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{g.title}</span>
                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                      {g.current}/{g.target} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-black/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
