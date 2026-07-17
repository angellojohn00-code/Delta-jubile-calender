import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, Goal, Holiday, User } from '../types';
import { INITIAL_TASKS, INITIAL_GOALS, INITIAL_HOLIDAYS } from '../data/initialData';
import { createClient } from '@supabase/supabase-js';

// Lazily initialized direct browser-to-Supabase client for static builds/Vercel
let directSupabase: any = null;
const getDirectSupabase = () => {
  const metaEnv = (import.meta as any).env || {};
  const url = metaEnv.VITE_SUPABASE_URL;
  const key = metaEnv.VITE_SUPABASE_ANON_KEY;
  if (!url || !key || url === 'undefined' || key === 'undefined' || url.startsWith('YOUR_') || url.startsWith('<')) {
    return null;
  }
  if (!directSupabase) {
    try {
      directSupabase = createClient(url, key);
    } catch (e) {
      console.error('Failed to init direct client-side Supabase client:', e);
    }
  }
  return directSupabase;
};

interface AppContextType {
  tasks: Task[];
  goals: Goal[];
  holidays: Holiday[];
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  activeTab: 'home' | 'calendar' | 'tasks' | 'analytics' | 'settings';
  setActiveTab: (tab: 'home' | 'calendar' | 'tasks' | 'analytics' | 'settings') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (darkMode: boolean) => void;
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  prefilledDateForModal: string | null;
  setPrefilledDateForModal: (date: string | null) => void;
  supabaseConfigured: boolean;
  supabaseUrl: string;
  isDbLoading: boolean;
  supabaseError: string | null;
  fetchTasksFromSupabase: (userIdOverride?: string) => Promise<void>;
  syncLocalTasksToSupabase: () => Promise<void>;
  
  // Auth state & actions
  currentUser: User | null;
  authLoading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;
  emailVerificationPending: string | null;
  setEmailVerificationPending: (email: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial tasks from localStorage or fall back to INITIAL_TASKS
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('premium_calendar_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  // Load goals from localStorage or fall back to INITIAL_GOALS
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('premium_calendar_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  // Theme settings (Default: Light off-white, toggleable to Elegant dark)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('premium_calendar_darkmode');
    return saved ? JSON.parse(saved) === true : false;
  });

  const [selectedDate, setSelectedDate] = useState<string>('2026-07-15');
  const [activeTab, setActiveTab] = useState<'home' | 'calendar' | 'tasks' | 'analytics' | 'settings'>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [prefilledDateForModal, setPrefilledDateForModal] = useState<string | null>(null);

  // Supabase Status State
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean>(false);
  const [supabaseUrl, setSupabaseUrl] = useState<string>('');
  const [isDbLoading, setIsDbLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('premium_calendar_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [emailVerificationPending, setEmailVerificationPending] = useState<string | null>(null);

  // Sync user state to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('premium_calendar_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('premium_calendar_user');
    }
  }, [currentUser]);

  // Check status and pull tasks on load / when user changes
  useEffect(() => {
    const checkStatus = async () => {
      // 1. Check if client-side direct connection variables are present (e.g. when deployed on Vercel)
      const directClient = getDirectSupabase();
      if (directClient) {
        console.log('Using client-side direct Supabase connection.');
        setSupabaseConfigured(true);
        setSupabaseUrl(((import.meta as any).env || {}).VITE_SUPABASE_URL || '');
        if (currentUser?.id) {
          fetchTasksFromSupabase();
        }
        return;
      }

      // 2. Otherwise fall back to secure backend server proxy
      try {
        const res = await fetch('/api/supabase-status');
        const contentType = res.headers.get('content-type');
        if (!res.ok || (contentType && contentType.includes('text/html'))) {
          console.warn('API status endpoint returned non-JSON. Standing by in offline mode.');
          setSupabaseConfigured(false);
          return;
        }

        const data = await res.json();
        setSupabaseConfigured(data.configured);
        if (data.url) {
          setSupabaseUrl(data.url);
        }
        if (data.configured && currentUser?.id) {
          fetchTasksFromSupabase();
        }
      } catch (err) {
        console.error('Error verifying Supabase server integration:', err);
        setSupabaseConfigured(false);
      }
    };
    checkStatus();
  }, [currentUser?.id]);

  const fetchTasksFromSupabase = async (userIdOverride?: string) => {
    const activeUserId = userIdOverride || currentUser?.id;
    if (!activeUserId) return;

    setIsDbLoading(true);
    setSupabaseError(null);
    try {
      // Direct browser-to-Supabase call (Vercel mode)
      const directClient = getDirectSupabase();
      if (directClient) {
        const { data, error } = await directClient
          .from('tasks')
          .select('*')
          .eq('user_id', activeUserId)
          .order('created_at', { ascending: false });

        if (error) {
          // Table or column user_id does not exist fallback
          const { data: fbData, error: fbError } = await directClient
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: false });
          if (fbError) throw new Error(fbError.message);
          setTasks(fbData || []);
        } else {
          setTasks(data || []);
        }
        return;
      }

