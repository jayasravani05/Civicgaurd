import mongoose, { Document, Schema } from 'mongoose';

export interface IUpdate extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  message: string;
  category: 'traffic' | 'safety' | 'civic' | 'weather' | 'emergency' | 'event' | 'maintenance';
  type: 'info' | 'warning' | 'success' | 'alert' | 'urgent';
  author: mongoose.Types.ObjectId;
  location?: {
    address?: string;
    city: string;
    state: string;
    coordinates?: {
      type: 'Point';
      coordinates: [number, number];
    };
    radius?: number; // in kilometers
  };
  targetAudience: 'all' | 'residents' | 'specific_location' | 'specific_users';
  targetUsers?: mongoose.Types.ObjectId[];
  isActive: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  expiresAt?: Date;
  media?: Array<{
    type: 'image' | 'video' | 'document';
    url: string;
    filename: string;
  }>;
  additionalInfo?: {
    details?: string;
    actionRequired?: string;
    contactInfo?: string;
    links?: Array<{
      title: string;
      url: string;
    }>;
  };
  interactions: {
    views: number;
    acknowledgedBy: Array<{
      user: mongoose.Types.ObjectId;
      acknowledgedAt: Date;
    }>;
    reactions: Array<{
      user: mongoose.Types.ObjectId;
      type: 'like' | 'helpful' | 'not_helpful';
      createdAt: Date;
    }>;
  };
  deliveryStatus: {
    sent: number;
    delivered: number;
    acknowledged: number;
    failed: number;
  };
  relatedIssue?: mongoose.Types.ObjectId;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const updateSchema = new Schema<IUpdate>({
  title: {
    type: String,
    required: [true, 'Update title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Update message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['traffic', 'safety', 'civic', 'weather', 'emergency', 'event', 'maintenance']
  },
  type: {
    type: String,
    required: [true, 'Type is required'],
    enum: ['info', 'warning', 'success', 'alert', 'urgent']
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    address: { type: String, trim: true },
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
    },
    radius: {
      type: Number,
      default: 10, // 10 km radius by default
      min: 1,
      max: 100
    }
  },
  targetAudience: {
    type: String,
    enum: ['all', 'residents', 'specific_location', 'specific_users'],
    default: 'all'
  },
  targetUsers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  expiresAt: {
    type: Date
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
    }
  }],
  additionalInfo: {
    details: { type: String, trim: true },
    actionRequired: { type: String, trim: true },
    contactInfo: { type: String, trim: true },
    links: [{
      title: { type: String, required: true, trim: true },
      url: { type: String, required: true, trim: true }
    }]
  },
  interactions: {
    views: {
      type: Number,
      default: 0
    },
    acknowledgedBy: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      acknowledgedAt: {
        type: Date,
        default: Date.now
      }
    }],
    reactions: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      type: {
        type: String,
        enum: ['like', 'helpful', 'not_helpful'],
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  deliveryStatus: {
    sent: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    acknowledged: { type: Number, default: 0 },
    failed: { type: Number, default: 0 }
  },
  relatedIssue: {
    type: Schema.Types.ObjectId,
    ref: 'Issue'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
updateSchema.index({ category: 1, isActive: 1 });
updateSchema.index({ priority: 1, createdAt: -1 });
updateSchema.index({ author: 1 });
updateSchema.index({ 'location.coordinates': '2dsphere' });
updateSchema.index({ expiresAt: 1 });
updateSchema.index({ targetAudience: 1 });

// Virtual for acknowledgment rate
updateSchema.virtual('acknowledgmentRate').get(function() {
  const total = this.deliveryStatus.delivered;
  if (total === 0) return 0;
  return (this.deliveryStatus.acknowledged / total) * 100;
});

// Virtual for total reactions
updateSchema.virtual('totalReactions').get(function() {
  return this.interactions.reactions.length;
});

// Check if update is expired
updateSchema.virtual('isExpired').get(function() {
  return this.expiresAt && new Date() > this.expiresAt;
});

// Auto-deactivate expired updates
updateSchema.pre('find', function() {
  this.updateMany(
    { 
      expiresAt: { $lt: new Date() },
      isActive: true 
    },
    { 
      $set: { isActive: false } 
    }
  );
});

export const Update = mongoose.model<IUpdate>('Update', updateSchema);