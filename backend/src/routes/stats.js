import { Router } from 'express';
import * as blogService from '../services/blogService.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const statsRouter = Router();

statsRouter.use(requireAuth);

statsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const stats = await blogService.stats();
    res.json({ stats });
  }),
);
