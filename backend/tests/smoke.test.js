import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { applicationsToCsv } from '../src/utils/csvExport.js';
import { createApplicationSchema } from '../src/validation/applicationValidation.js';
import { createUpdateSchema } from '../src/validation/updateValidation.js';
import { createFollowUpSchema } from '../src/validation/followUpValidation.js';

describe('Backend Smoke Tests', () => {
  it('validates application payload with Zod', () => {
    const valid = createApplicationSchema.safeParse({
      companyName: 'Acme Corp',
      jobTitle: 'Backend Engineer',
      source: 'LinkedIn',
      workMode: 'Remote',
      employmentType: 'Full Time',
      tags: 'Node.js, MongoDB',
    });

    assert.equal(valid.success, true);
    assert.deepEqual(valid.data.tags, ['Node.js', 'MongoDB']);

    const invalid = createApplicationSchema.safeParse({
      companyName: '',
      jobTitle: 'Backend Engineer',
    });
    assert.equal(invalid.success, false);
  });

  it('validates manual update and follow-up payloads', () => {
    const updateOk = createUpdateSchema.safeParse({
      date: '2026-12-11',
      title: 'Technical Round 1',
      currentStatus: 'Interview',
      rating: 4,
    });
    assert.equal(updateOk.success, true);

    const followUpOk = createFollowUpSchema.safeParse({
      date: '2026-12-15',
      title: 'Follow up with HR',
    });
    assert.equal(followUpOk.success, true);
  });

  it('exports applications to RFC-4180 CSV format', () => {
    const csv = applicationsToCsv([
      {
        applicationId: 'JOB-0001',
        companyName: 'Stripe, Inc.',
        jobTitle: 'Frontend "UI" Engineer',
        source: 'Company Website',
        workMode: 'Remote',
        employmentType: 'Full Time',
        currentStatus: 'Applied',
        priority: 'High',
        tags: ['React', 'FinTech'],
        isPinned: true,
        isFavorite: false,
        isArchived: false,
      },
    ]);

    const lines = csv.split('\r\n');
    assert.equal(lines.length, 2);
    assert.ok(lines[0].startsWith('Application ID,Company Name'));
    assert.ok(lines[1].includes('"Stripe, Inc."'));
    assert.ok(lines[1].includes('"Frontend ""UI"" Engineer"'));
  });

  it('responds 200 on /api/health and 401 on protected /api/applications without token', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();

    try {
      const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = await healthRes.json();
      assert.equal(healthJson.status, 'ok');

      const protectedRes = await fetch(`http://127.0.0.1:${port}/api/applications`);
      assert.equal(protectedRes.status, 401);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
