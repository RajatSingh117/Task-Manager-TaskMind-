// ─── Users ───────────────────────────────────────────────
export const users = [
  {
    id: 1,
    name: 'Arjun Mehta',
    email: 'admin@example.com',
    password: 'password',
    role: 'Admin',
  },
  {
    id: 2,
    name: 'Priya Sharma',
    email: 'member@example.com',
    password: 'password',
    role: 'Member',
  },
  {
    id: 3,
    name: 'Rohit Kapoor',
    email: 'rohit@example.com',
    password: 'password',
    role: 'Member',
  },
  {
    id: 4,
    name: 'Ananya Iyer',
    email: 'ananya@example.com',
    password: 'password',
    role: 'Member',
  },
];

// ─── Projects ────────────────────────────────────────────
export const projects = [
  {
    id: 1,
    title: 'Website Redesign',
    description: 'Complete overhaul of the corporate website with a modern, responsive design and improved user experience.',
    status: 'In Progress',
    members: [1, 2, 3],
    progress: 65,
    dueDate: '2026-06-15',
    tasksCount: 4,
    completedTasksCount: 1,
  },
  {
    id: 2,
    title: 'Mobile App V2',
    description: 'Launch version 2 of our flagship mobile application for iOS and Android with new features.',
    status: 'Planning',
    members: [1, 4],
    progress: 15,
    dueDate: '2026-07-20',
    tasksCount: 3,
    completedTasksCount: 0,
  },
  {
    id: 3,
    title: 'Marketing Campaign',
    description: 'Q3 digital marketing campaign including social media, email, and content marketing materials.',
    status: 'Completed',
    members: [2, 3, 4],
    progress: 100,
    dueDate: '2026-05-10',
    tasksCount: 3,
    completedTasksCount: 3,
  },
];

// ─── Tasks ───────────────────────────────────────────────
export const tasks = [
  {
    id: 1,
    title: 'Design Homepage Mockups',
    description: 'Create high-fidelity mockups for the new homepage layout.',
    projectId: 1,
    status: 'Completed',
    priority: 'High',
    assigneeId: 2,
    dueDate: '2026-05-15',
    createdAt: '2026-04-20',
    progress: 100,
    activity: [
      {
        id: '1-a1',
        userId: 2,
        userName: 'Priya Sharma',
        message: 'Homepage mockups approved by design lead',
        status: 'Completed',
        progress: 100,
        timestamp: '2026-05-14T16:30:00.000Z',
      },
    ],
  },
  {
    id: 2,
    title: 'Develop Navigation Component',
    description: 'Build the responsive navigation bar with mobile menu support.',
    projectId: 1,
    status: 'In Progress',
    priority: 'Medium',
    assigneeId: 1,
    dueDate: '2026-05-28',
    createdAt: '2026-04-25',
    progress: 55,
    activity: [
      {
        id: '2-a1',
        userId: 1,
        userName: 'Arjun Mehta',
        message: 'Mobile menu breakpoints implemented',
        status: 'In Progress',
        progress: 55,
        timestamp: '2026-05-18T11:00:00.000Z',
      },
    ],
  },
  {
    id: 3,
    title: 'Setup Authentication Flow',
    description: 'Implement login, signup, and password reset with JWT tokens.',
    projectId: 2,
    status: 'Todo',
    priority: 'High',
    assigneeId: 1,
    dueDate: '2026-06-05',
    createdAt: '2026-05-01',
    progress: 0,
  },
  {
    id: 4,
    title: 'Write Blog Posts for Launch',
    description: 'Draft 5 blog posts for the product launch campaign.',
    projectId: 3,
    status: 'Completed',
    priority: 'Low',
    assigneeId: 2,
    dueDate: '2026-05-01',
    createdAt: '2026-04-10',
    progress: 100,
  },
  {
    id: 5,
    title: 'Define Database Schema',
    description: 'Design and document the PostgreSQL schema for V2 features.',
    projectId: 2,
    status: 'Todo',
    priority: 'High',
    assigneeId: 4,
    dueDate: '2026-06-10',
    createdAt: '2026-05-02',
    progress: 0,
  },
  {
    id: 6,
    title: 'SEO Optimization Audit',
    description: 'Run a full SEO audit and implement key recommendations.',
    projectId: 3,
    status: 'Completed',
    priority: 'Medium',
    assigneeId: 3,
    dueDate: '2026-05-08',
    createdAt: '2026-04-15',
    progress: 100,
  },
  {
    id: 7,
    title: 'User Testing Sessions',
    description: 'Conduct 3 rounds of user testing with the new design prototype.',
    projectId: 1,
    status: 'Review',
    priority: 'Medium',
    assigneeId: 2,
    dueDate: '2026-05-18',
    createdAt: '2026-04-28',
    progress: 80,
    activity: [
      {
        id: '7-a1',
        userId: 2,
        userName: 'Priya Sharma',
        message: 'Round 2 testing notes documented — awaiting sign-off',
        status: 'Review',
        progress: 80,
        timestamp: '2026-05-17T09:15:00.000Z',
      },
    ],
  },
  {
    id: 8,
    title: 'Review App Analytics Dashboard',
    description: 'Analyze user behaviour data and prepare insights report.',
    projectId: 2,
    status: 'Todo',
    priority: 'Low',
    assigneeId: 1,
    dueDate: '2026-07-01',
    createdAt: '2026-05-05',
    progress: 0,
  },
  {
    id: 9,
    title: 'Finalize Brand Assets',
    description: 'Complete all brand asset exports for the new website.',
    projectId: 1,
    status: 'In Progress',
    priority: 'High',
    assigneeId: 3,
    dueDate: '2026-05-20',
    createdAt: '2026-05-01',
    progress: 45,
    activity: [
      {
        id: '9-a1',
        userId: 3,
        userName: 'Rohit Kapoor',
        message: 'Logo exports delivered — icon set in progress',
        status: 'In Progress',
        progress: 45,
        timestamp: '2026-05-19T14:00:00.000Z',
      },
    ],
  },
  {
    id: 10,
    title: 'Social Media Content Calendar',
    description: 'Create and schedule 30 days of social media content.',
    projectId: 3,
    status: 'Completed',
    priority: 'Medium',
    assigneeId: 4,
    dueDate: '2026-05-09',
    createdAt: '2026-04-12',
    progress: 100,
  },
];

// ─── Dashboard Statistics (computed) ─────────────────────
export const getDashboardStats = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const norm = (s) => (s === 'Pending' ? 'Todo' : s);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => norm(t.status) === 'Completed').length;
  const todoTasks = tasks.filter((t) => norm(t.status) === 'Todo').length;
  const inProgressTasks = tasks.filter((t) => norm(t.status) === 'In Progress').length;
  const reviewTasks = tasks.filter((t) => norm(t.status) === 'Review').length;
  const overdueTasks = tasks.filter((t) => {
    const due = new Date(t.dueDate);
    due.setHours(0, 0, 0, 0);
    return norm(t.status) !== 'Completed' && due < today;
  }).length;

  return {
    totalTasks,
    completedTasks,
    pendingTasks: todoTasks,
    todoTasks,
    inProgressTasks,
    reviewTasks,
    overdueTasks,
  };
};

// ─── Helper: get user by ID ─────────────────────────────
export const getUserById = (id) => users.find((u) => u.id === id);

// ─── Helper: get project by ID ──────────────────────────
export const getProjectById = (id) => projects.find((p) => p.id === id);
