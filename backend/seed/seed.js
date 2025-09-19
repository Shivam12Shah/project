import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectToDatabase } from '../src/utils/db.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

async function run() {
  await connectToDatabase();
  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);

  const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: 'password', role: 'admin' });
  const alice = await User.create({ name: 'Alice', email: 'alice@example.com', password: 'password', role: 'user' });
  const bob = await User.create({ name: 'Bob', email: 'bob@example.com', password: 'password', role: 'user' });

  const tasks = [
    { title: 'Design wireframes', description: 'Landing page and dashboard', priority: 'high', dueDate: new Date(), createdBy: admin._id, assignedUser: alice._id },
    { title: 'Set up CI', description: 'GitHub Actions', priority: 'medium', dueDate: new Date(), createdBy: admin._id, assignedUser: bob._id },
    { title: 'Write docs', description: 'README and API docs', priority: 'low', dueDate: new Date(), createdBy: admin._id, assignedUser: alice._id }
  ];

  await Task.insertMany(tasks);

  console.log('Seed complete');
  await mongoose.connection.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


