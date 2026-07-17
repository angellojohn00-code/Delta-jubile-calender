import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Robust sanitization helper functions to strip copy-pasted clutter (such as trailing "Copy", labels, quotes, or whitespace)
function sanitizeSupabaseUrl(url: string | undefined): string | null {
  if (!url) return null;
  let cleaned = url.trim();
  // Remove enclosing quotes
  cleaned = cleaned.replace(/^['"]|['"]$/g, '');
  // Match http:// or https:// followed by non-space characters
  const match = cleaned.match(/https?:\/\/[^\s]+/);
  if (match) {
    let result = match[0];
    if (result.endsWith('/')) {
      result = result.slice(0, -1);
    }
    return result;
  }
  return null;
}

function sanitizeSupabaseKey(key: string | undefined): string | null {
  if (!key) return null;
  let cleaned = key.trim();
  // Remove enclosing quotes
  cleaned = cleaned.replace(/^['"]|['"]$/g, '');
  // Split by whitespace and take first part (JWT token cannot contain spaces)
  const parts = cleaned.split(/\s+/);
  if (parts.length > 0) {
    const mainKey = parts[0];
    if (mainKey.length > 20) {
      return mainKey;
    }
  }
  return null;
}

// Lazy-initialized Supabase Client
let supabaseClient: any = null;

function isSupabaseConfigured() {
  const url = sanitizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = sanitizeSupabaseKey(process.env.SUPABASE_ANON_KEY);
  if (!url || !key) return false;
  
  // Exclude common placeholders or empty values
  if (
    url.startsWith("YOUR_") || 
    url.startsWith("<") || 
    url.includes("placeholder") ||
    url === "undefined"
  ) {
    return false;
  }
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function getSupabase() {
  const url = sanitizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = sanitizeSupabaseKey(process.env.SUPABASE_ANON_KEY);

  if (!isSupabaseConfigured() || !url || !key) {
    throw new Error("Supabase connection is not fully or correctly configured. Please provide a valid SUPABASE_URL (starting with https://) and SUPABASE_ANON_KEY.");
  }

  if (!supabaseClient) {
    try {
      supabaseClient = createClient(url, key);
    } catch (err: any) {
      console.error("Failed to initialize Supabase client:", err);
      throw new Error(`Failed to initialize Supabase: ${err.message}`);
    }
  }
  return supabaseClient;
}

// Local in-memory users list for offline/development fallback
interface LocalUser {
  id: string;
  email: string;
  password?: string;
  name?: string;
}
const localUsers: LocalUser[] = [];

// API Routes

// 1. Supabase Status Check
app.get("/api/supabase-status", (req, res) => {
  const configured = isSupabaseConfigured();
  const sanitizedUrl = sanitizeSupabaseUrl(process.env.SUPABASE_URL);
  res.json({
    configured,
    url: sanitizedUrl || undefined,
  });
});

// 2. Auth Signup
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    if (isSupabaseConfigured()) {
      const client = getSupabase();
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split("@")[0],
          }
        }
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      const user = data.user;
      const session = data.session;

      // If session is null, email confirmation is active in Supabase Auth
      if (!session) {
        return res.status(201).json({
          emailVerificationRequired: true,
          email: user?.email || email,
          name: user?.user_metadata?.name || name || email.split("@")[0]
        });
      }

      return res.status(201).json({
        id: user?.id,
        email: user?.email,
        name: user?.user_metadata?.name || name || email.split("@")[0],
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || email)}`
      });
    } else {
      // Local development/offline fallback
      const exists = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return res.status(400).json({ error: "A user with this email is already registered locally." });
      }

      const newUser: LocalUser = {
        id: `local-usr-${Date.now()}`,
        email: email.toLowerCase(),
        password, // Saved plain text in mock server memory for demonstration ease
        name: name || email.split("@")[0],
      };
      localUsers.push(newUser);

      return res.status(201).json({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newUser.name || "")}`
      });
    }
  } catch (err: any) {
    console.error("Signup Endpoint Error:", err);
    res.status(500).json({ error: err.message || "An unexpected error occurred during signup." });
  }
});

// 3. Auth Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    if (isSupabaseConfigured()) {
      const client = getSupabase();
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      const user = data.user;
      return res.json({
        id: user?.id,
        email: user?.email,
        name: user?.user_metadata?.name || email.split("@")[0],
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.user_metadata?.name || email)}`
      });
    } else {
      // Local development/offline fallback
      const user = localUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      return res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name || "")}`
      });
    }
  } catch (err: any) {
    console.error("Login Endpoint Error:", err);
    res.status(500).json({ error: err.message || "An unexpected error occurred during login." });
  }
});

// 4. Fetch Tasks (scoped by x-user-id header)
app.get("/api/tasks", async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: "Supabase connection is not configured yet. Add credentials in your settings." });
    }

    const client = getSupabase();
    const userId = req.headers["x-user-id"] as string;

    let query = client.from("tasks").select("*");
    if (userId) {
      query = query.eq("user_id", userId);
    }

    let { data, error } = await query.order("created_at", { ascending: false });

    // Fallback if 'user_id' column doesn't exist in the database table yet
    if (error && (error.code === "42703" || error.message?.includes("column \"user_id\" does not exist"))) {
      console.warn("Table does not have 'user_id' column. Falling back to global task fetch.");
      const fallbackResult = await client
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });
      data = fallbackResult.data;
      error = fallbackResult.error;
    }

    if (error) {
      console.error("Supabase SELECT Error:", error);
      return res.status(500).json({ error: error.message, code: error.code, hint: error.hint });
    }

    res.json(data || []);
  } catch (err: any) {
    console.error("Fetch tasks handler crash:", err);
    res.status(500).json({ error: err.message || "An unexpected database handler crash occurred." });
  }
});

