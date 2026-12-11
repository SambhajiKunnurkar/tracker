import mongoose from 'mongoose';
import {
  SOURCES,
  WORK_MODES,
  EMPLOYMENT_TYPES,
  STATUSES,
  PRIORITIES,
} from '../config/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    jobId: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      enum: SOURCES,
      default: 'LinkedIn',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'Remote',
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'Full Time',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    currentStatus: {
      type: String,
      enum: STATUSES,
      default: 'Applied',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    recruiterName: {
      type: String,
      trim: true,
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'Applications',
  }
);

applicationSchema.index({ user: 1, applicationId: 1 }, { unique: true });
applicationSchema.index({ user: 1, isArchived: 1, currentStatus: 1 });
applicationSchema.index({ user: 1, companyName: 1, jobTitle: 1 });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
