import mongoose, { Document, Schema } from 'mongoose';

export interface IPoll extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: 'infrastructure' | 'environment' | 'budget' | 'policy' | 'community' | 'other';
  author: mongoose.Types.ObjectId;
  options: Array<{
    text: string;
    votes: number;
    voters: mongoose.Types.ObjectId[];
  }>;
  totalVotes: number;
  isActive: boolean;
  isAnonymous: boolean;
  allowMultipleVotes: boolean;
  endDate?: Date;
  location?: {
    city: string;
    state: string;
    coordinates?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  tags: string[];
  comments: Array<{
    user: mongoose.Types.ObjectId;
    message: string;
    createdAt: Date;
  }>;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const pollSchema = new Schema<IPoll>({
  title: {
    type: String,
    required: [true, 'Poll title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Poll description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['infrastructure', 'environment', 'budget', 'policy', 'community', 'other']
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  options: [{
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, 'Option text cannot exceed 200 characters']
    },
    votes: {
      type: Number,
      default: 0
    },
    voters: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }]
  }],
  totalVotes: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  allowMultipleVotes: {
    type: Boolean,
    default: false
  },
  endDate: {
    type: Date
  },
  location: {
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        index: '2dsphere'
      }
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  comments: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  viewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pollSchema.index({ author: 1 });
pollSchema.index({ category: 1, isActive: 1 });
pollSchema.index({ createdAt: -1 });
pollSchema.index({ 'location.coordinates': '2dsphere' });

// Virtual for poll status
pollSchema.virtual('status').get(function() {
  if (!this.isActive) return 'closed';
  if (this.endDate && new Date() > this.endDate) return 'ended';
  return 'active';
});

export const Poll = mongoose.model<IPoll>('Poll', pollSchema);

// Discussion Model
export interface IDiscussion extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  content: string;
  category: 'general' | 'infrastructure' | 'environment' | 'safety' | 'community_events' | 'local_business' | 'other';
  author: mongoose.Types.ObjectId;
  posts: Array<{
    user: mongoose.Types.ObjectId;
    content: string;
    createdAt: Date;
    likes: Array<{
      user: mongoose.Types.ObjectId;
      createdAt: Date;
    }>;
    replies: Array<{
      user: mongoose.Types.ObjectId;
      content: string;
      createdAt: Date;
    }>;
  }>;
  participants: mongoose.Types.ObjectId[];
  isActive: boolean;
  isPinned: boolean;
  tags: string[];
  location?: {
    city: string;
    state: string;
    coordinates?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  viewCount: number;
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
}

const discussionSchema = new Schema<IDiscussion>({
  title: {
    type: String,
    required: [true, 'Discussion title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Discussion content is required'],
    trim: true,
    maxlength: [2000, 'Content cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['general', 'infrastructure', 'environment', 'safety', 'community_events', 'local_business', 'other']
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  posts: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, 'Post content cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    likes: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],
    replies: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      content: {
        type: String,
        required: true,
        trim: true,
        maxlength: [500, 'Reply cannot exceed 500 characters']
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  }],
  participants: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  location: {
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        index: '2dsphere'
      }
    }
  },
  viewCount: {
    type: Number,
    default: 0
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
discussionSchema.index({ author: 1 });
discussionSchema.index({ category: 1, isActive: 1 });
discussionSchema.index({ lastActivity: -1 });
discussionSchema.index({ 'location.coordinates': '2dsphere' });

// Virtual for total posts
discussionSchema.virtual('totalPosts').get(function() {
  return this.posts.length;
});

// Update lastActivity on new posts
discussionSchema.pre('save', function(next) {
  if (this.isModified('posts')) {
    this.lastActivity = new Date();
  }
  next();
});

export const Discussion = mongoose.model<IDiscussion>('Discussion', discussionSchema);