      // Backend proxy call (Server-mediated mode)
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (activeUserId) {
        headers['x-user-id'] = activeUserId;
      }

      const res = await fetch('/api/tasks', { headers });
      const contentType = res.headers.get('content-type');
      if (!res.ok || (contentType && contentType.includes('text/html'))) {
        throw new Error(!res.ok ? `HTTP ${res.status} returned` : 'Server response is not valid JSON. Backend might be inactive.');
      }
      const data = await res.json();
      setTasks(data);
    } catch (err: any) {
      console.error('Error loading Supabase tasks:', err);
      setSupabaseError(err.message || 'Could not fetch tasks from Supabase.');
    } finally {
      setIsDbLoading(false);
    }
  };

  const syncLocalTasksToSupabase = async () => {
    if (!supabaseConfigured) return;
    setIsDbLoading(true);
    setSupabaseError(null);
    try {
      // Direct browser-to-Supabase sync (Vercel mode)
      const directClient = getDirectSupabase();
      if (directClient) {
        for (const task of tasks) {
          const { error } = await directClient
            .from('tasks')
            .insert([{
              ...task,
              user_id: currentUser?.id || null
            }]);
          if (error) throw new Error(error.message);
        }
        await fetchTasksFromSupabase();
        return;
      }

      // Backend proxy sync (Server-mediated mode)
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (currentUser?.id) {
        headers['x-user-id'] = currentUser.id;
      }

      for (const task of tasks) {
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers,
          body: JSON.stringify(task),
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `Failed to sync task: ${task.title}`);
        }
      }
      await fetchTasksFromSupabase();
    } catch (err: any) {
      console.error('Error during manual sync:', err);
      setSupabaseError(err.message || 'Sync operation failed.');
    } finally {
      setIsDbLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      // Direct browser-to-Supabase authentication (Vercel mode)
      const directClient = getDirectSupabase();
      if (directClient) {
        const { data, error } = await directClient.auth.signInWithPassword({
          email,
          password
        });
        if (error) {
          throw new Error(error.message);
        }
        const user = data.user;
        const userData: User = {
          id: user?.id || `sb-${Date.now()}`,
          email: user?.email || email,
          name: user?.user_metadata?.name || email.split('@')[0],
          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.user_metadata?.name || email)}`
        };
        setCurrentUser(userData);
        return true;
      }

      // Backend proxy authentication (Server-mediated mode)
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error("Local backend server is inactive or returning HTML. If running on Vercel, please add 'VITE_SUPABASE_URL' and 'VITE_SUPABASE_ANON_KEY' to your Vercel Project Environment Variables.");
      }

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Invalid credentials.');
      }
      const userData = await res.json();
      setCurrentUser(userData);
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      setAuthError(err.message || 'Failed to authenticate.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const signup = async (email: string, password: string, name?: string): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      // Direct browser-to-Supabase registration (Vercel mode)
      const directClient = getDirectSupabase();
      if (directClient) {
        const { data, error } = await directClient.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name || email.split('@')[0]
            }
          }
        });
        if (error) {
          throw new Error(error.message);
        }
        const user = data.user;
        const session = data.session;

        if (!session) {
          setEmailVerificationPending(user?.email || email);
        } else {
          const userData: User = {
            id: user?.id || `sb-${Date.now()}`,
            email: user?.email || email,
            name: user?.user_metadata?.name || name || email.split('@')[0],
            avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || email)}`
          };
          setCurrentUser(userData);
          setEmailVerificationPending(null);
        }
        return true;
      }

      // Backend proxy registration (Server-mediated mode)
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error("Local backend server is inactive or returning HTML. If running on Vercel, please add 'VITE_SUPABASE_URL' and 'VITE_SUPABASE_ANON_KEY' to your Vercel Project Environment Variables.");
      }

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to register account.');
      }
      const userData = await res.json();
      if (userData.emailVerificationRequired) {
        setEmailVerificationPending(userData.email || email);
      } else {
        setCurrentUser(userData);
        setEmailVerificationPending(null);
      }
      return true;
    } catch (err: any) {
      console.error('Signup error:', err);
      setAuthError(err.message || 'Failed to create user account.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    setAuthLoading(true);
    try {
      const directClient = getDirectSupabase();
      if (directClient) {
        await directClient.auth.signOut();
      }
      setCurrentUser(null);
      setTasks(INITIAL_TASKS);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  // Sync back to localStorage as fallback / extra persistence
  useEffect(() => {
    localStorage.setItem('premium_calendar_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('premium_calendar_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('premium_calendar_darkmode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const addTask = async (newTaskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`
    };

    if (supabaseConfigured) {
      try {
        setSupabaseError(null);

        // Direct browser-to-Supabase insert (Vercel mode)
        const directClient = getDirectSupabase();
        if (directClient) {
          const taskToInsert = {
            ...newTask,
            user_id: currentUser?.id || null
          };
          const { data, error } = await directClient
            .from('tasks')
            .insert([taskToInsert])
            .select();
          if (error) throw new Error(error.message);
          const created = data?.[0] || taskToInsert;
          setTasks((prev) => [created, ...prev]);
          return;
        }

        // Server-mediated proxy fallback (Server mode)
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (currentUser?.id) {
          headers['x-user-id'] = currentUser.id;
        }

        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers,
          body: JSON.stringify(newTask)
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `HTTP ${res.status}`);
        }
        const createdTask = await res.json();
        setTasks((prev) => [createdTask, ...prev]);
      } catch (err: any) {
        console.error('Failed to save to Supabase:', err);
        setSupabaseError(err.message || 'Error saving to database. Created locally instead.');
        setTasks((prev) => [newTask, ...prev]);
      }
    } else {
      setTasks((prev) => [newTask, ...prev]);
    }
  };

  const updateTask = async (updatedTask: Task) => {
    if (supabaseConfigured) {
      try {
        setSupabaseError(null);

        // Direct browser-to-Supabase update (Vercel mode)
        const directClient = getDirectSupabase();
        if (directClient) {
          const { data, error } = await directClient
            .from('tasks')
            .update(updatedTask)
            .eq('id', updatedTask.id)
            .select();
          if (error) throw new Error(error.message);
          const saved = data?.[0] || updatedTask;
          setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
          return;
        }

        // Server-mediated proxy fallback (Server mode)
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (currentUser?.id) {
          headers['x-user-id'] = currentUser.id;
        }

        const res = await fetch(`/api/tasks/${updatedTask.id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(updatedTask)
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `HTTP ${res.status}`);
        }
        const savedTask = await res.json();
        setTasks((prev) => prev.map((t) => (t.id === savedTask.id ? savedTask : t)));
      } catch (err: any) {
        console.error('Failed to update in Supabase:', err);
        setSupabaseError(err.message || 'Error updating database. Updated locally instead.');
        setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
      }
    } else {
      setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    }
  };

  const deleteTask = async (id: string) => {
    if (supabaseConfigured) {
      try {
        setSupabaseError(null);

        // Direct browser-to-Supabase delete (Vercel mode)
        const directClient = getDirectSupabase();
        if (directClient) {
          const { error } = await directClient
            .from('tasks')
            .delete()
            .eq('id', id);
          if (error) throw new Error(error.message);
          setTasks((prev) => prev.filter((t) => t.id !== id));
          return;
        }

        // Server-mediated proxy fallback (Server mode)
        const headers: Record<string, string> = {};
        if (currentUser?.id) {
          headers['x-user-id'] = currentUser.id;
        }

        const res = await fetch(`/api/tasks/${id}`, {
          method: 'DELETE',
          headers
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `HTTP ${res.status}`);
        }
        setTasks((prev) => prev.filter((t) => t.id !== id));
      } catch (err: any) {
        console.error('Failed to delete in Supabase:', err);
        setSupabaseError(err.message || 'Error deleting from database. Removed locally instead.');
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } else {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const targetTask = tasks.find((t) => t.id === id);
    if (!targetTask) return;

    const updatedTask = { ...targetTask, completed: !targetTask.completed };

    if (supabaseConfigured) {
      try {
        setSupabaseError(null);

        // Direct browser-to-Supabase update complete (Vercel mode)
        const directClient = getDirectSupabase();
        if (directClient) {
          const { error } = await directClient
            .from('tasks')
            .update({ completed: updatedTask.completed })
            .eq('id', id);
          if (error) throw new Error(error.message);
          setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
          return;
        }

        // Server-mediated proxy fallback (Server mode)
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (currentUser?.id) {
          headers['x-user-id'] = currentUser.id;
        }

        const res = await fetch(`/api/tasks/${id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({ completed: updatedTask.completed })
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || `HTTP ${res.status}`);
        }
        setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
      } catch (err: any) {
        console.error('Failed to toggle completion in Supabase:', err);
        setSupabaseError(err.message || 'Error updating database. Toggled locally instead.');
        setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
      }
    } else {
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    }
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, current: Math.min(progress, g.target) } : g))
    );
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        goals,
        holidays: INITIAL_HOLIDAYS,
        selectedDate,
        setSelectedDate,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        isDarkMode,
        setIsDarkMode,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        updateGoalProgress,
        isAddModalOpen,
        setIsAddModalOpen,
        prefilledDateForModal,
        setPrefilledDateForModal,
        supabaseConfigured,
        supabaseUrl,
        isDbLoading,
        supabaseError,
        fetchTasksFromSupabase,
        syncLocalTasksToSupabase,
        currentUser,
        authLoading,
        authError,
        login,
        signup,
        logout,
        setCurrentUser,
        emailVerificationPending,
        setEmailVerificationPending
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
