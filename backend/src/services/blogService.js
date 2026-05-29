import { Blog } from '../models/Blog.js';
import { Category } from '../models/Category.js';
import { AppError } from '../utils/AppError.js';
import { uniqueSlug } from '../utils/slugify.js';

const POPULATE = [
  { path: 'categoryId', select: 'name slug' },
  { path: 'authorId', select: 'name email' },
];

async function recountCategory(categoryId) {
  if (!categoryId) return;
  const count = await Blog.countDocuments({ categoryId });
  await Category.updateOne({ _id: categoryId }, { $set: { postCount: count } });
}

export async function list({ q, status, categoryId, page = 1, limit = 10 }) {
  const filter = {};
  if (status) filter.status = status;
  if (categoryId) filter.categoryId = categoryId;
  if (q) filter.title = { $regex: q, $options: 'i' };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Blog.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Blog.countDocuments(filter),
  ]);

  return { items, total, page, limit, pages: Math.ceil(total / limit) || 1 };
}

export async function recent(limit = 5) {
  return Blog.find().populate(POPULATE).sort({ createdAt: -1 }).limit(limit);
}

export async function getById(id) {
  const blog = await Blog.findById(id).populate(POPULATE);
  if (!blog) throw AppError.notFound('Blog not found');
  return blog;
}

function resolvePublishedAt(status, current) {
  if (status === 'published') return current ?? new Date();
  return null;
}

export async function create(input, authorId) {
  const slug = await uniqueSlug(input.slug || input.title, async (s) =>
    Boolean(await Blog.exists({ slug: s })),
  );

  const blog = await Blog.create({
    title: input.title,
    slug,
    excerpt: input.excerpt ?? '',
    content: input.content ?? '',
    coverImageUrl: input.coverImageUrl ?? null,
    categoryId: input.categoryId ?? null,
    tags: input.tags ?? [],
    status: input.status ?? 'draft',
    authorId,
    publishedAt: resolvePublishedAt(input.status ?? 'draft', null),
  });

  await recountCategory(blog.categoryId);
  return getById(blog._id);
}

export async function update(id, input) {
  const blog = await Blog.findById(id);
  if (!blog) throw AppError.notFound('Blog not found');

  const previousCategoryId = blog.categoryId?.toString() ?? null;

  if (input.title !== undefined) blog.title = input.title;
  if (input.slug !== undefined && input.slug) {
    blog.slug = await uniqueSlug(input.slug, async (s) =>
      Boolean(await Blog.exists({ slug: s, _id: { $ne: blog._id } })),
    );
  }
  if (input.excerpt !== undefined) blog.excerpt = input.excerpt;
  if (input.content !== undefined) blog.content = input.content;
  if (input.coverImageUrl !== undefined) blog.coverImageUrl = input.coverImageUrl;
  if (input.categoryId !== undefined) blog.categoryId = input.categoryId || null;
  if (input.tags !== undefined) blog.tags = input.tags;
  if (input.status !== undefined) {
    blog.status = input.status;
    blog.publishedAt = resolvePublishedAt(input.status, blog.publishedAt);
  }

  await blog.save();

  // Keep both old and new category counts accurate.
  const newCategoryId = blog.categoryId?.toString() ?? null;
  if (previousCategoryId !== newCategoryId) {
    await recountCategory(previousCategoryId);
  }
  await recountCategory(newCategoryId);

  return getById(blog._id);
}

export async function remove(id) {
  const blog = await Blog.findById(id);
  if (!blog) throw AppError.notFound('Blog not found');
  const categoryId = blog.categoryId;
  await blog.deleteOne();
  await recountCategory(categoryId);
}

export async function stats() {
  const [totalBlogs, published, drafts, categories] = await Promise.all([
    Blog.countDocuments(),
    Blog.countDocuments({ status: 'published' }),
    Blog.countDocuments({ status: 'draft' }),
    Category.countDocuments(),
  ]);
  return { totalBlogs, published, drafts, categories };
}
