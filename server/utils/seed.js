import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

dotenv.config();

/**
 * Seed script — populates the database with demo data
 * matching the frontend's mockData.js.
 *
 * Run: npm run seed   (from the server/ directory)
 */
const seed = async () => {
  try {
    // ─── Connect ──────────────────────────────────────
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding');

    // ─── Clear existing data ──────────────────────────
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // ─── Seed Users ───────────────────────────────────
    const users = await User.create([
      {
        name: 'Arjun Mehta',
        email: 'admin@example.com',
        password: 'password',
        role: 'Admin',
      },
      {
        name: 'Priya Sharma',
        email: 'member@example.com',
        password: 'password',
        role: 'Member',
      },
      {
        name: 'Rohit Kapoor',
        email: 'rohit@example.com',
        password: 'password',
        role: 'Member',
      },
      {
        name: 'Ananya Iyer',
        email: 'ananya@example.com',
        password: 'password',
        role: 'Member',
      },
    ]);

    console.log(`👤 Created ${users.length} users`);

    // Map for easy reference
    const [arjun, priya, rohit, ananya] = users;

    // ─── Seed Projects ────────────────────────────────
    const projects = await Project.create([
      {
        title: 'Website Redesign',
        description:
          'Complete overhaul of the corporate website with a modern, responsive design and improved user experience.',
        status: 'In Progress',
        createdBy: arjun._id,
        members: [arjun._id, priya._id, rohit._id],
        progress: 65,
        dueDate: new Date('2026-06-15'),
      },
      {
        title: 'Mobile App V2',
        description:
          'Launch version 2 of our flagship mobile application for iOS and Android with new features.',
        status: 'Planning',
        createdBy: arjun._id,
        members: [arjun._id, ananya._id],
        progress: 15,
        dueDate: new Date('2026-07-20'),
      },
      {
        title: 'Marketing Campaign',
        description:
          'Q3 digital marketing campaign including social media, email, and content marketing materials.',
        status: 'Completed',
        createdBy: arjun._id,
        members: [priya._id, rohit._id, ananya._id],
        progress: 100,
        dueDate: new Date('2026-05-10'),
      },
    ]);

    console.log(`📁 Created ${projects.length} projects`);

    const [websiteRedesign, mobileApp, marketingCampaign] = projects;

    // ─── Seed Tasks ───────────────────────────────────
    const tasks = await Task.create([
      {
        title: 'Design Homepage Mockups',
        description: 'Create high-fidelity mockups for the new homepage layout.',
        projectId: websiteRedesign._id,
        status: 'Completed',
        priority: 'High',
        assigneeId: priya._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-15'),
        progress: 100,
        activity: [
          {
            userId: priya._id,
            userName: 'Priya Sharma',
            message: 'Homepage mockups approved by design lead',
            status: 'Completed',
            progress: 100,
            timestamp: new Date('2026-05-14T16:30:00.000Z'),
          },
        ],
      },
      {
        title: 'Develop Navigation Component',
        description: 'Build the responsive navigation bar with mobile menu support.',
        projectId: websiteRedesign._id,
        status: 'In Progress',
        priority: 'Medium',
        assigneeId: arjun._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-28'),
        progress: 55,
        activity: [
          {
            userId: arjun._id,
            userName: 'Arjun Mehta',
            message: 'Mobile menu breakpoints implemented',
            status: 'In Progress',
            progress: 55,
            timestamp: new Date('2026-05-18T11:00:00.000Z'),
          },
        ],
      },
      {
        title: 'Setup Authentication Flow',
        description: 'Implement login, signup, and password reset with JWT tokens.',
        projectId: mobileApp._id,
        status: 'Todo',
        priority: 'High',
        assigneeId: arjun._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-06-05'),
        progress: 0,
        activity: [
          {
            userId: arjun._id,
            userName: 'Arjun Mehta',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-05-01T09:00:00.000Z'),
          },
        ],
      },
      {
        title: 'Write Blog Posts for Launch',
        description: 'Draft 5 blog posts for the product launch campaign.',
        projectId: marketingCampaign._id,
        status: 'Completed',
        priority: 'Low',
        assigneeId: priya._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-01'),
        progress: 100,
        activity: [
          {
            userId: priya._id,
            userName: 'Priya Sharma',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-04-10T09:00:00.000Z'),
          },
        ],
      },
      {
        title: 'Define Database Schema',
        description: 'Design and document the PostgreSQL schema for V2 features.',
        projectId: mobileApp._id,
        status: 'Todo',
        priority: 'High',
        assigneeId: ananya._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-06-10'),
        progress: 0,
        activity: [
          {
            userId: ananya._id,
            userName: 'Ananya Iyer',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-05-02T09:00:00.000Z'),
          },
        ],
      },
      {
        title: 'SEO Optimization Audit',
        description: 'Run a full SEO audit and implement key recommendations.',
        projectId: marketingCampaign._id,
        status: 'Completed',
        priority: 'Medium',
        assigneeId: rohit._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-08'),
        progress: 100,
        activity: [
          {
            userId: rohit._id,
            userName: 'Rohit Kapoor',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-04-15T09:00:00.000Z'),
          },
        ],
      },
      {
        title: 'User Testing Sessions',
        description: 'Conduct 3 rounds of user testing with the new design prototype.',
        projectId: websiteRedesign._id,
        status: 'Review',
        priority: 'Medium',
        assigneeId: priya._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-18'),
        progress: 80,
        activity: [
          {
            userId: priya._id,
            userName: 'Priya Sharma',
            message: 'Round 2 testing notes documented — awaiting sign-off',
            status: 'Review',
            progress: 80,
            timestamp: new Date('2026-05-17T09:15:00.000Z'),
          },
        ],
      },
      {
        title: 'Review App Analytics Dashboard',
        description: 'Analyze user behaviour data and prepare insights report.',
        projectId: mobileApp._id,
        status: 'Todo',
        priority: 'Low',
        assigneeId: arjun._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-07-01'),
        progress: 0,
        activity: [
          {
            userId: arjun._id,
            userName: 'Arjun Mehta',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-05-05T09:00:00.000Z'),
          },
        ],
      },
      {
        title: 'Finalize Brand Assets',
        description: 'Complete all brand asset exports for the new website.',
        projectId: websiteRedesign._id,
        status: 'In Progress',
        priority: 'High',
        assigneeId: rohit._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-20'),
        progress: 45,
        activity: [
          {
            userId: rohit._id,
            userName: 'Rohit Kapoor',
            message: 'Logo exports delivered — icon set in progress',
            status: 'In Progress',
            progress: 45,
            timestamp: new Date('2026-05-19T14:00:00.000Z'),
          },
        ],
      },
      {
        title: 'Social Media Content Calendar',
        description: 'Create and schedule 30 days of social media content.',
        projectId: marketingCampaign._id,
        status: 'Completed',
        priority: 'Medium',
        assigneeId: ananya._id,
        createdBy: arjun._id,
        dueDate: new Date('2026-05-09'),
        progress: 100,
        activity: [
          {
            userId: ananya._id,
            userName: 'Ananya Iyer',
            message: 'Task created',
            status: 'Todo',
            progress: 0,
            timestamp: new Date('2026-04-12T09:00:00.000Z'),
          },
        ],
      },
    ]);

    console.log(`✅ Created ${tasks.length} tasks`);
    console.log('\n🎉 Database seeded successfully!\n');
    console.log('Demo accounts:');
    console.log('  Admin:  admin@example.com  / password');
    console.log('  Member: member@example.com / password');
    console.log('  Member: rohit@example.com  / password');
    console.log('  Member: ananya@example.com / password\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seed();
