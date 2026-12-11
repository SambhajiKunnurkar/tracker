import Application from '../models/Application.js';
import ApplicationUpdate from '../models/ApplicationUpdate.js';
import FollowUp from '../models/FollowUp.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  ACTIVE_STATUSES,
  INTERVIEW_STATUSES,
  STATUSES,
} from '../config/constants.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    statusCountsAgg,
    archivedCount,
    recentUpdates,
    upcomingFollowUps,
    recentlyAdded,
  ] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId, isArchived: false } },
      { $group: { _id: '$currentStatus', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({ user: userId, isArchived: true }),
    ApplicationUpdate.find({ user: userId })
      .populate('application', 'applicationId companyName jobTitle currentStatus isArchived')
      .sort({ date: -1, createdAt: -1 })
      .limit(6)
      .lean(),
    FollowUp.find({ user: userId, completed: false })
      .populate('application', 'applicationId companyName jobTitle currentStatus isArchived')
      .sort({ date: 1 })
      .limit(8)
      .lean(),
    Application.find({ user: userId, isArchived: false })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const statusMap = {};
  for (const status of STATUSES) {
    statusMap[status] = 0;
  }
  for (const row of statusCountsAgg) {
    statusMap[row._id] = row.count;
  }

  const totalApplications = Object.values(statusMap).reduce((sum, n) => sum + n, 0);
  const activeApplications = ACTIVE_STATUSES.reduce((sum, s) => sum + (statusMap[s] || 0), 0);
  const interviewsInProgress = INTERVIEW_STATUSES.reduce((sum, s) => sum + (statusMap[s] || 0), 0);
  const offers = statusMap.Offer || 0;
  const rejected = statusMap.Rejected || 0;
  const onHold = statusMap['On Hold'] || 0;

  res.json({
    success: true,
    data: {
      stats: {
        totalApplications,
        activeApplications,
        interviewsInProgress,
        offers,
        rejected,
        onHold,
        archivedCount,
      },
      statusBreakdown: statusMap,
      recentUpdates: recentUpdates.filter((u) => u.application),
      upcomingFollowUps: upcomingFollowUps.filter(
        (f) => f.application && !f.application.isArchived
      ),
      recentlyAdded,
    },
  });
});
