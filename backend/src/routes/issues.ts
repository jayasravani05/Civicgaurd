import express, { Request, Response } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { Issue } from '../models/Issue';
import mongoose from 'mongoose';

const router = express.Router();

// Get all issues
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { category, status, priority, city, limit = 20, page = 1 } = req.query;
    
    // Build query
    const query: any = {};
    if (category) query.category = category;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (city) query['location.city'] = new RegExp(city as string, 'i');
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const issues = await Issue.find(query)
      .populate('reporter', 'fullName phone')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);
    
    const total = await Issue.countDocuments(query);
    
    res.json({
      status: 'success',
      data: {
        issues,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch issues'
    });
  }
});

// Create new issue
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      location,
      media,
      tags,
      isPublic = true
    } = req.body;

    // Validate required fields
    if (!title || !description || !category || !location) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields'
      });
    }

    // Create issue
    const issue = await Issue.create({
      title,
      description,
      category,
      priority: priority || 'medium',
      reporter: (req as any).user._id || (req as any).user.id,
      location: {
        address: location.address || location.formattedAddress || '',
        city: location.city || 'Unknown',
        state: location.state || 'Unknown',
        zipCode: location.postalCode || location.zipCode,
        coordinates: {
          type: 'Point',
          coordinates: [location.longitude || 0, location.latitude || 0]
        }
      },
      media: media || [],
      tags: tags || [],
      isPublic,
      votes: {
        upvotes: 0,
        downvotes: 0,
        voters: []
      },
      comments: [],
      viewCount: 0
    });

    await issue.populate('reporter', 'fullName phone');

    res.status(201).json({
      status: 'success',
      message: 'Issue created successfully',
      data: { issue }
    });
  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create issue'
    });
  }
});

// Get issue by ID
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid issue ID'
      });
    }

    const issue = await Issue.findById(id)
      .populate('reporter', 'fullName phone')
      .populate('comments.user', 'fullName');

    if (!issue) {
      return res.status(404).json({
        status: 'error',
        message: 'Issue not found'
      });
    }

    // Increment view count
    issue.viewCount += 1;
    await issue.save();

    res.json({
      status: 'success',
      data: { issue }
    });
  } catch (error) {
    console.error('Get issue error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch issue'
    });
  }
});

// Update issue
router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid issue ID'
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        status: 'error',
        message: 'Issue not found'
      });
    }

    // Only reporter or admin can update
    const userId = (req as any).user._id || (req as any).user.id;
    const isAdmin = (req as any).user.userType === 'admin';
    
    if (issue.reporter.toString() !== userId.toString() && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this issue'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['title', 'description', 'category', 'priority', 'status', 'media'];
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        (issue as any)[key] = updates[key];
      }
    });

    await issue.save();
    await issue.populate('reporter', 'fullName phone');

    res.json({
      status: 'success',
      message: 'Issue updated successfully',
      data: { issue }
    });
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update issue'
    });
  }
});

// Delete issue
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid issue ID'
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        status: 'error',
        message: 'Issue not found'
      });
    }

    // Only reporter or admin can delete
    const userId = (req as any).user._id || (req as any).user.id;
    const isAdmin = (req as any).user.userType === 'admin';
    
    if (issue.reporter.toString() !== userId.toString() && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this issue'
      });
    }

    await Issue.findByIdAndDelete(id);

    res.json({
      status: 'success',
      message: 'Issue deleted successfully'
    });
  } catch (error) {
    console.error('Delete issue error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete issue'
    });
  }
});

// Vote on issue
router.post('/:id/vote', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'upvote' or 'downvote'

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid issue ID'
      });
    }

    if (!['upvote', 'downvote'].includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid vote type'
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        status: 'error',
        message: 'Issue not found'
      });
    }

    const userIdString = (req as any).user._id || (req as any).user.id;
    const userId = new mongoose.Types.ObjectId(userIdString.toString());

    // Check if user already voted
    const existingVoteIndex = issue.votes.voters.findIndex(
      v => v.user.toString() === userId.toString()
    );

    if (existingVoteIndex >= 0) {
      const existingVote = issue.votes.voters[existingVoteIndex];
      
      // Remove old vote count
      if (existingVote.type === 'upvote') {
        issue.votes.upvotes -= 1;
      } else {
        issue.votes.downvotes -= 1;
      }

      // If same vote type, remove vote (toggle off)
      if (existingVote.type === type) {
        issue.votes.voters.splice(existingVoteIndex, 1);
      } else {
        // Change vote type
        issue.votes.voters[existingVoteIndex] = {
          user: userId,
          type: type as 'upvote' | 'downvote',
          createdAt: new Date()
        };
        
        if (type === 'upvote') {
          issue.votes.upvotes += 1;
        } else {
          issue.votes.downvotes += 1;
        }
      }
    } else {
      // New vote
      issue.votes.voters.push({
        user: userId,
        type: type as 'upvote' | 'downvote',
        createdAt: new Date()
      });
      
      if (type === 'upvote') {
        issue.votes.upvotes += 1;
      } else {
        issue.votes.downvotes += 1;
      }
    }

    await issue.save();

    res.json({
      status: 'success',
      message: 'Vote recorded successfully',
      data: {
        votes: {
          upvotes: issue.votes.upvotes,
          downvotes: issue.votes.downvotes,
          netVotes: issue.votes.upvotes - issue.votes.downvotes
        }
      }
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to record vote'
    });
  }
});

// Add comment to issue
router.post('/:id/comments', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid issue ID'
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Comment message is required'
      });
    }

    const issue = await Issue.findById(id);

    if (!issue) {
      return res.status(404).json({
        status: 'error',
        message: 'Issue not found'
      });
    }

    const userIdString = (req as any).user._id || (req as any).user.id;
    const userId = new mongoose.Types.ObjectId(userIdString.toString());
    const isOfficial = (req as any).user.userType === 'admin';

    issue.comments.push({
      user: userId,
      message: message.trim(),
      createdAt: new Date(),
      isOfficial
    });

    await issue.save();
    await issue.populate('comments.user', 'fullName');

    res.status(201).json({
      status: 'success',
      message: 'Comment added successfully',
      data: {
        comment: issue.comments[issue.comments.length - 1]
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add comment'
    });
  }
});

export default router;