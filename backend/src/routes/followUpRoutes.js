import express from 'express';
import {
  getFollowUps,
  updateFollowUp,
  deleteFollowUp,
} from '../controllers/followUpController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { updateFollowUpSchema } from '../validation/followUpValidation.js';

const router = express.Router();

router.use(protect);

router.get('/', getFollowUps);

router
  .route('/:followUpId')
  .put(validateBody(updateFollowUpSchema), updateFollowUp)
  .patch(validateBody(updateFollowUpSchema), updateFollowUp)
  .delete(deleteFollowUp);

export default router;
