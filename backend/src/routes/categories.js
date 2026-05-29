import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createCategorySchema,
  updateCategorySchema,
  idParamSchema,
} from './categories.schema.js';

export const categoriesRouter = Router();

categoriesRouter.use(requireAuth);

categoriesRouter.get('/', asyncHandler(categoryController.list));
categoriesRouter.post('/', validate(createCategorySchema), asyncHandler(categoryController.create));
categoriesRouter.patch(
  '/:id',
  validate(updateCategorySchema),
  asyncHandler(categoryController.update),
);
categoriesRouter.delete('/:id', validate(idParamSchema), asyncHandler(categoryController.remove));
