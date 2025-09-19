import User from '../models/User.js';

export async function listUsers(req, res) {
  const users = await User.find().select('name email role');
  res.json(users);
}

export async function createUser(req, res) {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Email already exists' });
  const user = await User.create({ name, email, password, role: role || 'user' });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
}

export async function removeUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  await user.deleteOne();
  res.json({ message: 'Deleted' });
}


