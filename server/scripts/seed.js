import mongoose from 'mongoose';
import { Application } from '../src/models/Application.js';
import { LearningGoal } from '../src/models/LearningGoal.js';
import { Note } from '../src/models/Note.js';
import { Project } from '../src/models/Project.js';
import { Settings } from '../src/models/Settings.js';
import { Task } from '../src/models/Task.js';
import { User } from '../src/models/User.js';
import { connectDatabase } from '../src/config/database.js';
import { loadConfig } from '../src/config/env.js';

function dateOnly(daysFromNow) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

function instant(daysFromNow, hour = 12) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

async function seedForUser(email) {
  const config = loadConfig();
  if (config.nodeEnv === 'production') throw new Error('Seed script is disabled in production.');
  await connectDatabase(config.mongoUri);
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new Error('No registered user found for the requested email.');

  const userId = user._id;
  const project = await Project.findOneAndUpdate(
    { userId, name: 'LifePilot Workspace Starter' },
    { $setOnInsert: {
      userId,
      name: 'LifePilot Workspace Starter',
      description: 'A starter project for organizing your workspace.',
      status: 'active',
      startDate: dateOnly(0),
      targetDate: dateOnly(14),
      milestones: [{ title: 'Review the project plan', dueDate: dateOnly(7) }]
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const seedIfEmpty = async (Model, values) => {
    if (!await Model.exists({ userId })) await Model.insertMany(values.map((value) => ({ ...value, userId })));
  };
  await seedIfEmpty(Task, [{
    title: "Review this week's priorities",
    description: 'Choose the most important next actions.',
    dueAt: instant(1, 15),
    projectId: String(project.id),
    status: 'todo',
    priority: 'medium'
  }]);
  await seedIfEmpty(Application, [{
    company: 'Northstar Labs',
    jobTitle: 'Product Engineer',
    jobType: 'full_time',
    source: 'Company website',
    appliedDate: dateOnly(0),
    status: 'interested',
    statusHistory: [{ status: 'interested', at: new Date(), note: 'Initial application entry' }]
  }]);
  await seedIfEmpty(LearningGoal, [{
    skill: 'System Design',
    category: 'Engineering',
    lessons: [{ title: 'Review system boundaries', done: false }],
    topics: [],
    resources: []
  }]);
  await seedIfEmpty(Note, [{
    title: 'Workspace notes',
    body: 'Use this note to capture useful ideas and links.',
    category: 'General',
    tags: [],
    pinned: false,
    type: 'note'
  }]);
  await Settings.findOneAndUpdate(
    { userId },
    { $setOnInsert: { profile: { name: user.name, role: 'Staff Frontend Engineer', avatar: '' } } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log('Seed data ensured for the requested account.');
}

const emailArgument = process.argv.find((argument) => argument.startsWith('--email='));
if (!emailArgument) {
  console.error('Usage: node scripts/seed.js --email=user@example.com');
  process.exitCode = 1;
} else {
  try {
    await seedForUser(emailArgument.slice('--email='.length));
  } catch (error) {
    console.error(`Seed failed (${error instanceof Error ? error.name : 'UnknownError'}).`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
