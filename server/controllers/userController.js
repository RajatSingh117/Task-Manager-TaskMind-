import User from '../models/User.js';

// ─── GET /api/users ─────────────────────────────────────
// List all users (for team page and assignee dropdowns)
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ name: 1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};
