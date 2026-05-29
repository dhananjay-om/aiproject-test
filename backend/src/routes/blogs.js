import { Router } from 'express';
import * as blogController from '../controllers/blogController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  listBlogsSchema,
  recentBlogsSchema,
  createBlogSchema,
  updateBlogSchema,
  idParamSchema,
} from './blogs.schema.js';

export const blogsRouter = Router();

blogsRouter.use(requireAuth);

blogsRouter.get('/', validate(listBlogsSchema), asyncHandler(blogController.list));
blogsRouter.get('/recent', validate(recentBlogsSchema), asyncHandler(blogController.recent));
blogsRouter.get('/:id', validate(idParamSchema), asyncHandler(blogController.getOne));
blogsRouter.post('/', validate(createBlogSchema), asyncHandler(blogController.create));
blogsRouter.patch('/:id', validate(updateBlogSchema), asyncHandler(blogController.update));
blogsRouter.delete('/:id', validate(idParamSchema), asyncHandler(blogController.remove));
