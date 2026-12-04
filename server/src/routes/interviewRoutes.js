 
import { Router } from 'express';

import auth from '../middleware/auth.js';

import {
  createInterview,
  saveAnswer,
  completeInterview,
  listInterviews,
  getInterview
} from '../controllers/interviewController.js';

const router = Router();

router.use(auth);

router.post('/', createInterview);
router.get('/', listInterviews);
router.get('/:id', getInterview);
router.put('/:id/answers/:index', saveAnswer);
router.post('/:id/complete', completeInterview);

export default router;
