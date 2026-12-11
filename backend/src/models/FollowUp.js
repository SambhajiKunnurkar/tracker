import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Follow-up date is required'],
    },
    title: {
      type: String,
      required: [true, 'Follow-up title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'FollowUps',
  }
);

followUpSchema.index({ user: 1, completed: 1, date: 1 });

const FollowUp = mongoose.model('FollowUp', followUpSchema);
export default FollowUp;
