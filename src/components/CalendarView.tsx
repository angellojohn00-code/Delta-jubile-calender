import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Check, AlertCircle, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskCategory } from '../types';

export const CalendarView: React.FC = () => {
  const {
    tasks,
    selectedDate,
    setSelectedDate,
    setIsAddModalOpen,
    setPrefilledDateForModal,
    searchQuery,
    isDarkMode
  } = useApp();

  // Selected view month/year state
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date(selectedDate);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-indexed

  // Format month name
  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Month navigation
  const prevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const setToday = () => {
    const today = new Date();
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today.toISOString().split('T')[0]);
  };

  // Generate days in grid (Week starts on Monday)
  // JS getDay(): 0 = Sun, 1 = Mon, ..., 6 = Sat
  // We want: 0 = Mon, 1 = Tue, ..., 6 = Sun
  const getAdjustedDay = (d: Date) => {
    const day = d.getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInGrid = (): Date[] => {
    const tempDays: Date[] = [];
    
    // First day of current month
    const firstDay = new Date(year, month, 1);
    const startPadding = getAdjustedDay(firstDay);

    // Add previous month's padding days
    for (let i = startPadding; i > 0; i--) {
      tempDays.push(new Date(year, month, 1 - i));
    }

    // Add current month's days
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      tempDays.push(new Date(year, month, i));
    }

    // Add next month's padding days to complete standard 42-day calendar grid
    const totalGridDays = 42;
    const endPadding = totalGridDays - tempDays.length;
    for (let i = 1; i <= endPadding; i++) {
      tempDays.push(new Date(year, month + 1, i));
    }

    return tempDays;
  };

  const calendarDays = daysInGrid();
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Helper to check same day
  const isSameDay = (d1: Date, dateString: string) => {
    const parts = dateString.split('-');
    const yearPart = parseInt(parts[0], 10);
    const monthPart = parseInt(parts[1], 10) - 1;
    const dayPart = parseInt(parts[2], 10);
    return d1.getFullYear() === yearPart && d1.getMonth() === monthPart && d1.getDate() === dayPart;
  };

  const isTodayDate = (d: Date) => {
    const today = new Date();
    return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
  };

  // Get color for categories
  const getCategoryColor = (category: TaskCategory) => {
    switch (category) {
      case 'work': return '#4A7DFF'; // Accent Blue
      case 'personal': return '#FF9F43'; // Accent Orange
      case 'health': return '#2ECC71'; // Accent Green
      case 'finance': return '#a855f7'; // Purple
      case 'education': return '#eab308'; // Yellow/Amber
      default: return '#8E8E93';
    }
  };

  const handleDayClick = (d: Date) => {
    const yearStr = d.getFullYear();
    const monthStr = String(d.getMonth() + 1).padStart(2, '0');
    const dayStr = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${yearStr}-${monthStr}-${dayStr}`);
  };

  const handleAddClick = (d: Date, e: React.MouseEvent) => {
    e.stopPropagation();
    const yearStr = d.getFullYear();
    const monthStr = String(d.getMonth() + 1).padStart(2, '0');
    const dayStr = String(d.getDate()).padStart(2, '0');
    setPrefilledDateForModal(`${yearStr}-${monthStr}-${dayStr}`);
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Calendar Controller Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/40 dark:bg-black/20 p-4 rounded-2xl border border-gray-200/30 dark:border-white/5 shadow-sm">
        <div className="flex items-center gap-3">
          <CalendarIcon className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-display font-bold tracking-tight">{monthName}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="prev-month-btn"
            onClick={prevMonth}
            className="p-2 rounded-xl bg-white/60 dark:bg-black/30 hover:bg-gray-100/50 dark:hover:bg-white/5 border border-gray-200/40 dark:border-white/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            id="today-btn"
            onClick={setToday}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-white/60 dark:bg-black/30 hover:bg-gray-100/50 dark:hover:bg-white/5 border border-gray-200/40 dark:border-white/10 transition-colors"
          >
            Today
          </button>
          <button
            id="next-month-btn"
            onClick={nextMonth}
            className="p-2 rounded-xl bg-white/60 dark:bg-black/30 hover:bg-gray-100/50 dark:hover:bg-white/5 border border-gray-200/40 dark:border-white/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-hidden rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg p-5">
        {/* Week Header */}
        <div className="grid grid-cols-7 gap-2 text-center mb-4">
          {weekdays.map((day) => (
            <div key={day} className="text-xs font-semibold tracking-wider text-gray-400 dark:text-gray-500 py-1 uppercase">
              {day}
            </div>
          ))}
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, idx) => {
            const formattedString = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
            
            // Filter tasks for this day
            const dayTasks = tasks.filter((t) => {
              const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    t.description.toLowerCase().includes(searchQuery.toLowerCase());
              return isSameDay(day, t.date) && matchesSearch;
            });

            const isCurrentMonth = day.getMonth() === month;
            const isSelected = isSameDay(day, selectedDate);
            const isToday = isTodayDate(day);

            // Determine day tasks completion status or highlight background
            const completedCount = dayTasks.filter((t) => t.completed).length;
            const totalCount = dayTasks.length;
            const hasOverdue = dayTasks.some((t) => !t.completed && new Date(t.date) < new Date() && t.date !== new Date().toISOString().split('T')[0]);
            
            // Style properties
            let cardStyleClass = '';
            if (isSelected) {
              cardStyleClass = 'ring-2 ring-blue-500 bg-blue-50/25 dark:bg-blue-950/25';
            } else if (isToday) {
              cardStyleClass = 'border-2 border-dashed border-blue-400 bg-blue-500/5 shadow-[0_0_15px_rgba(74,125,255,0.15)]';
            } else if (totalCount > 0 && completedCount === totalCount) {
              // Completed card (green tint)
              cardStyleClass = 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-950 dark:text-emerald-100';
            } else if (hasOverdue) {
              // Overdue (red tint)
              cardStyleClass = 'bg-rose-500/10 border border-rose-500/20 text-rose-950 dark:text-rose-100';
            } else if (totalCount > 0) {
              // Upcoming / Has tasks (orange/blue tint)
              cardStyleClass = 'bg-amber-500/10 border border-amber-500/20';
            } else {
              cardStyleClass = 'bg-white/40 dark:bg-black/15 hover:bg-white/80 dark:hover:bg-black/30 border border-gray-100/50 dark:border-white/5';
            }

            // Text styling based on current month
            const textStyleClass = isCurrentMonth 
              ? 'text-gray-900 dark:text-white' 
              : 'text-gray-400 dark:text-gray-600';

            return (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.02, y: -1 }}
                onClick={() => handleDayClick(day)}
                className={`relative min-h-[95px] md:min-h-[110px] p-2.5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between group ${cardStyleClass}`}
              >
                {/* Date Header inside card */}
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-display font-semibold ${textStyleClass} ${isToday ? 'px-2 py-0.5 bg-blue-500 text-white rounded-lg text-xs' : ''}`}>
                    {day.getDate()}
                  </span>

                  {/* Badges / Dots */}
                  <div className="flex items-center gap-1">
                    {totalCount > 0 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-gray-200/70 dark:bg-black/40 text-gray-700 dark:text-gray-300">
                        {completedCount}/{totalCount}
                      </span>
                    )}

                    {/* Quick plus creator icon visible on hover */}
                    <button
                      onClick={(e) => handleAddClick(day, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded bg-blue-500 text-white hover:bg-blue-600 transition-opacity"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>

                {/* Day Tasks Small Previews */}
                <div className="space-y-1 mt-2 flex-1 flex flex-col justify-end">
                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className="text-[10px] truncate px-1.5 py-0.5 rounded font-medium flex items-center gap-1"
                      style={{
                        backgroundColor: `${getCategoryColor(task.category)}15`,
                        borderLeft: `2.5px solid ${getCategoryColor(task.category)}`,
                        color: task.completed ? '#8E8E93' : undefined,
                      }}
                    >
                      {task.completed ? (
                        <Check className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: getCategoryColor(task.category) }} />
                      )}
                      <span className={`truncate ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                        {task.title}
                      </span>
                    </div>
                  ))}

                  {dayTasks.length > 2 && (
                    <div className="text-[9px] text-gray-400 dark:text-gray-500 font-medium pl-1.5">
                      + {dayTasks.length - 2} more...
                    </div>
                  )}
                </div>

                {/* Decorative bottom dots for all tasks */}
                {dayTasks.length > 0 && (
                  <div className="flex justify-center gap-1 mt-1.5">
                    {dayTasks.slice(0, 5).map((task) => (
                      <span
                        key={task.id}
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: getCategoryColor(task.category) }}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Guide Legenda */}
      <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-white/40 dark:bg-black/15 border border-gray-200/30 dark:border-white/5 text-xs text-gray-500 dark:text-gray-400">
        <span className="font-semibold text-gray-700 dark:text-gray-300">State Colors:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-lg border border-blue-400 bg-blue-500/5 shadow-[0_0_8px_rgba(74,125,255,0.2)]"></span>
          <span>Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20"></span>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20"></span>
          <span>Overdue</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20"></span>
          <span>Upcoming / Has Tasks</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-lg bg-white/60 dark:bg-black/15 border border-gray-200/40"></span>
          <span>No Tasks</span>
        </div>
      </div>
    </div>
  );
};
