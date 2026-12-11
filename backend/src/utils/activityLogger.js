import Activity from '../models/Activity.js';

export const logActivity = async ({
  user,
  application = null,
  applicationCode = '',
  companyName = '',
  jobTitle = '',
  action,
  details = '',
}) => {
  try {
    await Activity.create({
      user,
      application,
      applicationCode,
      companyName,
      jobTitle,
      action,
      details,
    });
  } catch (err) {
    // Activity logging should never crash the primary user operation
    console.error('Failed to log activity:', err.message);
  }
};
