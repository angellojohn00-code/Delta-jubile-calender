import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, MapPin, Paperclip, Bell, Flag, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, TaskCategory, TaskPriority, RepeatOption, Attachment } from '../types';

interface AddTaskModalProps {
  editingTask?: Task | null;
  onClose: () => void;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ editingTask, onClose }) => {
  const { addTask, updateTask, selectedDate, isAddModalOpen, setIsAddModalOpen, prefilledDateForModal, setPrefilledDateForModal } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('work');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [reminder, setReminder] = useState(false);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [repeat, setRepeat] = useState<RepeatOption>('none');
  const [location, setLocation] = useState('');
  
  // Attachments simulation
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Synchronize state with editing task or prefilled date
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategory(editingTask.category);
      setDate(editingTask.date);
      setStartTime(editingTask.startTime);
      setEndTime(editingTask.endTime);
      setReminder(editingTask.reminder);
      setPriority(editingTask.priority);
      setRepeat(editingTask.repeat);
      setLocation(editingTask.location || '');
      setAttachments(editingTask.attachments || []);
    } else {
      // Clear fields and set defaults
      setTitle('');
      setDescription('');
      setCategory('work');
      setDate(prefilledDateForModal || selectedDate || new Date().toISOString().split('T')[0]);
      setStartTime('09:00');
      setEndTime('10:00');
      setReminder(false);
      setPriority('medium');
      setRepeat('none');
      setLocation('');
      setAttachments([]);
    }
  }, [editingTask, prefilledDateForModal, selectedDate]);

  const handleAddAttachment = () => {
    if (!newAttachmentName.trim()) return;
    const isPdf = newAttachmentName.endsWith('.pdf');
    const isDoc = newAttachmentName.endsWith('.doc') || newAttachmentName.endsWith('.docx');
    const type = isPdf ? 'application/pdf' : isDoc ? 'document' : 'image/png';
    const fakeAttachment: Attachment = {
      name: newAttachmentName.trim(),
      size: `${(Math.random() * 4 + 0.5).toFixed(1)} MB`,
      type
    };
    setAttachments((prev) => [...prev, fakeAttachment]);
    setNewAttachmentName('');
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      startTime,
      endTime,
      reminder,
      priority,
      repeat,
      location: location.trim() || undefined,
      attachments: attachments.length > 0 ? attachments : undefined,
      completed: editingTask ? editingTask.completed : false
    };

    if (editingTask) {
      updateTask({
        ...editingTask,
        ...taskData
      });
    } else {
      addTask(taskData);
    }
    
    // Clean up
    setPrefilledDateForModal(null);
    setIsAddModalOpen(false);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          id="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/30 backdrop-blur-md dark:bg-black/60"
          onClick={() => {
            setPrefilledDateForModal(null);
            onClose();
          }}
        />

        {/* Modal container */}
        <motion.div
          id="modal-container"
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl glass-panel-light dark:glass-panel-dark text-gray-800 dark:text-gray-100 shadow-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6 border-b border-gray-200/40 dark:border-white/10 pb-4">
            <div>
              <h2 id="modal-title" className="text-2xl font-display font-semibold tracking-tight">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Configure details and organize your schedule
              </p>
            </div>
            <button
              id="close-modal-btn"
              onClick={() => {
                setPrefilledDateForModal(null);
                onClose();
              }}
              className="p-2 rounded-full hover:bg-gray-100/50 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form id="add-task-form" onSubmit={handleSave} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                Task Title *
              </label>
              <input
                id="task-title-input"
                type="text"
                required
                placeholder="e.g. Design Presentation Deck"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:border-blue-500 text-sm transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                Description
              </label>
              <textarea
                id="task-desc-input"
                rows={3}
                placeholder="Detail the checklist, meeting goals, or notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:border-blue-500 text-sm transition-all resize-none"
              />
            </div>

            {/* Main Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  Category
                </label>
                <div className="relative">
                  <select
                    id="task-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm appearance-none cursor-pointer"
                  >
                    <option value="work">💼 Work (Blue)</option>
                    <option value="personal">🏠 Personal (Orange)</option>
                    <option value="health">🍀 Health (Green)</option>
                    <option value="finance">🪙 Finance (Purple)</option>
                    <option value="education">🎓 Education (Yellow)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  Priority
                </label>
                <div className="relative">
                  <select
                    id="task-priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm appearance-none cursor-pointer"
                  >
                    <option value="low">🟢 Low Priority</option>
                    <option value="medium">🟡 Medium Priority</option>
                    <option value="high">🔴 High Priority</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date
                </label>
                <input
                  id="task-date-input"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm"
                />
              </div>

              {/* Time Fields */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Start
                  </label>
                  <input
                    id="task-starttime-input"
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> End
                  </label>
                  <input
                    id="task-endtime-input"
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm"
                  />
                </div>
              </div>

              {/* Repeat Option */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" /> Repeat Option
                </label>
                <div className="relative">
                  <select
                    id="task-repeat-select"
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value as RepeatOption)}
                    className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm appearance-none cursor-pointer"
                  >
                    <option value="none">🔁 No Repeat</option>
                    <option value="daily">🔁 Every Day</option>
                    <option value="weekly">🔁 Every Week</option>
                    <option value="monthly">🔁 Every Month</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                    <svg className="fill-current h-4 w-4" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Location
                </label>
                <input
                  id="task-location-input"
                  type="text"
                  placeholder="e.g. London Office, Zoom, Gym"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm"
                />
              </div>
            </div>

            {/* Toggle Reminder and Attachment Area */}
            <div className="p-4 rounded-2xl bg-gray-50/50 dark:bg-black/20 border border-gray-200/30 dark:border-white/5 space-y-4">
              {/* Reminder toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-500">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">Alert Notifications</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Receive browser alarm indicators before the task starts</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    id="task-reminder-toggle"
                    type="checkbox"
                    checked={reminder}
                    onChange={(e) => setReminder(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-500"></div>
                </label>
              </div>

              {/* Attachments input */}
              <div className="border-t border-gray-200/30 dark:border-white/5 pt-3">
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5" /> Document Attachments
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    id="task-attachment-input"
                    type="text"
                    placeholder="e.g. presentation_slides.pdf"
                    value={newAttachmentName}
                    onChange={(e) => setNewAttachmentName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAttachment();
                      }
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-white/60 dark:bg-black/30 border border-gray-200/50 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-xs"
                  />
                  <button
                    id="add-attachment-btn"
                    type="button"
                    onClick={handleAddAttachment}
                    className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium text-xs transition-colors"
                  >
                    Add
                  </button>
                </div>

                {/* Attachments List */}
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {attachments.map((attach, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-black/40 border border-gray-200/60 dark:border-white/5 text-[11px] font-mono text-gray-600 dark:text-gray-300 shadow-sm"
                      >
                        <Paperclip className="w-3 h-3 text-gray-400" />
                        <span className="truncate max-w-[140px]">{attach.name}</span>
                        <span className="text-gray-400 text-[10px]">({attach.size})</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(index)}
                          className="ml-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-200/40 dark:border-white/10 pt-4 mt-8">
              <button
                id="cancel-modal-btn"
                type="button"
                onClick={() => {
                  setPrefilledDateForModal(null);
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-white/10 hover:bg-gray-100/50 dark:hover:bg-white/5 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                id="save-task-btn"
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2"
              >
                {editingTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
