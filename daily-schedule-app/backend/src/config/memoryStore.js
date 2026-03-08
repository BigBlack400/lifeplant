// In-memory data store for demo purposes (when MongoDB is not available)
// This is a simple implementation for testing and demonstration

const users = new Map();
const tasks = new Map();
const events = new Map();

let userIdCounter = 1;
let taskIdCounter = 1;
let eventIdCounter = 1;

// User operations
exports.createUser = async (userData) => {
  const id = String(userIdCounter++);
  const user = {
    _id: id,
    id: id,
    ...userData,
    avatar: userData.avatar || '',
    preferences: userData.preferences || {
      theme: 'light',
      notifications: { email: true, push: true },
      timezone: 'UTC'
    },
    role: userData.role || 'user',
    createdAt: new Date()
  };
  users.set(id, user);
  return user;
};

exports.findUserByEmail = async (email) => {
  for (const user of users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
};

exports.findUserById = async (id) => {
  return users.get(id) || null;
};

exports.updateUser = async (id, updateData) => {
  const user = users.get(id);
  if (!user) return null;
  
  const updatedUser = {
    ...user,
    ...updateData,
    preferences: updateData.preferences ? { ...user.preferences, ...updateData.preferences } : user.preferences
  };
  users.set(id, updatedUser);
  return updatedUser;
};

// Task operations
exports.createTask = async (taskData) => {
  const id = String(taskIdCounter++);
  const task = {
    _id: id,
    id: id,
    ...taskData,
    status: taskData.status || 'pending',
    category: taskData.category || 'other',
    priority: taskData.priority || 'medium',
    notes: taskData.notes || [],
    attachments: taskData.attachments || [],
    links: taskData.links || [],
    assignedTo: taskData.assignedTo || [],
    sharedWith: taskData.sharedWith || [],
    reminders: taskData.reminders || [],
    createdAt: new Date(),
    updatedAt: new Date()
  };
  tasks.set(id, task);
  return task;
};

exports.findTasks = async (query) => {
  let results = Array.from(tasks.values());
  
  if (query.user) {
    results = results.filter(t => t.user === query.user);
  }
  if (query.status) {
    results = results.filter(t => t.status === query.status);
  }
  if (query.category) {
    results = results.filter(t => t.category === query.category);
  }
  if (query.priority) {
    results = results.filter(t => t.priority === query.priority);
  }
  
  // Sort by createdAt descending
  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return results;
};

exports.findTaskById = async (id) => {
  return tasks.get(id) || null;
};

exports.updateTask = async (id, updateData) => {
  const task = tasks.get(id);
  if (!task) return null;
  
  const updatedTask = {
    ...task,
    ...updateData,
    updatedAt: new Date()
  };
  
  // Set completedAt when status changes to completed
  if (updateData.status === 'completed' && !updatedTask.completedAt) {
    updatedTask.completedAt = new Date();
  }
  
  tasks.set(id, updatedTask);
  return updatedTask;
};

exports.deleteTask = async (id) => {
  return tasks.delete(id);
};

// Event operations
exports.createEvent = async (eventData) => {
  const id = String(eventIdCounter++);
  const event = {
    _id: id,
    id: id,
    ...eventData,
    isAllDay: eventData.isAllDay || false,
    isRecurring: eventData.isRecurring || false,
    color: eventData.color || '#4A90E2',
    attendees: eventData.attendees || [],
    reminders: eventData.reminders || [],
    source: eventData.source || 'internal',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  events.set(id, event);
  return event;
};

exports.findEvents = async (query) => {
  let results = Array.from(events.values());
  
  if (query.user) {
    results = results.filter(e => e.user === query.user);
  }
  
  // Sort by startDate ascending
  results.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  
  return results;
};

exports.findEventById = async (id) => {
  return events.get(id) || null;
};

exports.updateEvent = async (id, updateData) => {
  const event = events.get(id);
  if (!event) return null;
  
  const updatedEvent = {
    ...event,
    ...updateData,
    updatedAt: new Date()
  };
  events.set(id, updatedEvent);
  return updatedEvent;
};

exports.deleteEvent = async (id) => {
  return events.delete(id);
};

// Analytics helpers
exports.getTaskStats = async (userId) => {
  const allTasks = Array.from(tasks.values()).filter(t => t.user === userId);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter(t => t.status === 'completed').length;
  const pendingTasks = allTasks.filter(t => t.status === 'pending').length;
  const inProgressTasks = allTasks.filter(t => t.status === 'in-progress').length;
  
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Tasks by category
  const tasksByCategory = {};
  allTasks.forEach(t => {
    tasksByCategory[t.category] = (tasksByCategory[t.category] || 0) + 1;
  });
  
  // Tasks by priority
  const tasksByPriority = {};
  allTasks.forEach(t => {
    tasksByPriority[t.priority] = (tasksByPriority[t.priority] || 0) + 1;
  });
  
  // Completed in last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const completedLastWeek = allTasks.filter(t => 
    t.status === 'completed' && 
    t.completedAt && 
    new Date(t.completedAt) >= sevenDaysAgo
  ).length;
  
  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    completionRate,
    completedLastWeek,
    tasksByCategory: Object.entries(tasksByCategory).map(([key, value]) => ({ _id: key, count: value })),
    tasksByPriority: Object.entries(tasksByPriority).map(([key, value]) => ({ _id: key, count: value }))
  };
};

console.log('In-memory data store initialized');
