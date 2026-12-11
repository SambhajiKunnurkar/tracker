import Application from '../models/Application.js';
import ApplicationUpdate from '../models/ApplicationUpdate.js';
import FollowUp from '../models/FollowUp.js';
import Activity from '../models/Activity.js';
import Counter from '../models/Counter.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { logActivity } from '../utils/activityLogger.js';
import { applicationsToCsv } from '../utils/csvExport.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseMultiFilter = (value) => {
  if (!value) return null;
  const items = String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) return null;
  return items.length === 1 ? items[0] : { $in: items };
};

export const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    priority,
    source,
    workMode,
    employmentType,
    archived = 'false',
    pinned,
    favorite,
    sort = 'latest',
    page = 1,
    limit = 12,
    all = 'false',
  } = req.query;

  const query = {
    user: req.user._id,
    isArchived: archived === 'true',
  };

  if (pinned === 'true') query.isPinned = true;
  if (favorite === 'true') query.isFavorite = true;

  const statusFilter = parseMultiFilter(status);
  if (statusFilter) query.currentStatus = statusFilter;

  const priorityFilter = parseMultiFilter(priority);
  if (priorityFilter) query.priority = priorityFilter;

  const sourceFilter = parseMultiFilter(source);
  if (sourceFilter) query.source = sourceFilter;

  const workModeFilter = parseMultiFilter(workMode);
  if (workModeFilter) query.workMode = workModeFilter;

  const employmentTypeFilter = parseMultiFilter(employmentType);
  if (employmentTypeFilter) query.employmentType = employmentTypeFilter;

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { companyName: regex },
      { jobTitle: regex },
      { jobId: regex },
      { applicationId: regex },
      { recruiterName: regex },
    ];
  }

  let sortOption = { isPinned: -1, createdAt: -1 };
  switch (sort) {
    case 'oldest':
      sortOption = { isPinned: -1, createdAt: 1 };
      break;
    case 'company':
      sortOption = { isPinned: -1, companyName: 1, createdAt: -1 };
      break;
    case 'appliedDate':
      sortOption = { isPinned: -1, appliedDate: -1, createdAt: -1 };
      break;
    case 'latest':
    default:
      sortOption = { isPinned: -1, createdAt: -1 };
      break;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const total = await Application.countDocuments(query);

  let dbQuery = Application.find(query).sort(sortOption);
  if (all !== 'true') {
    dbQuery = dbQuery.skip(skip).limit(limitNum);
  }

  const applications = await dbQuery.lean();

  const appIds = applications.map((a) => a._id);
  const [updateCounts, pendingFollowUpCounts] = await Promise.all([
    ApplicationUpdate.aggregate([
      { $match: { user: req.user._id, application: { $in: appIds } } },
      { $group: { _id: '$application', count: { $sum: 1 } } },
    ]),
    FollowUp.aggregate([
      { $match: { user: req.user._id, application: { $in: appIds }, completed: false } },
      { $group: { _id: '$application', count: { $sum: 1 } } },
    ]),
  ]);

  const updateCountMap = new Map(updateCounts.map((u) => [String(u._id), u.count]));
  const followUpCountMap = new Map(pendingFollowUpCounts.map((f) => [String(f._id), f.count]));

  const enriched = applications.map((app) => ({
    ...app,
    updatesCount: updateCountMap.get(String(app._id)) || 0,
    pendingFollowUpsCount: followUpCountMap.get(String(app._id)) || 0,
  }));

  res.json({
    success: true,
    data: {
      applications: enriched,
      pagination: {
        total,
        page: all === 'true' ? 1 : pageNum,
        limit: all === 'true' ? total || 1 : limitNum,
        totalPages: all === 'true' ? 1 : Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

export const checkDuplicate = asyncHandler(async (req, res) => {
  const { companyName = '', jobTitle = '', jobUrl = '', excludeId } = req.query;

  const conditions = [];
  if (companyName.trim() && jobTitle.trim()) {
    conditions.push({
      companyName: new RegExp(`^${escapeRegex(companyName.trim())}$`, 'i'),
      jobTitle: new RegExp(`^${escapeRegex(jobTitle.trim())}$`, 'i'),
    });
  }
  if (jobUrl.trim()) {
    conditions.push({
      jobUrl: new RegExp(`^${escapeRegex(jobUrl.trim())}$`, 'i'),
    });
  }

  if (conditions.length === 0) {
    return res.json({
      success: true,
      data: { hasDuplicate: false, matches: [] },
    });
  }

  const query = {
    user: req.user._id,
    $or: conditions,
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const matches = await Application.find(query)
    .select('applicationId companyName jobTitle currentStatus appliedDate isArchived')
    .limit(5)
    .lean();

  res.json({
    success: true,
    data: {
      hasDuplicate: matches.length > 0,
      matches,
    },
  });
});

export const exportApplicationsCsv = asyncHandler(async (req, res) => {
  const { archived = 'all' } = req.query;
  const query = { user: req.user._id };

  if (archived === 'false') query.isArchived = false;
  if (archived === 'true') query.isArchived = true;

  const applications = await Application.find(query)
    .sort({ createdAt: -1 })
    .lean();

  const csv = applicationsToCsv(applications);
  const dateStamp = new Date().toISOString().split('T')[0];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="job-applications-${dateStamp}.csv"`
  );
  res.status(200).send(csv);
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const [updates, followUps, activities] = await Promise.all([
    ApplicationUpdate.find({ application: application._id, user: req.user._id })
      .sort({ date: 1, createdAt: 1 })
      .lean(),
    FollowUp.find({ application: application._id, user: req.user._id })
      .sort({ completed: 1, date: 1 })
      .lean(),
    Activity.find({ application: application._id, user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      application,
      updates,
      followUps,
      activities,
    },
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const applicationId = await Counter.getNextApplicationId(req.user._id);

  const application = await Application.create({
    ...req.body,
    user: req.user._id,
    applicationId,
  });

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Application Created',
    details: `${application.applicationId} — ${application.companyName} (${application.jobTitle})`,
  });

  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: { application },
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const prevStatus = application.currentStatus;
  Object.assign(application, req.body);
  await application.save();

  const details =
    req.body.currentStatus && req.body.currentStatus !== prevStatus
      ? `Updated details & status (${prevStatus} → ${application.currentStatus})`
      : `Updated application details for ${application.companyName}`;

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Application Updated',
    details,
  });

  res.json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { currentStatus } = req.body;

  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const prevStatus = application.currentStatus;
  if (prevStatus !== currentStatus) {
    application.currentStatus = currentStatus;
    await application.save();

    await logActivity({
      user: req.user._id,
      application: application._id,
      applicationCode: application.applicationId,
      companyName: application.companyName,
      jobTitle: application.jobTitle,
      action: 'Application Updated',
      details: `Moved status from ${prevStatus} to ${currentStatus}`,
    });
  }

  res.json({
    success: true,
    message: `Status updated to ${currentStatus}`,
    data: { application },
  });
});

export const updateApplicationNotes = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.notes = req.body.notes;
  await application.save();

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Notes Updated',
    details: `Saved notes for ${application.companyName} (${application.jobTitle})`,
  });

  res.json({
    success: true,
    message: 'Notes saved successfully',
    data: { application },
  });
});

export const togglePin = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.isPinned = !application.isPinned;
  await application.save();

  res.json({
    success: true,
    message: application.isPinned ? 'Application pinned' : 'Application unpinned',
    data: { application },
  });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.isFavorite = !application.isFavorite;
  await application.save();

  res.json({
    success: true,
    message: application.isFavorite ? 'Added to favorites' : 'Removed from favorites',
    data: { application },
  });
});

export const archiveApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.isArchived = true;
  application.archivedAt = new Date();
  await application.save();

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Application Archived',
    details: `Archived ${application.applicationId} — ${application.companyName}`,
  });

  res.json({
    success: true,
    message: 'Application archived',
    data: { application },
  });
});

export const restoreApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  application.isArchived = false;
  application.archivedAt = null;
  await application.save();

  await logActivity({
    user: req.user._id,
    application: application._id,
    applicationCode: application.applicationId,
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    action: 'Application Restored',
    details: `Restored ${application.applicationId} — ${application.companyName}`,
  });

  res.json({
    success: true,
    message: 'Application restored',
    data: { application },
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found');
  }

  const { _id, applicationId, companyName, jobTitle } = application;

  await Promise.all([
    Application.deleteOne({ _id }),
    ApplicationUpdate.deleteMany({ application: _id, user: req.user._id }),
    FollowUp.deleteMany({ application: _id, user: req.user._id }),
  ]);

  await logActivity({
    user: req.user._id,
    application: null,
    applicationCode: applicationId,
    companyName,
    jobTitle,
    action: 'Application Deleted',
    details: `Permanently deleted ${applicationId} — ${companyName} (${jobTitle})`,
  });

  res.json({
    success: true,
    message: 'Application deleted permanently',
  });
});
