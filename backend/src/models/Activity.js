import mongoose from 'mongoose';
import { ACTIVITY_ACTIONS } from '../config/constants.js';

const activitySchema = new mongoose.Schema(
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
      default: null,
    },
    applicationCode: {
      type: String,
      trim: true,
      default: '',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    jobTitle: {
      type: String,
      trim: true,
      default: '',
    },
    action: {
      type: String,
      enum: ACTIVITY_ACTIONS,
      required: true,
    },
    details: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'Activities',
  }
);

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ user: 1, application: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
