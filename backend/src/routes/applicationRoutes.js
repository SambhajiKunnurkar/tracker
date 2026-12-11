import express from 'express';
import {
  getApplications,
  checkDuplicate,
  exportApplicationsCsv,
  getApplicationById,
  createApplication,
  updateApplication,
  updateApplicationStatus,
  updateApplicationNotes,
  togglePin,
  toggleFavorite,
  archiveApplication,
  restoreApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import {
  getUpdatesForApplication,
  addUpdate,
} from '../controllers/updateController.js';
import { addFollowUp } from '../controllers/followUpController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  updateNotesSchema,
} from '../validation/applicationValidation.js';
import { createUpdateSchema } from '../validation/updateValidation.js';
import { createFollowUpSchema } from '../validation/followUpValidation.js';

const router = express.Router();

router.use(protect);

router.get('/check-duplicate', checkDuplicate);
router.get('/export/csv', exportApplicationsCsv);

router
  .route('/')
  .get(getApplications)
  .post(validateBody(createApplicationSchema), createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(validateBody(updateApplicationSchema), updateApplication)
  .delete(deleteApplication);

router.patch('/:id/status', validateBody(updateStatusSchema), updateApplicationStatus);
router.patch('/:id/notes', validateBody(updateNotesSchema), updateApplicationNotes);
router.patch('/:id/pin', togglePin);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/archive', archiveApplication);
router.patch('/:id/restore', restoreApplication);

router
  .route('/:applicationId/updates')
  .get(getUpdatesForApplication)
  .post(validateBody(createUpdateSchema), addUpdate);

router.post(
  '/:applicationId/follow-ups',
  validateBody(createFollowUpSchema),
  addFollowUp
);

export default router;
