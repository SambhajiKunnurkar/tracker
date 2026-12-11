import mongoose from 'mongoose';
import { STATUSES } from '../config/constants.js';

const applicationUpdateSchema = new mongoose.Schema(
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
      required: [true, 'Update date is required'],
    },
    title: {
      type: String,
      required: [true, 'Update title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    currentStatus: {
      type: String,
      enum: STATUSES,
      required: [true, 'Status is required'],
    },
    interviewerName: {
      type: String,
      trim: true,
      default: '',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'ApplicationUpdates',
  }
);

applicationUpdateSchema.index({ application: 1, date: 1, createdAt: 1 });
applicationUpdateSchema.index({ user: 1, createdAt: -1 });

const ApplicationUpdate = mongoose.model('ApplicationUpdate', applicationUpdateSchema);
export default ApplicationUpdate;
