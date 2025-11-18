import express from 'express';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// Dashboard stats
router.get('/dashboard', authenticate, authorize('admin', 'government_official'), (req, res) => {
  res.json({
    status: 'success',
    message: 'Admin dashboard endpoint - Coming soon',
    data: {}
  });
});

// Manage issues
router.get('/issues', authenticate, authorize('admin', 'government_official'), (req, res) => {
  res.json({
    status: 'success',
    message: 'Admin issues management endpoint - Coming soon',
    data: []
  });
});

// Update issue status
router.put('/issues/:id/status', authenticate, authorize('admin', 'government_official'), (req, res) => {
  res.json({
    status: 'success',
    message: 'Update issue status endpoint - Coming soon',
    data: {}
  });
});

// Manage users
router.get('/users', authenticate, authorize('admin'), (req, res) => {
  res.json({
    status: 'success',
    message: 'Admin users management endpoint - Coming soon',
    data: []
  });
});

export default router;