// Helper to fill default values for tasks to ensure Supabase NOT NULL constraints are satisfied
function fillTaskDefaults(task: any) {
  const result = { ...task };
  if (!result.id) {
    result.id = `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  if (!result.title) result.title = "Untitled Task";
  if (result.completed === undefined || result.completed === null) result.completed = false;
  if (!result.category) result.category = "work";
  if (!result.date) result.date = new Date().toISOString().split("T")[0];
  if (!result.startTime) result.startTime = "09:00";
  if (!result.endTime) result.endTime = "10:00";
  if (result.reminder === undefined || result.reminder === null) result.reminder = false;
  if (!result.priority) result.priority = "medium";
  if (!result.repeat) result.repeat = "none";
  if (result.description === undefined || result.description === null) result.description = "";
  if (result.location === undefined || result.location === null) result.location = "";
  if (result.attachments === undefined || result.attachments === null || !Array.isArray(result.attachments)) {
    result.attachments = [];
  }
  return result;
}

// 5. Create Task (associates with x-user-id if present)
app.post("/api/tasks", async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: "Supabase connection is not configured." });
    }

    const client = getSupabase();
    const userId = req.headers["x-user-id"] as string;
    const taskData = fillTaskDefaults(req.body);

    if (userId) {
      taskData.user_id = userId;
    }

    let { data, error } = await client
      .from("tasks")
      .insert([taskData])
      .select();

    // Fallback if 'user_id' column doesn't exist in the database table yet
    if (error && (error.code === "42703" || error.message?.includes("column \"user_id\" does not exist"))) {
      console.warn("Table does not have 'user_id' column. Falling back to insert without user_id.");
      delete taskData.user_id;
      const fallbackResult = await client
        .from("tasks")
        .insert([taskData])
        .select();
      data = fallbackResult.data;
      error = fallbackResult.error;
    }

    if (error) {
      console.error("Supabase INSERT Error:", error);
      return res.status(500).json({ error: error.message, code: error.code, hint: error.hint });
    }

    if (!data || data.length === 0) {
      return res.status(500).json({ error: "Failed to retrieve the inserted task." });
    }

    res.status(201).json(data[0]);
  } catch (err: any) {
    console.error("Create task handler crash:", err);
    res.status(500).json({ error: err.message });
  }
});

// 6. Update Task (scopes edit to owned tasks if x-user-id is present)
app.put("/api/tasks/:id", async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: "Supabase connection is not configured." });
    }

    const client = getSupabase();
    const { id } = req.params;
    const userId = req.headers["x-user-id"] as string;
    const taskUpdates = fillTaskDefaults(req.body);

    // Make sure id matches param
    taskUpdates.id = id;

    let query = client.from("tasks").update(taskUpdates).eq("id", id);
    if (userId) {
      query = query.eq("user_id", userId);
    }

    let { data, error } = await query.select();

    // Fallback if 'user_id' column doesn't exist in the database table yet
    if (error && (error.code === "42703" || error.message?.includes("column \"user_id\" does not exist"))) {
      console.warn("Table does not have 'user_id' column. Falling back to global task update.");
      const fallbackResult = await client
        .from("tasks")
        .update(taskUpdates)
        .eq("id", id)
        .select();
      data = fallbackResult.data;
      error = fallbackResult.error;
    }

    if (error) {
      console.error("Supabase UPDATE Error:", error);
      return res.status(500).json({ error: error.message, code: error.code, hint: error.hint });
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json(data[0]);
  } catch (err: any) {
    console.error("Update task handler crash:", err);
    res.status(500).json({ error: err.message });
  }
});

// 7. Delete Task (scopes deletion to owned tasks if x-user-id is present)
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(503).json({ error: "Supabase connection is not configured." });
    }

    const client = getSupabase();
    const { id } = req.params;
    const userId = req.headers["x-user-id"] as string;

    let query = client.from("tasks").delete().eq("id", id);
    if (userId) {
      query = query.eq("user_id", userId);
    }

    let { error } = await query;

    // Fallback if 'user_id' column doesn't exist in the database table yet
    if (error && (error.code === "42703" || error.message?.includes("column \"user_id\" does not exist"))) {
      console.warn("Table does not have 'user_id' column. Falling back to global task delete.");
      const fallbackResult = await client
        .from("tasks")
        .delete()
        .eq("id", id);
      error = fallbackResult.error;
    }

    if (error) {
      console.error("Supabase DELETE Error:", error);
      return res.status(500).json({ error: error.message, code: error.code, hint: error.hint });
    }

    res.json({ success: true, id });
  } catch (err: any) {
    console.error("Delete task handler crash:", err);
    res.status(500).json({ error: err.message });
  }
});

// Vite Middleware & SPA serving
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://0.0.0.0:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Error starting full-stack server:", err);
});
