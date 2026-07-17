import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Check, Trash2, Edit3, MapPin, Calendar, Clock, Filter, Paperclip, Search, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskCategory, TaskPriority } from '../types';

interface TasksViewProps {
  onEditTask: (task: Task) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({ onEditTask }) => {
  const {
    tasks,
    toggleTaskComplete,
    deleteTask,
    setIsAddModalOpen,
    searchQuery,
    setSearchQuery
  } = useApp();

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<TaskCategory | 'all'>('all');
  const [activePriorityFilter, setActivePriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [activeStatusFilter, setActiveStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesCategory = activeCategoryFilter === 'all' || t.category === activeCategoryFilter;
    const matchesPriority = activePriorityFilter === 'all' || t.priority === activePriorityFilter;
    const matchesStatus =
      activeStatusFilter === 'all' ||
      (activeStatusFilter === 'completed' && t.completed) ||
      (activeStatusFilter === 'pending' && !t.completed);

    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.location && t.location.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesPriority && matchesStatus && matchesSearch;
  });

  // Get color for category
  const getCategoryColor = (category: TaskCategory) => {
    switch (category) {
      case 'work': return '#4A7DFF';
      case 'personal': return '#FF9F43';
      case 'health': return '#2ECC71';
      case 'finance': return '#a855f7';
      case 'education': return '#eab308';
      default: return '#8E8E93';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Quick Filters Header */}
      <div className="p-5 rounded-3xl glass-card-light dark:glass-card-dark border border-gray-200/40 dark:border-white/5 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold tracking-tight">Interactive Tasks Center</h2>
            <p className="text-xs text-gray-500">Filter, search, and manage your full productivity agenda</p>
          </div>
          <button
            id="add-task-quick-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all flex items-center gap-1.5 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" /> Create New Task
          </button>
        </div>

        {/* Filter Selection Panel */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-200/30 dark:border-white/5">
          {/* Categories Selector */}
          <div className="flex items-center gap-1.5 bg-white/40 dark:bg-black/15 border border-gray-200/40 dark:border-white/5 px-3 py-1.5 rounded-xl text-xs">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <select
              id="category-filter-select"
              value={activeCategoryFilter}
              onChange={(e) => setActiveCategoryFilter(e.target.value as any)}
              className="bg-transparent border-none outline-none focus:ring-0 text-gray-700 dark:text-gray-300 font-medium cursor-pointer"
            >
              <option value="all">📁 All Categories</option>
              <option value="work">💼 Work (Blue)</option>
              <option value="personal">🏠 Personal (Orange)</option>
              <option value="health">🍀 Health (Green)</option>
              <option value="finance">🪙 Finance (Purple)</option>
              <option value="education">🎓 Education (Yellow)</option>
            </select>
          </div>

          {/* Priority Selector */}
          <div className="flex items-center gap-1.5 bg-white/40 dark:bg-black/15 border border-gray-200/40 dark:border-white/5 px-3 py-1.5 rounded-xl text-xs">
            <select
              id="priority-filter-select"
              value={activePriorityFilter}
              onChange={(e) => setActivePriorityFilter(e.target.value as any)}
              className="bg-transparent border-none outline-none focus:ring-0 text-gray-700 dark:text-gray-300 font-medium cursor-pointer"
            >
              <option value="all">🚩 All Priorities</option>
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>

          {/* Completion Status */}
          <div className="flex items-center gap-1.5 bg-white/40 dark:bg-black/15 border border-gray-200/40 dark:border-white/5 px-3 py-1.5 rounded-xl text-xs">
            <select
              id="status-filter-select"
              value={activeStatusFilter}
              onChange={(e) => setActiveStatusFilter(e.target.value as any)}
              className="bg-transparent border-none outline-none focus:ring-0 text-gray-700 dark:text-gray-300 font-medium cursor-pointer"
            >
              <option value="all">⚡ All Statuses</option>
              <option value="pending">⏳ Pending Tasks</option>
              <option value="completed">✅ Completed Tasks</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List Grid */}
      <div className="grid grid-cols-1 gap-3">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white/30 dark:bg-black/10 border border-gray-200/30 dark:border-white/5">
            <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">No matching tasks found</h3>
            <p className="text-xs text-gray-500 mt-1">Try relaxing filters or search phrases to find what you want.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const catColor = getCategoryColor(task.category);

            return (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-5 rounded-2xl border bg-white/60 dark:bg-black/20 border-gray-200/40 dark:border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden`}
              >
                {/* Visual Accent Category Bar */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: catColor }}
                />

                {/* Left Task Content */}
                <div className="space-y-2 flex-1 min-w-0 pl-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <span
                      className="text-[9px] font-mono font-bold px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${catColor}15`, color: catColor, border: `1px solid ${catColor}30` }}
                    >
                      {task.category.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" /> {task.date}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" /> {task.startTime} - {task.endTime}
                    </span>
                    {task.priority === 'high' && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 font-bold border border-rose-500/20">
                        High Priority
                      </span>
                    )}
                  </div>

                  <h3 className={`text-base font-semibold truncate ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-white'}`}>
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 max-w-2xl">
                      {task.description}
                    </p>
                  )}

                  {/* Location & Attachments Indicator */}
                  <div className="flex items-center flex-wrap gap-3.5 text-[11px] text-gray-400 pt-1">
                    {task.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" /> {task.location}
                      </span>
                    )}
                    {task.attachments && task.attachments.length > 0 && (
                      <span className="flex items-center gap-1 bg-gray-100 dark:bg-black/30 px-2 py-0.5 rounded font-mono text-[10px]">
                        <Paperclip className="w-3 h-3 text-gray-400" /> {task.attachments.length} attachment(s)
                      </span>
                    )}
                  </div>
                </div>

                {/* Control Actions Right Area */}
                <div className="flex items-center gap-2 border-t border-gray-100 dark:border-white/5 pt-3 md:border-none md:pt-0 shrink-0 self-end md:self-auto">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className={`px-3.5 py-2 rounded-xl border font-semibold text-xs transition-colors flex items-center gap-1.5 ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-emerald-500/10 hover:text-emerald-500'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{task.completed ? 'Done' : 'Mark Completed'}</span>
                  </button>

                  <button
                    onClick={() => onEditTask(task)}
                    className="p-2.5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-blue-500/10 hover:text-blue-500 text-gray-500 transition-colors"
                    title="Edit Task"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2.5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-red-500/10 hover:text-red-500 text-gray-500 transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
