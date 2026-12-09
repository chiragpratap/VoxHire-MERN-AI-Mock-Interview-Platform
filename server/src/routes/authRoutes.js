 
import { Router } from 'express';

import { me } from '../controllers/authController.js';
import auth from '../middleware/auth.js';

const router = Router();

// Get the currently authenticated Clerk user
router.get('/me', auth, me);

export default router;
