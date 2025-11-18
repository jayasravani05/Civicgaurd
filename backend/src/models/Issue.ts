import mongoose, { Document, Schema } from 'mongoose';

export interface IIssue extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: 'roads' | 'water' | 'electricity' | 'waste_management' | 'public_safety' | 'healthcare' | 'education' | 'environment' | 'other';
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  reporter: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode?: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number]; // [longitude, latitude]
    };
  };
  media?: Array<{
    type: 'image' | 'video' | 'document';
    url: string;
    filename: string;
    uploadedAt: Date;
  }>;
  votes: {
    upvotes: number;
    downvotes: number;
    voters: Array<{
      user: mongoose.Types.ObjectId;
      type: 'upvote' | 'downvote';
      createdAt: Date;
    }>;
  };
  comments: Array<{
    user: mongoose.Types.ObjectId;
    message: string;
    createdAt: Date;
    isOfficial?: boolean;
  }>;
  tags: string[];
  estimatedResolutionTime?: Date;
  actualResolutionTime?: Date;
  governmentResponse?: {
    message: string;
    respondedBy: mongoose.Types.ObjectId;
    respondedAt: Date;
    attachments?: string[];
  };
  isPublic: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const issueSchema = new Schema<IIssue>({
  title: {
    type: String,
    required: [true, 'Issue title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Issue description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['roads', 'water', 'electricity', 'waste_management', 'public_safety', 'healthcare', 'education', 'environment', 'other']
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  reporter: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  location: {
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    zipCode: {
      type: String,
      trim: true
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true,
        index: '2dsphere'
      }
    }
  },
  media: [{
    type: {
      type: String,
      enum: ['image', 'video', 'document'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  votes: {
    upvotes: {
      type: Number,
      default: 0
    },
    downvotes: {
      type: Number,
      default: 0
    },
    voters: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      type: {
        type: String,
        enum: ['upvote', 'downvote'],
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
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
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isOfficial: {
      type: Boolean,
      default: false
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  estimatedResolutionTime: {
    type: Date
  },
  actualResolutionTime: {
    type: Date
  },
  governmentResponse: {
    message: {
      type: String,
      trim: true
    },
    respondedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: {
      type: Date
    },
    attachments: [{
      type: String
    }]
  },
  isPublic: {
    type: Boolean,
    default: true
  },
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
issueSchema.index({ 'location.coordinates': '2dsphere' });
issueSchema.index({ status: 1, category: 1 });
issueSchema.index({ reporter: 1 });
issueSchema.index({ createdAt: -1 });
issueSchema.index({ priority: 1, status: 1 });

// Virtual for net votes
issueSchema.virtual('netVotes').get(function() {
  return this.votes.upvotes - this.votes.downvotes;
});

// Virtual for total comments
issueSchema.virtual('totalComments').get(function() {
  return this.comments.length;
});

export const Issue = mongoose.model<IIssue>('Issue', issueSchema);