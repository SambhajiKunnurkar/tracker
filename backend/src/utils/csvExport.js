const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const applicationsToCsv = (applications) => {
  const headers = [
    'Application ID',
    'Company Name',
    'Job Title',
    'Job ID',
    'Job URL',
    'Source',
    'Work Mode',
    'Employment Type',
    'Location',
    'Salary',
    'Applied Date',
    'Current Status',
    'Priority',
    'Recruiter Name',
    'Recruiter Email',
    'Tags',
    'Pinned',
    'Favorite',
    'Archived',
    'Notes',
    'Created At',
    'Updated At',
  ];

  const rows = applications.map((app) => [
    app.applicationId,
    app.companyName,
    app.jobTitle,
    app.jobId || '',
    app.jobUrl || '',
    app.source,
    app.workMode,
    app.employmentType,
    app.location || '',
    app.salary || '',
    app.appliedDate ? new Date(app.appliedDate).toISOString().split('T')[0] : '',
    app.currentStatus,
    app.priority,
    app.recruiterName || '',
    app.recruiterEmail || '',
    Array.isArray(app.tags) ? app.tags.join('; ') : '',
    app.isPinned ? 'Yes' : 'No',
    app.isFavorite ? 'Yes' : 'No',
    app.isArchived ? 'Yes' : 'No',
    app.notes || '',
    app.createdAt ? new Date(app.createdAt).toISOString() : '',
    app.updatedAt ? new Date(app.updatedAt).toISOString() : '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
};
