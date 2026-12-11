import Activity from '../models/Activity.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getActivities = asyncHandler(async (req, res) => {
  const { page = 1, limit = 25, action, applicationId } = req.query;

  const query = { user: req.user._id };
  if (action) query.action = action;
  if (applicationId) query.application = applicationId;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
  const skip = (pageNum - 1) * limitNum;

  const [total, activities] = await Promise.all([
    Activity.countDocuments(query),
    Activity.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      activities,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});
