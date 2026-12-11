import Application from '../models/Application.js';
import ApplicationUpdate from '../models/ApplicationUpdate.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const getUpdatesForApplication = asyncHandler(async (req, res) => {
  const { order = 'asc' } = req.query;
  const application = await Application.findOne({
    _id: req.params.applicationId,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const sortDir = order === 'desc' ? -1 : 1;
  const updates = await ApplicationUpdate.find({
    application: application._id,
    user: req.user._id,
  }).sort({ date: sortDir, createdAt: sortDir });

  res.json({
    success: true,
    data: { updates },
  });
});

export const addUpdate = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.applicationId,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const {
    date,
    title,
    description,
    currentStatus,
    interviewerName,
    rating,
    notes,
    syncApplicationStatus = true,
  } = req.body;

  const update = await ApplicationUpdate.create({
    user: req.user._id,
    application: application._id,
    date,
    title,
    description,
    currentStatus,
    interviewerName,
    rating,
    notes,
  });

  if (syncApplicationStatus && application.currentStatus !== currentStatus) {
    application.currentStatus = currentStatus;
    await application.save();
  }

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Update Added',
    details: `${title} (${currentStatus})`,
  });

  res.status(201).json({
    success: true,
    message: 'Update added to timeline',
    data: {
      update,
      applicationStatus: application.currentStatus,
    },
  });
});

export const editUpdate = asyncHandler(async (req, res) => {
  const update = await ApplicationUpdate.findOne({
    _id: req.params.updateId,
    user: req.user._id,
  });

  if (!update) {
    throw new ApiError(404, 'Application update not found');
  }

  const { syncApplicationStatus, ...fields } = req.body;
  Object.assign(update, fields);
  await update.save();

  const application = await Application.findById(update.application);
  if (application && syncApplicationStatus && fields.currentStatus) {
    application.currentStatus = fields.currentStatus;
    await application.save();
  }

  if (application) {
    await logActivity({
      user: req.user._id,
      application: application._id,
      applicationCode: application.applicationId,
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      action: 'Update Updated',
      details: `Edited update "${update.title}"`,
    });
  }

  res.json({
    success: true,
    message: 'Update edited successfully',
    data: {
      update,
      applicationStatus: application?.currentStatus,
    },
  });
});

export const deleteUpdate = asyncHandler(async (req, res) => {
  const update = await ApplicationUpdate.findOne({
    _id: req.params.updateId,
    user: req.user._id,
  });

  if (!update) {
    throw new ApiError(404, 'Application update not found');
  }

  const application = await Application.findById(update.application);
  const title = update.title;
  await ApplicationUpdate.deleteOne({ _id: update._id });

  if (application) {
    await logActivity({
      user: req.user._id,
      application: application._id,
      applicationCode: application.applicationId,
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      action: 'Update Deleted',
      details: `Removed update "${title}"`,
    });
  }

  res.json({
    success: true,
    message: 'Update deleted successfully',
  });
});
