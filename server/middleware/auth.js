import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect routes — verify JWT and attach user to request.
 * Expects header: Authorization: Bearer <token>
 */
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request (exclude password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found');
      }

      return next();
    } catch (error) {
      res.status(401);
      return next(new Error('Not authorized — invalid token'));
    }
  }

  if (!token) {
    res.status(401);
    return next(new Error('Not authorized — no token provided'));
  }
};

/**
 * Admin-only middleware.
 * Must be used AFTER the protect middleware.
 */
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    return next();
  }
  res.status(403);
  return next(new Error('Access denied — Admin role required'));
};
