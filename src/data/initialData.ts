import { Task, Goal, Holiday } from '../types';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Client Strategy Kick-off',
    description: 'Initial review of deliverables and design system feedback with the key stakeholders.',
    category: 'work',
    date: '2026-07-15',
    startTime: '09:00',
    endTime: '10:30',
    reminder: true,
    priority: 'high',
    repeat: 'none',
    location: 'Zoom Conference',
    attachments: [
      { name: 'design_brief.pdf', size: '2.4 MB', type: 'application/pdf' },
      { name: 'timeline.xlsx', size: '1.1 MB', type: 'spreadsheet' }
    ],
    completed: false
  },
  {
    id: 'task-2',
    title: 'Cardio & Strength Training',
    description: 'Interval running and upper-body focus session with the personal trainer.',
    category: 'health',
    date: '2026-07-15',
    startTime: '11:00',
    endTime: '12:00',
    reminder: false,
    priority: 'medium',
    repeat: 'daily',
    location: 'Equinox Gym',
    completed: true
  },
  {
    id: 'task-3',
    title: 'Q3 Financial Strategy Audit',
    description: 'Review expenses, revenue forecasts, and prepare final reports for presentation.',
    category: 'finance',
    date: '2026-07-15',
    startTime: '14:00',
    endTime: '15:30',
    reminder: true,
    priority: 'high',
    repeat: 'none',
    location: 'Boardroom B',
    attachments: [
      { name: 'q3_ledger.csv', size: '420 KB', type: 'csv' }
    ],
    completed: false
  },
  {
    id: 'task-4',
    title: 'Daily Team Sync Up',
    description: 'Quick sync-up regarding the active sprint, blockages, and milestone goals.',
    category: 'work',
    date: '2026-07-15',
    startTime: '16:00',
    endTime: '16:30',
    reminder: false,
    priority: 'low',
    repeat: 'daily',
    location: 'Slack Huddle',
    completed: false
  },
  {
    id: 'task-5',
    title: 'Grocery Run & Meal Prep',
    description: 'Purchase organic greens, proteins, and meal-prep for the busy week ahead.',
    category: 'personal',
    date: '2026-07-15',
    startTime: '18:00',
    endTime: '19:30',
    reminder: false,
    priority: 'low',
    repeat: 'none',
    location: 'Whole Foods Market',
    completed: true
  },
  // Surrounding tasks for other dates
  {
    id: 'task-6',
    title: 'Dentist Checkup',
    description: 'Bi-annual dental hygiene cleaning and consultation.',
    category: 'health',
    date: '2026-07-16',
    startTime: '10:00',
    endTime: '11:00',
    reminder: true,
    priority: 'medium',
    repeat: 'none',
    location: 'Dental Wellness Suite 402',
    completed: false
  },
  {
    id: 'task-7',
    title: 'JavaScript Performance Workshop',
    description: 'Self-paced course on memory leak debugging and runtime speed optimization.',
    category: 'education',
    date: '2026-07-16',
    startTime: '14:00',
    endTime: '16:00',
    reminder: true,
    priority: 'low',
    repeat: 'weekly',
    location: 'FrontendMasters Academy',
    completed: false
  },
  {
    id: 'task-8',
    title: 'Project Alpha Final Handover',
    description: 'Compile production assets and transfer repository ownership to the client.',
    category: 'work',
    date: '2026-07-17',
    startTime: '15:00',
    endTime: '17:00',
    reminder: true,
    priority: 'high',
    repeat: 'none',
    location: 'Client Offices',
    completed: false
  },
  {
    id: 'task-9',
    title: 'Monthly Budget Reconciliation',
    description: 'Audit personal accounts, subscription expenses, and log savings goal progress.',
    category: 'finance',
    date: '2026-07-12',
    startTime: '09:00',
    endTime: '10:30',
    reminder: false,
    priority: 'medium',
    repeat: 'monthly',
    completed: true
  },
  {
    id: 'task-10',
    title: 'Family Birthday Dinner',
    description: 'Celebrating Sarah’s birthday with family at the Italian Bistro.',
    category: 'personal',
    date: '2026-07-11',
    startTime: '19:00',
    endTime: '21:30',
    reminder: true,
    priority: 'medium',
    repeat: 'none',
    location: 'Bella Italia',
    completed: true
  }
];

export const INITIAL_GOALS: Goal[] = [
  { id: 'g-1', title: 'Sprint Task Completion', current: 14, target: 18, category: 'work' },
  { id: 'g-2', title: 'Gym Workout Frequency', current: 8, target: 12, category: 'health' },
  { id: 'g-3', title: 'Education/Skill Reading', current: 5, target: 8, category: 'education' },
  { id: 'g-4', title: 'Monthly Savings Target', current: 1200, target: 1500, category: 'finance' }
];

export const INITIAL_HOLIDAYS: Holiday[] = [
  { date: '2026-07-04', name: 'Independence Day', type: 'holiday' },
  { date: '2026-07-15', name: 'Mid-Year Reflection Day', type: 'important' },
  { date: '2026-07-26', name: 'Parents\' Day', type: 'important' },
  { date: '2026-08-01', name: 'Summer Solstice Break', type: 'holiday' },
  { date: '2025-10-31', name: 'Halloween', type: 'holiday' },
  { date: '2025-10-13', name: 'Columbus Day', type: 'holiday' }
];
