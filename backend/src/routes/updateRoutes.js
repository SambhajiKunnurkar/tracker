import express from 'express';
import { editUpdate, deleteUpdate } from '../controllers/updateController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { editUpdateSchema } from '../validation/updateValidation.js';

const router = express.Router();

router.use(protect);

router
  .route('/:updateId')
  .put(validateBody(editUpdateSchema), editUpdate)
  .delete(deleteUpdate);

export default router;
