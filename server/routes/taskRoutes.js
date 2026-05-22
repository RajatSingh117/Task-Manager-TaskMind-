import express from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskProgress,
  addTaskComment,
} from '../controllers/taskController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(adminOnly, createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(adminOnly, deleteTask);

// Progress and comments
router.patch('/:id/progress', updateTaskProgress);
router.post('/:id/comments', addTaskComment);

export default router;
