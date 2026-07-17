import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Check, Clock, Trash2, Edit3, MapPin, CloudSun, Compass, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskCategory } from '../types';

export const DailyView: React.FC<{ onEditTask: (task: Task) => void }> = ({ onEditTask }) => {
  const {
    tasks,
    selectedDate,
    setSelectedDate,
    toggleTaskComplete,
    deleteTask,
    setIsAddModalOpen,
    setPrefilledDateForModal,
    searchQuery
  } = useApp();

  // Time blocks from 08:00 to 20:00
  const hours = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ];

  // Selected date formatting
  const formattedDateString = new Date(selectedDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Switch days
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  // Get tasks matching selected date & search query
  const dayTasks = tasks.filter((t) => {
    const matchesDate = t.date === selectedDate;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesSearch;
  });

  // Category visual styles
  const getCategoryStyles = (category: TaskCategory) => {
    switch (category) {
      case 'work':
        return { bg: 'bg-blue-500/10 dark:bg-blue-500/20', text: 'text-blue-600 dark:text-blue-300', border: 'border-blue-500/30' };
      case 'personal':
        return { bg: 'bg-amber-500/10 dark:bg-amber-500/20', text: 'text-amber-600 dark:text-amber-300', border: 'border-amber-500/30' };
      case 'health':
        return { bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-300', border: 'border-emerald-500/30' };
      case 'finance':
        return { bg: 'bg-purple-500/10 dark:bg-purple-500/20', text: 'text-purple-600 dark:text-purple-300', border: 'border-purple-500/30' };
      case 'education':
        return { bg: 'bg-yellow-500/10 dark:bg-yellow-500/20', text: 'text-yellow-600 dark:text-yellow-300', border: 'border-yellow-500/30' };
      default:
        return { bg: 'bg-gray-500/10 dark:bg-gray-500/20', text: 'text-gray-600 dark:text-gray-300', border: 'border-gray-500/30' };
    }
  };

  // Check if task falls inside specific hour slot
  // E.g., task at 09:30 falls in 09:00 slot
  const getTasksForHour = (hour: string) => {
    const slotHour = parseInt(hour.split(':')[0], 10);
    return dayTasks.filter((t) => {
      const taskHour = parseInt(t.startTime.split(':')[0], 10);
      return taskHour === slotHour;
    });
  };

  const handleHourSlotClick = (hour: string) => {
    setPrefilledDateForModal(selectedDate);
    // Custom set prefilled hours can be set by updating some temp state or just passing a default to a task builder
    // Since AppContext manages the state, we can open modal directly
    setIsAddModalOpen(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Schedule Timeline Section (Left 2 columns) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Navigation & Weather Subheader */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/40 dark:bg-black/20 p-4 rounded-2xl border border-gray-200/30 dark:border-white/5">
          <div className="flex items-center gap-3">
            <button
              id="prev-day-btn"
              onClick={handlePrevDay}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/15 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            </button>
            <h3 className="text-sm font-semibold font-display tracking-tight text-gray-800 dark:text-gray-200">
              {formattedDateString}
            </h3>
            <button
              id="next-day-btn"
              onClick={handleNextDay}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/15 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Interactive weather block */}
          <div className="flex items-center gap-2 bg-sky-500/10 dark:bg-sky-500/20 px-3 py-1.5 rounded-xl border border-sky-500/20 text-sky-600 dark:text-sky-300 text-xs">
            <CloudSun className="w-4 h-4" />
            <span>SF Forecast: 72°F Partly Cloudy</span>
          </div>
        </div>

        {/* Timeline Grid */}
        <div className="overflow-hidden rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg p-5">
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {hours.map((hour) => {
              const hourTasks = getTasksForHour(hour);

              return (
                <div key={hour} className="relative flex items-start gap-4 group">
                  {/* Hour Indicator */}
                  <div className="w-14 text-right pr-4 border-r border-gray-200/50 dark:border-white/10 text-xs font-mono font-medium text-gray-400 dark:text-gray-500 pt-1.5 shrink-0">
                    {hour}
                  </div>

                  {/* Hour Task Area */}
                  <div className="flex-1 min-h-[50px] space-y-2">
                    {hourTasks.length === 0 ? (
                      /* Empty Slot Trigger */
                      <div
                        onClick={() => handleHourSlotClick(hour)}
                        className="w-full h-[45px] rounded-xl border border-dashed border-gray-200 dark:border-white/5 hover:bg-gray-100/30 dark:hover:bg-white/5 cursor-pointer flex items-center justify-start px-4 text-[11px] text-gray-400 opacity-0 group-hover:opacity-100 transition-all gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Schedule event at {hour}</span>
                      </div>
                    ) : (
                      /* Plotted Task Cards */
                      hourTasks.map((task) => {
                        const style = getCategoryStyles(task.category);

                        return (
                          <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-3.5 rounded-2xl border ${style.bg} ${style.border} flex items-start justify-between gap-3 shadow-sm hover:shadow-md transition-all`}
                          >
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md ${style.bg} ${style.text} border ${style.border}`}>
                                  {task.category.toUpperCase()}
                                </span>
                                <span className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                                  <Clock className="w-3 h-3" /> {task.startTime} - {task.endTime}
                                </span>
                                {task.priority === 'high' && (
                                  <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-md bg-red-500/10 text-red-500 font-semibold border border-red-500/20">
                                    <ShieldAlert className="w-2.5 h-2.5" /> High
                                  </span>
                                )}
                              </div>

                              <h4 className={`text-sm font-semibold truncate ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-white'}`}>
                                {task.title}
                              </h4>

                              {task.description && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                                  {task.description}
                                </p>
                              )}

                              {task.location && (
                                <p className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-gray-400" /> {task.location}
                                </p>
                              )}
                            </div>

                            {/* Actions Right Area */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => toggleTaskComplete(task.id)}
                                className={`p-1.5 rounded-lg border transition-colors ${
                                  task.completed
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : 'border-gray-200/60 dark:border-white/10 hover:bg-emerald-500/10 hover:text-emerald-500'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onEditTask(task)}
                                className="p-1.5 rounded-lg border border-gray-200/60 dark:border-white/10 hover:bg-blue-500/10 hover:text-blue-500 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteTask(task.id)}
                                className="p-1.5 rounded-lg border border-gray-200/60 dark:border-white/10 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Overview Stats Sidebar (Right column) */}
      <div className="space-y-6">
        {/* Quick Summary Card */}
        <div className="overflow-hidden rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg p-5 space-y-4">
          <h3 className="text-sm font-display font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Compass className="w-4.5 h-4.5 text-blue-500" /> Daily Statistics
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-white/40 dark:bg-black/15 border border-gray-100/50 dark:border-white/5 p-3 rounded-2xl text-center">
              <span className="block text-xl font-display font-bold text-blue-500">{dayTasks.length}</span>
              <span className="text-[10px] text-gray-400">Total Scheduled</span>
            </div>
            <div className="bg-white/40 dark:bg-black/15 border border-gray-100/50 dark:border-white/5 p-3 rounded-2xl text-center">
              <span className="block text-xl font-display font-bold text-emerald-500">
                {dayTasks.filter((t) => t.completed).length}
              </span>
              <span className="text-[10px] text-gray-400">Completed</span>
            </div>
          </div>

          {/* Productivity progress bar */}
          <div className="space-y-1 pt-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Task Efficiency</span>
              <span>
                {dayTasks.length > 0
                  ? Math.round((dayTasks.filter((t) => t.completed).length / dayTasks.length) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-black/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-500"
                style={{
                  width: `${
                    dayTasks.length > 0
                      ? (dayTasks.filter((t) => t.completed).length / dayTasks.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Task Quick-list for easier viewing */}
        <div className="overflow-hidden rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg p-5">
          <h3 className="text-sm font-display font-bold text-gray-800 dark:text-white mb-3">
            Active Reminders ({dayTasks.filter((t) => !t.completed).length})
          </h3>

          <div className="space-y-2">
            {dayTasks.filter((t) => !t.completed).length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">All tasks completed!</p>
            ) : (
              dayTasks
                .filter((t) => !t.completed)
                .map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white/40 dark:bg-black/15 border border-gray-100/50 dark:border-white/5"
                  >
                    <span className="text-xs font-medium truncate max-w-[140px]">{task.title}</span>
                    <span className="text-[10px] text-gray-400 font-mono">{task.startTime}</span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
