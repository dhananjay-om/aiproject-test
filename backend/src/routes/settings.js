import { Router } from 'express';
import * as settingController from '../controllers/settingController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { updateSettingsSchema } from './settings.schema.js';

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

settingsRouter.get('/', asyncHandler(settingController.get));
settingsRouter.put('/', validate(updateSettingsSchema), asyncHandler(settingController.update));
