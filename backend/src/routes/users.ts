import express from 'express';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticate, authorize('admin'), (req, res) => {
  res.json({
    status: 'success',
    message: 'Users endpoint - Coming soon',
    data: []
  });
});

// Get user by ID
router.get('/:id', authenticate, (req, res) => {
  res.json({
    status: 'success',
    message: 'User details endpoint - Coming soon',
    data: {}
  });
});

export default router;