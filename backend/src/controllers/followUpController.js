import Application from '../models/Application.js';
import FollowUp from '../models/FollowUp.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const getFollowUps = asyncHandler(async (req, res) => {
  const { completed = 'all', applicationId } = req.query;

  const query = { user: req.user._id };
  if (completed === 'true') query.completed = true;
  if (completed === 'false') query.completed = false;
  if (applicationId) query.application = applicationId;

  const followUps = await FollowUp.find(query)
    .populate('application', 'applicationId companyName jobTitle currentStatus isArchived')
    .sort({ completed: 1, date: 1 })
    .lean();

  res.json({
    success: true,
    data: { followUps },
  });
});

export const addFollowUp = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.applicationId,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const followUp = await FollowUp.create({
    user: req.user._id,
    application: application._id,
    date: req.body.date,
    title: req.body.title,
    notes: req.body.notes || '',
    completed: Boolean(req.body.completed),
    completedAt: req.body.completed ? new Date() : null,
  });

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Follow-up Added',
    details: `${followUp.title} (${new Date(followUp.date).toISOString().split('T')[0]})`,
  });

  const populated = await FollowUp.findById(followUp._id)
    .populate('application', 'applicationId companyName jobTitle currentStatus isArchived')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Follow-up added',
    data: { followUp: populated },
  });
});

export const updateFollowUp = asyncHandler(async (req, res) => {
  const followUp = await FollowUp.findOne({
    _id: req.params.followUpId,
    user: req.user._id,
  });

  if (!followUp) {
    throw new ApiError(404, 'Follow-up not found');
  }

  const prevCompleted = followUp.completed;

  if (req.body.date !== undefined) followUp.date = req.body.date;
  if (req.body.title !== undefined) followUp.title = req.body.title;
  if (req.body.notes !== undefined) followUp.notes = req.body.notes;
  if (req.body.completed !== undefined) {
    followUp.completed = req.body.completed;
    followUp.completedAt = req.body.completed ? new Date() : null;
  }

  await followUp.save();

  const application = await Application.findById(followUp.application);
  if (application) {
    const statusText =
      prevCompleted !== followUp.completed
        ? followUp.completed
          ? `Marked "${followUp.title}" completed`
          : `Reopened "${followUp.title}"`
        : `Updated follow-up "${followUp.title}"`;

    await logActivity({
      user: req.user._id,
      application: application._id,
      applicationCode: application.applicationId,
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      action: 'Follow-up Updated',
      details: statusText,
    });
  }

  const populated = await FollowUp.findById(followUp._id)
    .populate('application', 'applicationId companyName jobTitle currentStatus isArchived')
    .lean();

  res.json({
    success: true,
    message: 'Follow-up updated',
    data: { followUp: populated },
  });
});

export const deleteFollowUp = asyncHandler(async (req, res) => {
  const followUp = await FollowUp.findOne({
    _id: req.params.followUpId,
    user: req.user._id,
  });

  if (!followUp) {
    throw new ApiError(404, 'Follow-up not found');
  }

  const application = await Application.findById(followUp.application);
  const title = followUp.title;
  await FollowUp.deleteOne({ _id: followUp._id });

  if (application) {
    await logActivity({
      user: req.user._id,
      application: application._id,
      applicationCode: application.applicationId,
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      action: 'Follow-up Deleted',
      details: `Removed follow-up "${title}"`,
    });
  }

  res.json({
    success: true,
    message: 'Follow-up deleted',
  });
});
